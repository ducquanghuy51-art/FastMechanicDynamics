import { deepFreeze } from '../internal/utils/freeze.js';
import type { ErrorCode, ErrorDetails } from '../types/index.js';

export const FASTMECHANICDYNAMICS_ERROR_CODES: readonly ErrorCode[] = Object.freeze([
  'INVALID_OPTION',
  'INVALID_ID',
  'MISSING_FIELD',
  'NOT_FOUND',
  'DUPLICATE_ID',
  'WRONG_KIND',
  'INVALID_INPUT',
  'PARSE_ERROR',
  'COMPUTATION_FAILED',
  'LIMIT_EXCEEDED',
  'ABORTED',
  'IO_ERROR',
] as const);

const ERROR_CODE_SET = new Set<string>(FASTMECHANICDYNAMICS_ERROR_CODES);

export class FastMechanicDynamicsError extends Error {
  public readonly code: ErrorCode;
  public readonly operation: string;
  public readonly details: ErrorDetails | undefined;

  public constructor(
    code: ErrorCode,
    operation: string,
    message: string,
    details?: ErrorDetails,
  ) {
    super(`[${code}] ${operation}: ${message}`);
    this.name = 'FastMechanicDynamicsError';
    this.code = code;
    this.operation = operation;
    this.details = details !== undefined ? deepFreeze(details) : undefined;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isFastMechanicDynamicsError(value: unknown): value is FastMechanicDynamicsError {
  return value instanceof FastMechanicDynamicsError;
}

export function isFastMechanicDynamicsErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && ERROR_CODE_SET.has(value);
}
