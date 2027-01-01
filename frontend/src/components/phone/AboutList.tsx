import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { GITHUB_URL } from '../../marketing/links'

const LINKS = [
  { to: '/', label: 'About SpreadsheetMillionaire' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/imprint', label: 'Imprint' },
]

const ROW = 'min-h-13 px-4 flex items-center justify-between text-base text-gray-800'
const chevron = <ChevronRight className="w-4 h-4 text-gray-400" />

// What the page footer holds on a computer. Phones have no footer.
export default function AboutList() {
  return (
    <nav aria-label="About" className="bg-white rounded-2xl divide-y divide-gray-100">
      {LINKS.map(({ to, label }) => (
        <Link key={to} to={to} className={ROW}>
          {label}
          {chevron}
        </Link>
      ))}
      <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={ROW}>
        Source code
        {chevron}
      </a>
    </nav>
  )
}
