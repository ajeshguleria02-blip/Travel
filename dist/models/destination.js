import mongoose, { Schema, Document } from "mongoose";
const destinationSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    yourCity: { type: String, required: true },
    destinationCity: { type: String, required: true },
    travel_itinerary: { type: Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now },
});
export const Destination = mongoose.models.Destination ||
    mongoose.model("Destination", destinationSchema);
//# sourceMappingURL=destination.js.map