// backend/src/models/traveldetails.ts
import mongoose, { Schema, Document } from "mongoose";
const travelDocumentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    destinationId: { type: Schema.Types.ObjectId, ref: "Destination", required: true },
    cloudinary_url: { type: String, required: true },
    document_type: { type: String, enum: ["flight", "hotel", "train", "other"] },
    status: { type: String, enum: ["uploaded", "processing", "done", "failed"], default: "uploaded" },
    extracted_data: { type: Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now }
});
export const TravelDocument = mongoose.models.TravelDocument || mongoose.model("TravelDocument", travelDocumentSchema);
//# sourceMappingURL=traveldetails.js.map