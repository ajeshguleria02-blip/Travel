import mongoose, { Document } from "mongoose";
export interface IDestination extends Document {
    userId: mongoose.Types.ObjectId | string;
    yourCity: string;
    destinationCity: string;
    travel_itinerary: Record<string, any> | null;
    created_at: Date;
}
export declare const Destination: mongoose.Model<IDestination, {}, {}, {}, mongoose.Document<unknown, {}, IDestination, {}, mongoose.DefaultSchemaOptions> & IDestination & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IDestination>;
//# sourceMappingURL=destination.d.ts.map