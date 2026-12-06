import type { CodeChunk } from "../types/reviews";
import { getPineconeIndex } from "@/features/pinecone/client";

const CONTEXT_RESULTS = 10;
const UPSERT_BATCH_SIZE = 90;

export function buildNamespace(repoFullName: string, prNumber: number) {
  return `${repoFullName.replace("/", "--")}--pr-${prNumber}.`;
}

export async function saveChunksToPinecone(
  namespace: string,
  chunks: CodeChunk[],
) {
  const index = getPineconeIndex();

  const documents = chunks.map((chunk) => ({
    _id: chunk.id,
    filePath: chunk.filePath,
    chunk_text: chunk.text,
  }));

  for (let start = 0; start < documents.length; start += UPSERT_BATCH_SIZE) {
    await index.namespace(namespace).documents.upsert({
      documents: documents.slice(start, start + UPSERT_BATCH_SIZE),
    });
  }
}

export async function searchPrContext(namespace:string, query: string) {
    const index = getPineconeIndex();

    const response = await index.namespace(namespace).documents.search({
        scoreBy: [{ type: "embed", field: "chunk_text", query }],
        topK: CONTEXT_RESULTS,
        includeFields: ["chunk_text", "filePath"],
    });

    const snippets: string[] = []

    for (const hit of response.matches) {
        const fields = hit.fields as { chunk_text?: string; filePath?: string } | undefined;

        if (!fields?.chunk_text) continue;

        snippets.push(`File ${fields.filePath} \n ${fields.chunk_text}`)
    }


    return snippets
}
