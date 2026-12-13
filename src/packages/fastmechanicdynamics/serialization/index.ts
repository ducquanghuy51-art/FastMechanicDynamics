import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import type { DataTable, SerializedEnvelope } from '../types/index.js';

const PACKAGE_NAME = 'fastmechanicdynamics';
const SCHEMA_VERSION = '2.0';

function replacer(_key: string, value: unknown): unknown {
  if (typeof value === 'bigint') {
    return { __type: 'bigint', value: value.toString() };
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    const label = Number.isNaN(value)
      ? 'NaN'
      : value > 0
        ? 'Infinity'
        : '-Infinity';
    return { __type: 'special-number', value: label };
  }
  return value;
}

function reviver(_key: string, value: unknown): unknown {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const rec = value as Record<string, unknown>;
    if (rec['__type'] === 'bigint' && typeof rec['value'] === 'string') {
      return BigInt(rec['value']);
    }
    if (rec['__type'] === 'special-number' && typeof rec['value'] === 'string') {
      if (rec['value'] === 'NaN') return Number.NaN;
      if (rec['value'] === 'Infinity') return Number.POSITIVE_INFINITY;
      if (rec['value'] === '-Infinity') return Number.NEGATIVE_INFINITY;
    }
  }
  return value;
}

export function encodeJson<T>(target: T): string {
  const envelope: SerializedEnvelope<T> = {
    schemaVersion: SCHEMA_VERSION,
    package: PACKAGE_NAME,
    data: target,
  };
  try {
    return JSON.stringify(envelope, replacer, 2);
  } catch (err) {
    throw new FastMechanicDynamicsError(
      'IO_ERROR',
      'encodeJson',
      `Failed to serialize target: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

export function decodeJson<T = unknown>(json: string): Readonly<T> {
  if (typeof json !== 'string' || json.trim().length === 0) {
    throw new FastMechanicDynamicsError(
      'PARSE_ERROR',
      'decodeJson',
      'Input JSON string must be non-empty.',
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json, reviver);
  } catch (err) {
    throw new FastMechanicDynamicsError(
      'PARSE_ERROR',
      'decodeJson',
      `Invalid JSON syntax: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new FastMechanicDynamicsError(
      'PARSE_ERROR',
      'decodeJson',
      'Serialized envelope must be a JSON object.',
    );
  }
  const env = parsed as Record<string, unknown>;
  if (env['schemaVersion'] !== SCHEMA_VERSION || env['package'] !== PACKAGE_NAME || !('data' in env)) {
    throw new FastMechanicDynamicsError(
      'PARSE_ERROR',
      'decodeJson',
      `Invalid envelope header. Expected schemaVersion="${SCHEMA_VERSION}" and package="${PACKAGE_NAME}".`,
      { actual: { schemaVersion: env['schemaVersion'], package: env['package'] } },
    );
  }
  return deepFreeze(env['data'] as T);
}

export function toTable(
  title: string,
  columns: readonly string[],
  rows: readonly (readonly (string | number | boolean | null)[])[],
): DataTable {
  if (typeof title !== 'string' || title.trim().length === 0) {
    throw new FastMechanicDynamicsError('INVALID_INPUT', 'toTable', 'Table title must be a non-empty string.');
  }
  if (!Array.isArray(columns) || columns.length === 0) {
    throw new FastMechanicDynamicsError('INVALID_INPUT', 'toTable', 'Table columns must be non-empty.');
  }
  return deepFreeze({
    kind: 'table' as const,
    title,
    columns: [...columns],
    rows: rows.map((r) => [...r]),
  });
}

function escapeCsvCell(cell: string | number | boolean | null | undefined): string {
  if (cell === null || cell === undefined) return '';
  const text = String(cell);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toCsv(table: DataTable): string {
  if (table.kind !== 'table') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'toCsv', 'Expected a DataTable payload.');
  }
  const header = table.columns.map(escapeCsvCell).join(',');
  const lines = table.rows.map((row) => row.map(escapeCsvCell).join(','));
  return [header, ...lines].join('\n');
}
