import AppError from "./errors.js";
import { ErrorDictionary } from "./errorDictionary.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const isValidIntegerInput = (value) => {
  return (
    typeof value === "number" ||
    (typeof value === "string" && /^\d+$/.test(value))
  );
};

export const validatePagination = (query = {}) => {
  const rawPage = query.page ?? DEFAULT_PAGE;
  const rawLimit = query.limit ?? DEFAULT_LIMIT;

  if (
    !isValidIntegerInput(rawPage) ||
    !isValidIntegerInput(rawLimit)
  ) {
    throw new AppError(ErrorDictionary.VALIDATION_ERROR);
  }

  const page = Number(rawPage);
  const limit = Number(rawLimit);

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_LIMIT ||
    !Number.isSafeInteger((page - 1) * limit)
  ) {
    throw new AppError(ErrorDictionary.VALIDATION_ERROR);
  }

  return {
    page,
    limit
  };
};