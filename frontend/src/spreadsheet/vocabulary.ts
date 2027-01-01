import type { Category } from './types'

// The words people use for their accounts, in English and German. Recognition
// only sets a starting point: every category can be changed on the page.

// Order matters: "Mortgage on the flat" is a debt before it is a property.
const CATEGORY_WORDS: [Category, RegExp][] = [
  [
    'debt',
    /mortgage|loan|\bdebt|liabilit|credit ?card|overdraft|owed|hypothek|kredit|darlehen|schuld|verbindlichk|leasing/i,
  ],
  ['pension', /pension|401|\bira\b|superann|retire|\bsipp\b|vorsorge|rente|bausparen/i],
  [
    'investments',
    /stock|share|\betfs?\b|fund|fonds|invest|broker|depot|aktie|wertpapier|crypto|krypto|bitcoin|\bbtc\b|\beth\b|bond|anleihe|gold|trade republic|flatex|degiro|ibkr|vanguard|\bisa\b/i,
  ],
  [
    'property',
    /house|flat\b|apartment|property|real estate|\bhome\b|haus|wohnung|immobil|grundst/i,
  ],
  [
    'cash',
    /cash|checking|current acc|saving|bank|giro|konto|spar|tagesgeld|festgeld|bargeld|emergency|notgroschen|n26|revolut|wise|paypal/i,
  ],
  ['other', /\bcar\b|auto\b|vehicle|watch|art\b|jewel|schmuck|collect|sammlung/i],
]

const TOTAL =
  /^(sub)?-?\s*(total|sum|summe|gesamt|zwischensumme|ges\b|equity|netto|reinverm)|^(vermögen|assets|liabilities|aktiva|passiva|schulden|debts)$|net ?worth|(total|summe|gesamt)$|nettoverm|reinverm|gesamtverm/i
const NET_WORTH = /net ?worth|nettoverm|reinverm|gesamtverm/i
const NOT_A_BALANCE =
  /%|percent|prozent|change|growth|veränd|differenz|^diff|delta|\brate\b|return|rendite|zins|month over|^avg|average|durchschnitt|sparquote/i
const INCOME_OR_SPENDING =
  /salary|wages|groceries|\brent\b|income|expense|utilities|subscription|insurance|restaurant|gehalt|lohn|lebensmittel|\bmiete\b|einnahm|ausgab|versicherung|strom|internet|kleidung|freizeit|urlaub/i
const CURRENT_VALUE = /value|balance|amount|current|today|wert|stand\b|saldo|betrag|aktuell|heute/i
const NOT_CURRENT_VALUE = /cost|kauf|einstand|quantity|stück|menge|qty/i

export const isTotalName = (name: string) => TOTAL.test(name.trim())
export const isNetWorthName = (name: string) => NET_WORTH.test(name)
export const isNotABalance = (name: string) => NOT_A_BALANCE.test(name)
export const isIncomeOrSpending = (name: string) => INCOME_OR_SPENDING.test(name)
export const isCurrentValueHeading = (name: string) => CURRENT_VALUE.test(name)
export const isOtherValueHeading = (name: string) => NOT_CURRENT_VALUE.test(name)

/** First match wins, so pass the account name before its section heading. */
export function guessCategory(...texts: string[]): Category | undefined {
  for (const text of texts) {
    for (const [category, words] of CATEGORY_WORDS) {
      if (text && words.test(text)) return category
    }
  }
  return undefined
}
