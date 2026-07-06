import { successResponse } from "@/lib/api/response";

export async function GET() {
  return successResponse({
    version: "v2",
    status: "ok",
  });
}
