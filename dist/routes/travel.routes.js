import { Router } from "express";
import multer from "multer";
import { authenticate } from "../middleware/auth.middleware.js";
import { createItinerary, getTravelDocuments, getDestinations, getDestinationById, } from "../controller/travel.js";
const router = Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});
// POST   /api/travel              — upload documents & generate itinerary
router.post("/", authenticate, upload.array("files"), createItinerary);
// GET    /api/travel              — all travel documents for the user
router.get("/", authenticate, getTravelDocuments);
// GET    /api/travel/destinations — paginated list of user destinations
router.get("/destinations", authenticate, getDestinations);
// GET    /api/travel/destinations/:id — single destination with full itinerary
router.get("/destinations/:id", authenticate, getDestinationById);
export default router;
//# sourceMappingURL=travel.routes.js.map