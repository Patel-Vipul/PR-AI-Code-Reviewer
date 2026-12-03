import { inngest } from "@/features/inngest/client";
import { prisma } from "@/lib/db";
import { getPullRequestFiles } from "./pr-files";
import { chunkPrFiles } from "../utils/chunk-code";
import { generateReview } from "./generate-review";
import { postPrComment } from "./post-pr-comment";

export const reviewPullRequest = inngest.createFunction(
  { id: "review-pull-request", triggers: { event: "github/pr.received" } },

  async ({ step, event }) => {
    const pullRequestId = event.data.pullRequestId;

    const pullRequest = await step.run("mark-processing", async () => {
      return prisma.pullRequest.update({
        where: { id: pullRequestId },
        data: {
          status: "processing",
        },
        select: {
          installationId: true,
          repoFullName: true,
          prNumber: true,
          title : true
        },
      });
    });

    const chunks = await step.run("breakdown-code", async () => {
      const files = await getPullRequestFiles(
        pullRequest.installationId,
        pullRequest.repoFullName,
        pullRequest.prNumber,
      );

      return chunkPrFiles(pullRequest.prNumber, files)
    });

    if(chunks.length === 0){
        await step.run("mark-reviewed-no-code", async() =>{
            await prisma.pullRequest.update({
                where : {id : pullRequestId},
                data : {
                    status : "reviewed"
                }
            })
        })

        return { 
            pullRequestId,
            staus : "reviewed",
            reason : "no code to review"
        }
    }

    //Pinecone needs a short delay before new vectors appear in search results
    await step.sleep("wait-for-vectors-to-index","10s")


    const review = await step.run("generate-ai-review", async() => {
        const context = chunks
          .map((chunk) => `### ${chunk.filePath}\n\`\`\`diff\n${chunk.text}\n\`\`\``)
          .join("\n\n");

        return generateReview({
            repoFullName : pullRequest.repoFullName,
            title : pullRequest.title,
        })
    })

    await step.run("post-pr-comment", async() => {
        await postPrComment(
            pullRequest.installationId,
            pullRequest.repoFullName,
            pullRequest.prNumber,
            review
        )
    })

    await step.run("mark-reviewed", async() => {
        await prisma.pullRequest.update({
            where : {
                id : pullRequestId,
            },
            data : {
                status : "reviewed",
                reviewComment : review,
                reviewedAt : new Date()
            }
        })
    })

    return {
        pullRequestId,
        staus : "reviewed"
    }

  },
);
