import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Destination } from "../models/destination.js";
import { TravelDocument } from "../models/traveldetails.js";
import { extractDocumentData, generateTravelItinerary } from "../lib/utils/gemini.js";
import { uploadToCloudinary } from "../lib/utils/cloudinary.upload.js";

/**
 * POST /api/travel
 * Upload travel documents, extract data, generate AI itinerary,
 * then persist everything to the DB in one atomic batch.
 */
export const createItinerary = async (req: Request, res: Response): Promise<void> => {
    try {
        const { yourCity, destinationCity } = req.body;
        let documentTypes: string[] = req.body.document_types;

        if (!yourCity || !destinationCity) {
            res.status(400).json({ success: false, message: "yourCity and destinationCity are required." });
            return;
        }

        if (typeof documentTypes === "string") {
            documentTypes = [documentTypes];
        } else if (!documentTypes) {
            documentTypes = [];
        }

        const files = req.files as Express.Multer.File[];
        if (!files || files.length === 0) {
            res.status(400).json({ success: false, message: "No files uploaded." });
            return;
        }

        // ── Step 1: Process all files in parallel (no DB writes yet) ─────────
        const processedFiles = await Promise.all(
            files.map(async (file, i) => {
                const docType: string = documentTypes[i] || "other";

                const [cloudinaryResult, extractedData] = await Promise.all([
                    uploadToCloudinary(file.buffer, file.mimetype, "travel_documents"),
                    extractDocumentData(file.buffer, file.mimetype, docType),
                ]);

                return { docType, cloudinaryResult, extractedData };
            })
        );

        // Fail fast if any document extraction failed (e.g. rate limit)
        const failedDoc = processedFiles.find((f) => !f.extractedData);
        if (failedDoc) {
            console.log("failedDoc : ", failedDoc)
            res.status(500).json({
                success: false,
                message: "Rate limit exceeded. Please try again after some time.",
            });
            return;
        }

        const allExtractedData = processedFiles.map((f) => f.extractedData!);

        // ── Step 2: Generate AI itinerary (no DB writes yet) ──────────────────
        const generatedItinerary = await generateTravelItinerary(yourCity, destinationCity, allExtractedData);

        // ── Step 3: Everything is ready — persist to DB atomically ─────────────
        const newDestination = new Destination({
            userId: req.user!.id,
            yourCity,
            destinationCity,
            travel_itinerary: generatedItinerary ?? null,
        });
        await newDestination.save();

        const docPayloads = processedFiles.map((f) => ({
            userId: req.user!.id,
            destinationId: newDestination._id,
            cloudinary_url: f.cloudinaryResult.secure_url,
            document_type: f.docType,
            status: "done",
            extracted_data: f.extractedData,
        }));
        const createdDocs = await TravelDocument.insertMany(docPayloads);

        if (!generatedItinerary) {
            res.status(207).json({
                success: true,
                message: "Documents uploaded successfully, but failed to generate AI itinerary.",
                data: { destination: newDestination, documents: createdDocs },
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Itinerary successfully created!",
            data: { destination: newDestination, documents: createdDocs },
        });
    } catch (error: any) {
        console.error("createItinerary error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/travel
 * Fetch all travel documents belonging to the authenticated user.
 */
export const getTravelDocuments = async (req: Request, res: Response): Promise<void> => {
    try {
        const docs = await TravelDocument.find({ userId: req.user!.id }).sort({ created_at: -1 });
        res.status(200).json({ success: true, data: docs });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/travel/destinations
 * Paginated list of all destinations created by the authenticated user.
 * Query params: page (default 1), limit (default 6, max 20)
 */
export const getDestinations = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(20, Math.max(1, parseInt(req.query.limit as string) || 6));
        const skip = (page - 1) * limit;

        const [destinations, total] = await Promise.all([
            Destination.find({ userId: req.user!.id })
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(limit)
                .select("yourCity destinationCity travel_itinerary created_at"),
            Destination.countDocuments({ userId: req.user!.id }),
        ]);

        res.status(200).json({
            success: true,
            data: destinations,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1,
            },
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/travel/destinations/:id
 * Fetch a single destination (with full itinerary) by ID.
 * Returns 400 for an invalid ObjectId, 404 if not found.
 */
export const getDestinationById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id: string = req.params.id as string;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: "Invalid destination ID." });
            return;
        }

        const destinationId = new mongoose.Types.ObjectId(id);
        const destination = await Destination.findOne({
            _id: destinationId,
            userId: req.user!.id,
        });

        if (!destination) {
            res.status(404).json({ success: false, message: "Destination not found." });
            return;
        }

        res.status(200).json({ success: true, data: destination });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
