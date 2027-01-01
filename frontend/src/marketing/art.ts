import type { TileArt } from '../calculators/tileArt'

// Pictures of the marketing pages, in the same 108 × 84 box and style as the
// calculator tiles (components/TilePicture.tsx).

/** A sheet of cells with an arrow lifting it out of a tray. */
export const OPEN_FILE: TileArt = {
  solid: 'M54 8 70 26H60V46H48V26H38ZM20 54H28V68H80V54H88V76H20Z',
  soft: 'M30 30H44V50H64V30H78V62H30Z',
}

/** Rows of a sheet, ticked off. */
export const CHECKED: TileArt = {
  solid: 'M76 40a18 18 0 1 0 .1 0Z',
  soft: 'M16 10H80V22H16ZM16 28H80V34C66 33 56 42 54 50H16ZM16 56H54C54 64 57 70 62 74H16Z',
  cut: 'M66 58 69 55 74 60 84 50 87 53 74 66ZM36 10H39V74H36Z',
}

/** A rising line with today marked. */
export const STANDING: TileArt = {
  solid: 'M14 58 17 64 39 51 57 57 88 24 84 20 56 50 38 44ZM86 12a10 10 0 1 0 .1 0Z',
  soft: 'M14 66 39 53 57 59 86 30V76H14Z',
}

export const NET_WORTH: TileArt = {
  solid:
    'M24 22H78A6 6 0 0 1 84 28V66A6 6 0 0 1 78 72H24A6 6 0 0 1 18 66V28A6 6 0 0 1 24 22ZM70 40H92V54H70A7 7 0 0 1 70 40Z',
  soft: 'M28 12H74V18H28Z',
  cut: 'M64 36H84V40H71A7 7 0 0 0 71 54H84V58H64ZM71 44.500a2.500 2.500 0 1 0 .1 0Z',
}

export const INCOME_EXPENSES: TileArt = {
  solid: 'M14 28H72V16L94 34 72 52V40H14Z',
  soft: 'M94 56H36V46L14 62 36 78V68H94Z',
}
