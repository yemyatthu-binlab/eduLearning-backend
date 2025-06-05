// utils/paginationResponse.ts
import { Response } from "express";

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function sendPaginatedResponse(res: Response, data: any, pagination: Pagination) {
  return res.status(200).json({
    success: true,
    data,
    pagination,
  });
}
