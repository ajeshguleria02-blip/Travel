import mongoose, { Document } from "mongoose";
export interface ITravelDocument extends Document {
    userId: mongoose.Types.ObjectId | string;
    destinationId: mongoose.Types.ObjectId | string;
    cloudinary_url: string;
    document_type: "flight" | "hotel" | "train" | "other";
    status: "uploaded" | "processing" | "done" | "failed";
    extracted_data: Record<string, any> | null;
    created_at: Date;
}
export declare const TravelDocument: mongoose.Model<ITravelDocument, {}, {}, {}, mongoose.Document<unknown, {}, ITravelDocument, {}, mongoose.DefaultSchemaOptions> & ITravelDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, ITravelDocument>;
//# sourceMappingURL=traveldetails.d.ts.map