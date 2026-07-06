import { errorResponse, successResponse } from "@/lib/api/response";
import { adUpdateSchema } from "@/schemas/v2/ads";
import { deleteAdService, getAdService, updateAdService } from "@/services/v2/ads.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ad = await getAdService(id);

    return successResponse({ ad });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const input = adUpdateSchema.parse(await request.json());
    const ad = await updateAdService(id, input);

    return successResponse({ ad }, { message: "Ad updated." });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ad = await deleteAdService(id);

    return successResponse({ ad }, { message: "Ad removed or paused." });
  } catch (error) {
    return errorResponse(error);
  }
}
