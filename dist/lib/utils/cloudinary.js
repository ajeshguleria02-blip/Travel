import { v2 as cloudinary } from "cloudinary";
// CLOUDINARY_URL env var is auto-read by the SDK
// Format: cloudinary://API_KEY:API_SECRET@CLOUD_NAME
cloudinary.config({ secure: true });
export default cloudinary;
//# sourceMappingURL=cloudinary.js.map