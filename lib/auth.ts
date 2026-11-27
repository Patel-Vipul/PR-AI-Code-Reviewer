import { betterAuth } from "better-auth/minimal";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "@/lib/prisma_client/index";

export const auth = betterAuth({
    database : prismaAdapter(prisma, {
        provider : "postgresql"
    }),
    socialProviders : {
        github : {
            clientId: "",
            clientSecret : ""
        }
    }
});
