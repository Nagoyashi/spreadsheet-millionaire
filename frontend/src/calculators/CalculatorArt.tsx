import type { ReactNode } from 'react'

// Pictures for the phone app, one per calculator, in a 96 × 96 box. They are
// drawn to sit on the calculator's own gradient, so they use light shapes, a
// shaded side for depth and the brand's amber as the accent.

const WHITE = '#ffffff'
const SHADE = '#d8e1ef'
const INK = '#26344d'
const AMBER = '#fbbf24'
const AMBER_DARK = '#e08e0b'
const GREEN = '#4ade80'
const GREEN_DARK = '#16a34a'
const RED = '#f87171'
const RED_DARK = '#dc4c4c'
const SKY = '#93c5fd'

// A pile of coins standing on y = 80.
function Coins({ x, count }: { x: number; count: number }) {
  return Array.from({ length: count }, (_, i) => {
    const y = 74 - i * 7
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing, never reordered
      <g key={i}>
        <path d={`M${x - 11} ${y}v5a11 4 0 0 0 22 0v-5Z`} fill={AMBER_DARK} />
        <ellipse cx={x} cy={y} rx={11} ry={4} fill={AMBER} />
        <ellipse cx={x} cy={y} rx={6.5} ry={2} fill="#fde68a" />
      </g>
    )
  })
}

const ground = <ellipse cx={48} cy={82} rx={36} ry={5} fill="black" fillOpacity={0.14} />

