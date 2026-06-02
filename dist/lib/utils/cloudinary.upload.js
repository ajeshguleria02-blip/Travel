import cloudinary from "./cloudinary.js";
/**
 * Uploads a file buffer to Cloudinary and returns the upload result.
 */
export function uploadToCloudinary(fileBuffer, mimetype, folder) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "auto" }, (error, result) => {
            if (error)
                return reject(error);
            resolve(result);
        });
        stream.end(fileBuffer);
    });
}
//# sourceMappingURL=cloudinary.upload.js.map