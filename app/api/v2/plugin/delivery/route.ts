import { errorResponse, successResponse } from "@/lib/api/response";
import { deliveryRequestSchema } from "@/schemas/v2/ads";
import { deliverAdService } from "@/services/v2/ads.service";

export async function POST(request: Request) {
  try {
    const input = deliveryRequestSchema.parse(await request.json());
    const result = await deliverAdService(input);

    return successResponse(result);
  } catch (error) {
    return errorResponse(error);
  }
}
