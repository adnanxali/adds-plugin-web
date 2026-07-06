import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError, toApiError } from "@/lib/api/errors";

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ApiErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function successResponse<T>(
  data: T,
  init?: { status?: number; message?: string },
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(init?.message ? { message: init.message } : {}),
    },
    { status: init?.status ?? 200 },
  );
}

export function errorResponse(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "The request payload is invalid.",
          details: error.flatten(),
        },
      },
      { status: 400 },
    );
  }

  const apiError = toApiError(error);

  return NextResponse.json(
    {
      success: false,
      error: {
        code: apiError.code,
        message: apiError.message,
        ...(apiError.details ? { details: apiError.details } : {}),
      },
    },
    { status: apiError.status },
  );
}

export function notFoundResponse(message = "Resource not found.") {
  return errorResponse(new ApiError("NOT_FOUND", message, 404));
}
