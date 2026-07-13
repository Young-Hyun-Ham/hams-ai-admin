// code: label
export const TYPE_MAP = {
  STR: 'String',
  INT: 'Integer',
  LNG: 'Long',
  DBL: 'Double',
  BOL: 'Boolean',
  LDA: 'LocalDate',
  LDT: 'LocalDateTime',
  OBJ: 'Object',
  ARR: 'Array',
  DATE: 'Date',
  NUM: 'Number',
} as const;

export type TypeCode = keyof typeof TYPE_MAP; // 'STR' | 'INT' | 'OBJ' | ...

// code → label (show)
export const getTypeLabel = (code: string): string =>
  TYPE_MAP[code as TypeCode] || code;

// label → code (DB)
export const getTypeCode = (label: string): string => {
  const found = Object.entries(TYPE_MAP).find(([k, v]) => v === label);
  return found ? found[0] : label;
};

//render dropdown
export const TYPE_LABELS = Object.values(TYPE_MAP);
