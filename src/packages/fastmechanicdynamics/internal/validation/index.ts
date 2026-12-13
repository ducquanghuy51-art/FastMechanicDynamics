import { FastMechanicDynamicsError } from '../../errors/index.js';
import type { Identifier } from '../../types/index.js';

const IDENTIFIER_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;

export function assertPlainObject(
  value: unknown,
  operation: string,
  field = 'options',
): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      operation,
      `Expected plain object for "${field}".`,
      { field, expected: 'plain-object', actual: value },
    );
  }
  const proto = Object.getPrototypeOf(value) as unknown;
  if (proto !== Object.prototype && proto !== null) {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      operation,
      `Expected plain object for "${field}".`,
      { field, expected: 'plain-object', actual: typeof value },
    );
  }
  return value as Record<string, unknown>;
}

export function rejectUnknownKeys(
  obj: Record<string, unknown>,
  allowed: readonly string[],
  operation: string,
): void {
  const allowedSet = new Set(allowed);
  const unknown = Object.keys(obj).filter((k) => !allowedSet.has(k));
  if (unknown.length > 0) {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      operation,
      `Unknown option key(s): ${unknown.join(', ')}.`,
      { keys: unknown, expected: allowed.join(', ') },
    );
  }
}

export function validateIdentifier(id: unknown, operation: string, field = 'id'): Identifier {
  if (typeof id !== 'string' || !IDENTIFIER_PATTERN.test(id)) {
    throw new FastMechanicDynamicsError(
      'INVALID_ID',
      operation,
      `Invalid identifier "${String(id)}". Must match /^[A-Za-z][A-Za-z0-9_-]*$/.`,
      { field, expected: '/^[A-Za-z][A-Za-z0-9_-]*$/', actual: id },
    );
  }
  return id;
}

export function validateFinite(value: unknown, operation: string, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      operation,
      `Field "${field}" must be a finite number.`,
      { field, expected: 'finite-number', actual: value },
    );
  }
  return value;
}

export function validatePositive(value: unknown, operation: string, field: string): number {
  const num = validateFinite(value, operation, field);
  if (num <= 0) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      operation,
      `Field "${field}" must be strictly greater than 0.`,
      { field, expected: '> 0', actual: num },
    );
  }
  return num;
}

export function validateNonNegative(value: unknown, operation: string, field: string): number {
  const num = validateFinite(value, operation, field);
  if (num < 0) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      operation,
      `Field "${field}" must be >= 0.`,
      { field, expected: '>= 0', actual: num },
    );
  }
  return num;
}

export function validateRange(
  value: unknown,
  min: number,
  max: number,
  operation: string,
  field: string,
): number {
  const num = validateFinite(value, operation, field);
  if (num < min || num > max) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      operation,
      `Field "${field}" must be within [${min}, ${max}].`,
      { field, expected: `[${min}, ${max}]`, actual: num },
    );
  }
  return num;
}
