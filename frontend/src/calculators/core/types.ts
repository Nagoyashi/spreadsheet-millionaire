/** Inputs arrive as typed by the person, so a field can be a string or empty. */
export type FieldValue = number | string

export const toNumber = (value: FieldValue) => Number.parseFloat(String(value)) || 0
