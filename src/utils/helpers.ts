import { PaginatedResponse, PaginationData } from "../types";

// Validation utilities
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  // At least 6 characters
  return Boolean(password && password.length >= 6);
};

export const validateRequired = (
  fields: string[],
  data: Record<string, any>
): string[] => {
  const missing: string[] = [];
  fields.forEach((field) => {
    if (!data[field] || data[field].toString().trim() === "") {
      missing.push(field);
    }
  });
  return missing;
};

// Response utilities
export const successResponse = <T>(data: T, message: string = "Success") => {
  return {
    success: true,
    message,
    data,
  };
};

export const errorResponse = (
  error: string | Error,
  statusCode: number = 500
) => {
  return {
    success: false,
    error: typeof error === "string" ? error : error.message,
    statusCode,
  };
};

// Pagination utilities
export const paginate = <T>(
  array: T[],
  page: number = 1,
  limit: number = 10
): PaginatedResponse<T> => {
  const offset = (page - 1) * limit;
  const items = array.slice(offset, offset + limit);

  const pagination: PaginationData = {
    currentPage: page,
    totalPages: Math.ceil(array.length / limit),
    totalItems: array.length,
    hasNext: offset + limit < array.length,
    hasPrev: page > 1,
  };

  return {
    items,
    pagination,
  };
};

// Sort utilities
export const sortBy = <T>(
  array: T[],
  field: keyof T,
  order: "asc" | "desc" = "asc"
): T[] => {
  return array.sort((a, b) => {
    let aValue: any = a[field];
    let bValue: any = b[field];

    // Handle string comparison
    if (typeof aValue === "string" && typeof bValue === "string") {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (order === "desc") {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    } else {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    }
  });
};
