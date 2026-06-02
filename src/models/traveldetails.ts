// backend/src/models/traveldetails.ts
import mongoose, { Schema, Document } from "mongoose";

export interface ITravelDocument extends Document {
    userId: mongoose.Types.ObjectId | string;
    destinationId: mongoose.Types.ObjectId | string;
    cloudinary_url: string;
    document_type: "flight" | "hotel" | "train" | "other";
    status: "uploaded" | "processing" | "done" | "failed";
    extracted_data: Record<string, any> | null;
    created_at: Date;
}

const travelDocumentSchema = new Schema<ITravelDocument>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    destinationId: { type: Schema.Types.ObjectId, ref: "Destination", required: true },
    cloudinary_url: { type: String, required: true },
    document_type: { type: String, enum: ["flight", "hotel", "train", "other"] },
    status: { type: String, enum: ["uploaded", "processing", "done", "failed"], default: "uploaded" },
    extracted_data: { type: Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now }
});

export const TravelDocument = (mongoose.models.TravelDocument as mongoose.Model<ITravelDocument>) || mongoose.model<ITravelDocument>("TravelDocument", travelDocumentSchema);
