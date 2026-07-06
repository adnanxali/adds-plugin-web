import { errorResponse, successResponse } from "@/lib/api/response";
import { impressionCreateSchema } from "@/schemas/v2/ads";
import { recordImpressionService } from "@/services/v2/ads.service";

export async function POST(request: Request) {
  try {
    const input = impressionCreateSchema.parse(await request.json());
    const impression = await recordImpressionService(input);

    return successResponse({ impression }, { status: 201, message: "Impression recorded." });
  } catch (error) {
    return errorResponse(error);
  }
}
