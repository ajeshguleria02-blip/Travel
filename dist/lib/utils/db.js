import { MongoClient } from "mongodb";
import mongoose from "mongoose";
const uri = process.env.MONGOURL;
if (!uri)
    throw new Error("MONGOURL is missing in .env");
// Let MongoDB driver auto-discover the replica set primary via SRV
const client = new MongoClient(uri);
export async function connectDB() {
    try {
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        await mongoose.connect(uri, { dbName: 'travel_app' });
        console.log("✅ MongoDB connected");
    }
    catch (error) {
        console.error("❌ MongoDB connection failed:", error);
        process.exit(1);
    }
}
// Helper to get a collection from your database
// e.g. getCollection("users")
export const getCollection = (name) => client.db("travel_app").collection(name);
export default client;
//# sourceMappingURL=db.js.map