import type { Request, Response } from "express";
/**
 * POST /api/travel
 * Upload travel documents, extract data, generate AI itinerary,
 * then persist everything to the DB in one atomic batch.
 */
export declare const createItinerary: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/travel
 * Fetch all travel documents belonging to the authenticated user.
 */
export declare const getTravelDocuments: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/travel/destinations
 * Paginated list of all destinations created by the authenticated user.
 * Query params: page (default 1), limit (default 6, max 20)
 */
export declare const getDestinations: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/travel/destinations/:id
 * Fetch a single destination (with full itinerary) by ID.
 * Returns 400 for an invalid ObjectId, 404 if not found.
 */
export declare const getDestinationById: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=travel.d.ts.map