const ART: Record<string, ReactNode> = {
  // A palm on a beach
  fire: (
    <>
      <circle cx={66} cy={30} r={15} fill={AMBER} />
      <circle cx={66} cy={30} r={10} fill="#fde68a" />
      <path d="M12 82C18 66 78 66 84 82Z" fill="#fde9c0" />
      <path d="M48 75C58 70 78 72 84 82H46Z" fill="#f0d196" />
      <path d="M36 74C38 58 39 48 35 36L40 35C45 48 45 60 43 74Z" fill="#a66a38" />
      <path d="M37 37C28 26 16 28 11 38 21 34 29 34 37 37Z" fill={GREEN} />
      <path d="M37 37C30 18 18 15 13 18 24 21 31 27 37 37Z" fill={GREEN_DARK} />
      <path d="M37 37C38 20 50 13 58 17 48 21 42 28 37 37Z" fill={GREEN} />
      <path d="M37 37C48 28 58 32 61 42 52 36 46 35 37 37Z" fill={GREEN_DARK} />
      <path d="M37 37C43 40 47 47 46 55 42 48 40 42 37 37Z" fill={GREEN} />
      <circle cx={37} cy={40} r={3.5} fill="#7c4a22" />
    </>
  ),
  // Growing piles of coins with a plant on the highest one
  compound: (
    <>
      {ground}
      <Coins x={22} count={2} />
      <Coins x={48} count={4} />
      <Coins x={74} count={6} />
      <path d="M72.5 38V22H75.5V38Z" fill={GREEN_DARK} />
      <path d="M74 27C72 16 62 12 54 14 56 24 64 29 74 27Z" fill={GREEN} />
      <path d="M74 24C75 13 84 9 91 11 90 20 83 26 74 24Z" fill={GREEN_DARK} />
    </>
  ),
  // One stream splitting into three
  sankey: (
    <>
      <path d="M18 24C50 24 46 12 78 12V30C50 30 52 42 18 42Z" fill={AMBER} />
      <path d="M18 42H78V58H18Z" transform="translate(0 -3)" fill={WHITE} />
      <path d="M18 54C52 54 50 66 78 66V82C46 82 50 68 18 68Z" fill={SKY} />
      <rect x={12} y={20} width={9} height={52} rx={4.5} fill={INK} />
      <rect x={75} y={9} width={9} height={24} rx={4.5} fill={AMBER_DARK} />
      <rect x={75} y={38} width={9} height={18} rx={4.5} fill={SHADE} />
      <rect x={75} y={63} width={9} height={22} rx={4.5} fill="#5b9be8" />
    </>
  ),
  // A pie with a slice taken out
  investment_fee: (
    <>
      {ground}
      <path d="M12 46A32 32 0 0 0 76 52V58A32 32 0 0 1 12 52Z" fill={SHADE} />
      <path d="M44 46V14A32 32 0 1 0 76 46Z" fill={WHITE} />
      <path d="M53 37V8A30 30 0 0 1 83 37V42H53Z" fill={AMBER_DARK} />
      <path d="M53 37V7A30 30 0 0 1 83 37Z" fill={AMBER} />
      <path d="M23 62 43 34" stroke={RED_DARK} strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={26} cy={42} r={5} fill="none" stroke={RED_DARK} strokeWidth={4} />
      <circle cx={42} cy={58} r={5} fill="none" stroke={RED_DARK} strokeWidth={4} />
    </>
  ),
  // A price tag carried up by a balloon
  inflation: (
    <>
      <path d="M48 52C44 60 53 62 48 70" fill="none" stroke={WHITE} strokeWidth={2} />
      <path
        d="M48 8C66 8 72 22 70 33 68 44 58 51 48 51 38 51 28 44 26 33 24 22 30 8 48 8Z"
        fill={WHITE}
      />
      <path d="M56 9C72 14 72 26 70 33 68 44 58 51 48 51 62 42 64 24 56 9Z" fill={SHADE} />
      <path d="M44 50H52L54 56H42Z" fill={SHADE} />
      <path
        d="M36 17C31 21 30 27 31 32"
        fill="none"
        stroke="#fff3d6"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path d="M48 64 62 71V88H34V71Z" fill={AMBER} />
      <path d="M48 64 62 71V88H48Z" fill={AMBER_DARK} />
      <circle cx={48} cy={72} r={2.5} fill={INK} />
      <path d="M40 80H56" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  // A tree that grows coins
  dividend: (
    <>
      {ground}
      <path d="M43 82C46 70 45 60 44 50H53C52 60 52 70 56 82Z" fill="#a66a38" />
      <path d="M50 50H53C52 60 52 70 56 82H51C48 70 49 60 50 50Z" fill="#7c4a22" />
      <circle cx={30} cy={42} r={17} fill={GREEN} />
      <circle cx={66} cy={42} r={17} fill={GREEN_DARK} />
      <circle cx={48} cy={28} r={21} fill={GREEN} />
      <path d="M54 8A21 21 0 0 1 54 48 30 30 0 0 0 54 8Z" fill={GREEN_DARK} />
      {[
        [30, 42],
        [46, 24],
        [64, 44],
        [50, 46],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={7} fill={AMBER_DARK} />
          <circle cx={x} cy={Number(y) - 1} r={6.5} fill={AMBER} />
          <circle cx={x} cy={Number(y) - 1} r={3.5} fill="#fde68a" />
        </g>
      ))}
    </>
  ),
  // An hourglass with golden sand
  withdrawal: (
    <>
      {ground}
      <path
        d="M28 18H68C68 36 56 40 53 48 56 56 68 60 68 78H28C28 60 40 56 43 48 40 40 28 36 28 18Z"
        fill={WHITE}
        fillOpacity={0.55}
      />
      <path d="M33 30H63C60 38 53 41 50 47H46C43 41 36 38 33 30Z" fill={AMBER} />
      <path d="M47 46H49V66H47Z" fill={AMBER} />
      <path d="M48 61C58 64 64 70 65 77H31C32 70 38 64 48 61Z" fill={AMBER} />
      <path d="M48 61C58 64 64 70 65 77H48Z" fill={AMBER_DARK} />
      <rect x={22} y={10} width={52} height={9} rx={4.5} fill={WHITE} />
      <rect x={22} y={15} width={52} height={4} rx={2} fill={SHADE} />
      <rect x={22} y={76} width={52} height={9} rx={4.5} fill={WHITE} />
      <rect x={22} y={81} width={52} height={4} rx={2} fill={SHADE} />
    </>
  ),
  // A credit card cut in two
  debt_payoff: (
    <>
      <g transform="rotate(-10 30 50)">
        <path
          d="M14 28H44L38 40 44 50 37 60 42 72H14A6 6 0 0 1 8 66V34A6 6 0 0 1 14 28Z"
          fill={WHITE}
        />
        <path d="M8 37H39.5L38 40 41 46H8Z" fill={INK} />
        <rect x={14} y={54} width={12} height={9} rx={2} fill={AMBER} />
      </g>
      <g transform="rotate(10 68 50)">
        <path d="M54 28H82A6 6 0 0 1 88 34V66A6 6 0 0 1 82 72H52L47 60 54 50 48 40Z" fill={SHADE} />
        <path d="M49.5 37H88V46H51L48 40Z" fill={INK} />
        <path d="M66 62H80" stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
      </g>
    </>
  ),
  // A house
  mortgage: (
    <>
      {ground}
      <rect x={64} y={18} width={9} height={20} fill={RED_DARK} />
      <path d="M22 42H74V82H22Z" fill={WHITE} />
      <path d="M62 42H74V82H62Z" fill={SHADE} />
      <path d="M48 12 86 44 81 50 48 23 15 50 10 44Z" fill={RED} />
      <path d="M48 12 86 44 81 50 48 23Z" fill={RED_DARK} />
      <path d="M41 82V62A7 7 0 0 1 55 62V82Z" fill={AMBER_DARK} />
      <circle cx={51.5} cy={71} r={1.5} fill={WHITE} />
      <rect x={27} y={54} width={9} height={10} rx={1.5} fill={SKY} />
      <rect x={60} y={54} width={9} height={10} rx={1.5} fill={SKY} />
      <circle cx={48} cy={40} r={5} fill={SKY} />
    </>
  ),
  // A sailing boat, carried by the wind
  coast_fire: (
    <>
      <path d="M46 8H50V66H46Z" fill="#a66a38" />
      <path d="M44 12V58H14C28 46 38 30 44 12Z" fill={WHITE} />
      <path d="M44 34V58H14C20 53 25 47 30 41Z" fill={SHADE} />
      <path d="M53 18C70 28 78 44 80 58H53Z" fill={AMBER} />
      <path d="M53 42C64 44 74 50 80 58H53Z" fill={AMBER_DARK} />
      <path d="M12 63H86C83 74 76 80 66 80H32C21 80 15 73 12 63Z" fill={RED} />
      <path d="M12 63H86L84.5 68H13.5Z" fill={WHITE} />
      <path
        d="M4 80C12 74 18 74 26 80 34 86 40 86 48 80 56 74 62 74 70 80 78 86 84 86 92 80V92H4Z"
        fill={SKY}
      />
    </>
  ),
  // An umbrella over a few coins
  emergency_fund: (
    <>
      {ground}
      <Coins x={28} count={2} />
      <Coins x={68} count={3} />
      <path
        d="M46.5 40H49.5V74A7 7 0 0 1 35.5 74"
        fill="none"
        stroke="#a66a38"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M48 10C70 10 86 26 88 46 82 41 74 41 68 46 62 41 54 41 48 46 42 41 34 41 28 46 22 41 14 41 8 46 10 26 26 10 48 10Z"
        fill={WHITE}
      />
      <path
        d="M48 10C60 18 66 30 68 46 62 41 54 41 48 46 42 41 34 41 28 46 30 30 36 18 48 10Z"
        fill={AMBER}
      />
      <path d="M48 10C60 18 66 30 68 46 62 41 54 41 48 46Z" fill={AMBER_DARK} />
      <path d="M46.5 5H49.5V12H46.5Z" fill={INK} />
    </>
  ),
  // A cup of coffee
  barista_fire: (
    <>
      <ellipse cx={46} cy={80} rx={38} ry={6} fill={SHADE} />
      <ellipse cx={46} cy={78} rx={38} ry={6} fill={WHITE} />
      <path d="M70 46H76A10 10 0 0 1 76 66H68" fill="none" stroke={SHADE} strokeWidth={6} />
      <path d="M18 40H74V54C74 70 64 78 54 78H38C28 78 18 70 18 54Z" fill={WHITE} />
      <path d="M60 40H74V54C74 70 64 78 54 78H46C58 72 61 58 60 40Z" fill={SHADE} />
      <ellipse cx={46} cy={40} rx={28} ry={7} fill={SHADE} />
      <ellipse cx={46} cy={41} rx={24} ry={5} fill="#7c4a22" />
      <path d="M40 64C31 57 35 50 40 54 45 50 49 57 40 64Z" fill={RED} />
      <path
        d="M36 27C31 21 41 18 36 11M49 27C44 21 54 18 49 11M62 27C57 21 67 18 62 11"
        fill="none"
        stroke={WHITE}
        strokeWidth={4}
        strokeLinecap="round"
        strokeOpacity={0.8}
      />
    </>
  ),
}

export default function CalculatorArt({ type, className }: { type: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" className={className}>
      {ART[type]}
    </svg>
  )
}
