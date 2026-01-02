import { CONSTANTS } from '../config/constants.js';
import type { PaginationParams, PaginationMeta } from '../types/models.js';

export function normalizePagination(page?: number, limit?: number): PaginationParams {
  return {
    page: page && page > 0 ? page : CONSTANTS.PAGINATION.DEFAULT_PAGE,
    limit:
      limit && limit > 0 && limit <= CONSTANTS.PAGINATION.MAX_LIMIT
        ? limit
        : CONSTANTS.PAGINATION.DEFAULT_LIMIT,
  };
}

export function calculateOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  totalItems: number
): PaginationMeta {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    total: totalItems,
    pages: totalPages,
  };
}
