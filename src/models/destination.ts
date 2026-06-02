import mongoose, { Schema, Document } from "mongoose";

export interface IDestination extends Document {
    userId: mongoose.Types.ObjectId | string;
    yourCity: string;
    destinationCity: string;
    travel_itinerary: Record<string, any> | null;
    created_at: Date;
}

const destinationSchema = new Schema<IDestination>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    yourCity: { type: String, required: true },
    destinationCity: { type: String, required: true },
    travel_itinerary: { type: Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now },
});

export const Destination =
    (mongoose.models.Destination as mongoose.Model<IDestination>) ||
    mongoose.model<IDestination>("Destination", destinationSchema);