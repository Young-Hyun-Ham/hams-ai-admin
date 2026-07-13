export const FIELDS_TO_NORMALIZE = new Set<string>(['cor_rmk']);

export const normalizeValue = (value: unknown): unknown => {
  if (typeof value !== 'string') return value ?? null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};

export const normalizeFieldIfNeeded = (
  field: string,
  value: unknown,
): unknown => (FIELDS_TO_NORMALIZE.has(field) ? normalizeValue(value) : value);
