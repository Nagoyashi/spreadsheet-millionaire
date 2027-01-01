// Pictures for the phone start screen, one per calculator, in a 108 × 84 box.
// solid: full white. soft: lighter white. cut: cut out of the other two.

export interface TileArt {
  solid: string
  soft?: string
  cut?: string
}

export const TILE_ART: Record<string, TileArt> = {
  fire: {
    solid: 'M30 52A24 24 0 0 1 78 52Z',
    soft: 'M8 56H100V62H8ZM22 66H86V71H22ZM50 10H58V22H50ZM22 20 27 15 35 23 30 28ZM86 20 81 15 73 23 78 28Z',
  },
  compound: {
    solid: 'M62 30H76V72H62ZM80 14H94V72H80ZM14 72H94V75H14Z',
    soft: 'M26 56H40V72H26ZM44 44H58V72H44Z',
  },
  sankey: {
    solid:
      'M10 12C54 12 54 8 98 8V34C54 34 54 40 10 40ZM6 12H11V66H6ZM97 8H102V34H97ZM97 50H102V76H97Z',
    soft: 'M10 42C54 42 54 50 98 50V76C54 76 54 66 10 66Z',
  },
  investment_fee: {
    solid: 'M50 12A30 30 0 1 0 80 42H50Z',
    soft: 'M56 6A30 30 0 0 1 86 36H56Z',
    cut: 'M38 46a4 4 0 1 0 .1 0ZM50 58a4 4 0 1 0 .1 0Z',
  },
  inflation: {
    solid: 'M30 20a22 22 0 1 0 .1 0Z',
    soft: 'M68 36a14 14 0 1 0 .1 0ZM93 48a8 8 0 1 0 .1 0Z',
    cut: 'M28 32H32V52H28Z',
  },
  dividend: {
    solid: 'M36 60H72A6 6 0 0 1 72 72H36A6 6 0 0 1 36 60ZM54 8a12 12 0 1 0 .1 0Z',
    soft: 'M36 46H72A6 6 0 0 1 72 58H36A6 6 0 0 1 36 46ZM36 32H72A6 6 0 0 1 72 44H36A6 6 0 0 1 36 32Z',
    cut: 'M52.500 14H55.500V26H52.500Z',
  },
  withdrawal: {
    solid: 'M30 8H78V15H30ZM30 69H78V76H30ZM54 48 72 66H36ZM42 28H66L54 40Z',
    soft: 'M34 18H74C74 32 62 36 58 42 62 48 74 52 74 66H34C34 52 46 48 50 42 46 36 34 32 34 18Z',
  },
  debt_payoff: {
    solid: 'M24 18H84A6 6 0 0 1 90 24V62A6 6 0 0 1 84 68H24A6 6 0 0 1 18 62V24A6 6 0 0 1 24 18Z',
    cut: 'M18 28H90V38H18ZM26 52H48V57H26Z',
  },
  mortgage: {
    solid: 'M54 10 90 40H18Z',
    soft: 'M28 40H80V74H28Z',
    cut: 'M48 52H60V74H48ZM66 48H74V56H66Z',
  },
  coast_fire: {
    solid: 'M50 8V54H22ZM20 58H90L80 72H30Z',
    soft: 'M56 18 82 54H56Z',
  },
  emergency_fund: {
    solid: 'M54 12A36 32 0 0 1 90 44H18A36 32 0 0 1 54 12Z',
    soft: 'M51 44H57V66A9 9 0 0 1 39 66H45A3 3 0 0 0 51 66Z',
  },
  barista_fire: {
    solid: 'M26 32H74V58A14 14 0 0 1 60 72H40A14 14 0 0 1 26 58Z',
    soft: 'M74 38H80A9 9 0 0 1 80 58H74V52H79A3.5 3.5 0 0 0 79 45H74ZM38 12H43V26H38ZM52 12H57V26H52Z',
  },
}
