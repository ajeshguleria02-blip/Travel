/**
 * Extracts structured data from a travel document (image or PDF) using Gemini.
 * @param fileBuffer The raw file buffer
 * @param mimeType The mime type of the file (e.g. image/jpeg, application/pdf)
 * @param documentType The type of travel document
 * @returns A parsed JSON object containing extracted data, or null if it fails.
 */
export declare function extractDocumentData(fileBuffer: Buffer, mimeType: string, documentType: string): Promise<Record<string, any> | null>;
/**
 * Generates a full travel itinerary based on origin, destination, and extracted travel documents.
 * @param origin The origin city
 * @param destination The destination city
 * @param documentsData Array of structured data extracted from uploaded documents
 * @returns A structured JSON itinerary or null on failure
 */
export declare function generateTravelItinerary(origin: string, destination: string, documentsData: Record<string, any>[]): Promise<Record<string, any> | null>;
//# sourceMappingURL=gemini.d.ts.map