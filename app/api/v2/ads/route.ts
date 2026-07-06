import { errorResponse, successResponse } from "@/lib/api/response";
import { adCreateSchema, adListQuerySchema } from "@/schemas/v2/ads";
import { createAdService, listAdsService } from "@/services/v2/ads.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = adListQuerySchema.parse(Object.fromEntries(url.searchParams.entries()));
    const ads = await listAdsService(query);

    return successResponse({ ads });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = adCreateSchema.parse(await request.json());
    const ad = await createAdService(input);

    return successResponse({ ad }, { status: 201, message: "Ad created." });
  } catch (error) {
    return errorResponse(error);
  }
}
