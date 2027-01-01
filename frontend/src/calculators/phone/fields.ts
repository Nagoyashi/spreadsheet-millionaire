import { MONEY_MAX, type NumberFieldSpec } from '../../components/phone/numberField'

// Builders for the number fields of the phone views. The limits match the
// desktop inputs; `slider` is the usual range, and the number pad goes beyond.

export const amount = (label: string, slider: number, step: number): NumberFieldSpec => ({
  label,
  prefix: '$',
  min: 0,
  max: MONEY_MAX,
  slider: { max: slider, step },
})

export const percent = (
  label: string,
  max: number,
  slider: number,
  { min = 0, step = 0.1 } = {}
): NumberFieldSpec => ({ label, suffix: '%', min, max, slider: { max: slider, step } })

export const span = (
  label: string,
  max: number,
  { min = 1, slider = max, suffix = ' years' } = {}
): NumberFieldSpec => ({
  label,
  suffix,
  min,
  max,
  whole: true,
  slider: { max: slider, step: 1 },
})
