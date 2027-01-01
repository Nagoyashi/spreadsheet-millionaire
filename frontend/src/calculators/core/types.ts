/** Inputs arrive as typed by the person, so a field can be a string or empty. */
export type FieldValue = number | string

export const toNumber = (value: FieldValue) => Number.parseFloat(String(value)) || 0

/** A calculator's inputs, derived from its defaults (without the version). */
export type InputsOf<Defaults> = { [K in Exclude<keyof Defaults, 'version'>]: FieldValue }
