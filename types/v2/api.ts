import type { ApiErrorResponse, ApiSuccessResponse } from "@/lib/api/response";

export type V2ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type PaginationParams = {
  page: number;
  pageSize: number;
};

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};
