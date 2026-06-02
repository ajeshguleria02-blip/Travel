import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined in environment variables. Gemini features will not work.");
}

const genAI = new GoogleGenerativeAI(apiKey || "");

const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" }); //"gemini-2.5-flash"


async function generateContentWithRetry(args: any, maxRetries = 3) {
    let retries = 0;
    while (retries < maxRetries) {
        try {
            return await model.generateContent(args);
        } catch (error: any) {
            if (error?.status === 503 || error?.message?.includes("503")) {
                retries++;
                console.warn(`Gemini 503 Error. Retrying in ${retries * 2} seconds... (Attempt ${retries}/${maxRetries})`);
                await new Promise(res => setTimeout(res, retries * 2000));
            } else {
                throw error;
            }
        }
    }
    throw new Error("Max retries reached. Gemini API is currently unavailable.");
}

/**
 * Extracts structured data from a travel document (image or PDF) using Gemini.
 * @param fileBuffer The raw file buffer
 * @param mimeType The mime type of the file (e.g. image/jpeg, application/pdf)
 * @param documentType The type of travel document
 * @returns A parsed JSON object containing extracted data, or null if it fails.
 */
export async function extractDocumentData(
    fileBuffer: Buffer,
    mimeType: string,
    documentType: string
): Promise<Record<string, any> | null> {
    if (!apiKey) return null;

    try {
        const prompt = `You are a data extraction assistant. Analyze this ${documentType} document and extract all relevant travel details. 
Return the data STRICTLY as a valid JSON object. Do not include markdown formatting like \`\`\`json. 

Depending on the document type, try to extract fields such as:
- Flight: airline, flight_number, departure_time, arrival_time, origin, destination, seat, passenger_name, pnr_or_booking_ref.
- Hotel: hotel_name, check_in_date, check_out_date, address, guest_name, booking_ref.
- Train: train_name, train_number, departure_time, arrival_time, origin, destination, seat, passenger_name.
- Other: any prominent dates, names, locations, or reference numbers.

Only return the JSON object, nothing else.`;

        const imageParts = [
            {
                inlineData: {
                    data: fileBuffer.toString("base64"),
                    mimeType,
                },
            },
        ];

        const result = await generateContentWithRetry([prompt, ...imageParts]);
        const responseText = result.response.text();


        const cleanedText = responseText.replace(/```json\n?|```\n?/g, "").trim();

        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Gemini Extraction Error:", error);
        return null;
    }
}

/**
 * Generates a full travel itinerary based on origin, destination, and extracted travel documents.
 * @param origin The origin city
 * @param destination The destination city
 * @param documentsData Array of structured data extracted from uploaded documents
 * @returns A structured JSON itinerary or null on failure
 */
export async function generateTravelItinerary(
    origin: string,
    destination: string,
    documentsData: Record<string, any>[]
): Promise<Record<string, any> | null> {
    if (!apiKey) return null;

    try {
        const prompt = `You are an expert AI travel agent. Create a detailed, day-by-day travel itinerary for a trip from ${origin} to ${destination}.
        
I have extracted the following bookings and documents for this trip:
${JSON.stringify(documentsData, null, 2)}

Instructions:
1. Build a logical itinerary incorporating the flights, train times, and hotel check-in/out dates from the provided bookings.
2. Fill in the gaps with popular tourist activities, dining recommendations, and travel tips for ${destination}.
3. The response MUST be purely valid JSON with the following structure:
{
  "title": "Trip to X",
  "summary": "A brief overview of the trip",
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD (if known, else just Day 1)",
      "activities": [
        {
          "time": "Morning/Afternoon/Evening or specific time",
          "description": "Activity description",
          "type": "flight | hotel | activity | dining"
        }
      ]
    }
  ],
  "tips": ["Tip 1", "Tip 2"]
}

Return ONLY JSON, no markdown formatting.`;

        const result = await generateContentWithRetry(prompt);
        const responseText = result.response.text();

        const cleanedText = responseText.replace(/```json\n?|```\n?/g, "").trim();
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Gemini Itinerary Generation Error:", error);
        return null;
    }
}

