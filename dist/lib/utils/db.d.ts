import { MongoClient } from "mongodb";
import mongoose from "mongoose";
declare const client: MongoClient;
export declare function connectDB(): Promise<void>;
export declare const getCollection: (name: string) => mongoose.mongo.Collection<mongoose.mongo.BSON.Document>;
export default client;
//# sourceMappingURL=db.d.ts.map