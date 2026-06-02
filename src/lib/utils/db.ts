import { MongoClient } from "mongodb";
import mongoose from "mongoose";

const uri = process.env.MONGOURL;
if (!uri) throw new Error("MONGOURL is missing in .env");

// Let MongoDB driver auto-discover the replica set primary via SRV
const client = new MongoClient(uri);

export async function connectDB(): Promise<void> {
    try {
        await client.connect();
        await mongoose.connect(uri!, { dbName: 'travel_app' });
        console.log("✅ MongoDB connected");
    } catch (error) {
        console.error("❌ MongoDB connection failed:", error);
        throw error; // Don't use process.exit(1) — it kills serverless functions!
    }
}

// Helper to get a collection from your database
// e.g. getCollection("users")
export const getCollection = (name: string) =>
    client.db("travel_app").collection(name);

export default client;