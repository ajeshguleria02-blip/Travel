import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { bearer } from "better-auth/plugins";
import client from "./db.js";

export const auth = betterAuth({
    database: mongodbAdapter(client.db("travel_app")),

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        autoSignIn: true,
    },


    plugins: [bearer()],

    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:5000",

    trustedOrigins: [
        "http://localhost:3000",
        "http://localhost:5173",
        "https://travel-guide-iota-ten.vercel.app", // production frontend
    ],
});

export type Auth = typeof auth;