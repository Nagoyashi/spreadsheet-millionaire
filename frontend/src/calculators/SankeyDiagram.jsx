import { useState, useEffect, useRef, useCallback } from 'react'
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
  Plus,
  Link2,
  Check,
  Trash2,
} from 'lucide-react'
import { useIsPhone } from '../hooks/useIsPhone'
import { fmt } from '../utils/format'
import { stripVersion } from '../utils/migrateCalcData'
import { buildInitialSlices, normalizeSlices, totals, uid } from './core/cashflow'
import CashflowPhone from './phone/CashflowPhone'
import SankeyChart, { GROUP_PALETTE, INCOME_PALETTE } from './SankeyChart'

const CURRENCIES = ['$', '€', '£']

// ─── Editable item row ────────────────────────────────────────────────────────
function ItemRow({ item, colour, currency, onLabelChange, onValueChange, onRemove, indent }) {
  return (
    <div className={`flex items-center gap-2 group ${indent ? 'pl-4' : ''}`}>
      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colour }} />
      <input
        type="text"
        value={item.label}
        onChange={(e) => onLabelChange(item.id, e.target.value)}
        maxLength={40}
        aria-label="Item name"
        className="flex-1 min-w-0 text-sm text-gray-700 bg-transparent border-b border-gray-200 focus:border-blue-400 focus:outline-hidden px-1 py-0.5 transition-colors truncate"
      />
      <div className="flex rounded-sm border border-gray-200 overflow-hidden focus-within:ring-1 focus-within:ring-blue-400 shrink-0">
        <span className="px-2 py-1 bg-gray-50 text-gray-400 text-xs border-r border-gray-200 flex items-center">
          {currency}
        </span>
        <input
          type="number"
          value={item.value}
          onChange={(e) => {
            // Native min only guards the spinner; clamp typed/pasted negatives too.
            const raw = e.target.value
            if (raw === '') {
              onValueChange(item.id, '')
              return
            }
            const num = Number(raw)
            if (!Number.isFinite(num)) return
            onValueChange(item.id, num < 0 ? '0' : raw)
          }}
          min={0}
          aria-label={`${item.label || 'Item'} amount`}
          className="w-16 px-2 py-1 text-xs text-gray-700 bg-white focus:outline-hidden text-right"
        />
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="text-gray-300 hover:text-red-400 transition-colors px-0.5 opacity-0 group-hover:opacity-100 shrink-0"
        aria-label="Remove"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

// ─── Group editor (one expense group with its subcategories) ───────────────────
function GroupEditor({
  group,
  colour,
  currency,
  onGroupLabel,
  onItemLabel,
  onItemValue,
  onItemRemove,
  onItemAdd,
  onGroupRemove,
}) {
  return (
    <div className="border border-gray-100 rounded-lg p-3 space-y-2">
      <div className="flex items-center gap-2 group/header">
        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colour }} />
        <input
          type="text"
          value={group.label}
          onChange={(e) => onGroupLabel(group.id, e.target.value)}
          maxLength={40}
          aria-label="Group name"
          className="flex-1 min-w-0 text-sm font-semibold text-gray-700 bg-transparent border-b border-transparent hover:border-gray-200 focus:border-blue-400 focus:outline-hidden px-1 py-0.5 transition-colors truncate"
        />
        <button
          onClick={() => onGroupRemove(group.id)}
          className="text-gray-300 hover:text-red-400 transition-colors px-0.5 opacity-0 group-hover/header:opacity-100 shrink-0"
          aria-label="Remove group"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2">
        {group.items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            colour={colour}
            currency={currency}
            indent
            onLabelChange={(id, label) => onItemLabel(group.id, id, label)}
            onValueChange={(id, value) => onItemValue(group.id, id, value)}
            onRemove={(id) => onItemRemove(group.id, id)}
          />
        ))}
      </div>

      <button
        onClick={() => onItemAdd(group.id)}
        className="text-xs text-blue-600 hover:text-blue-700 font-medium transition pl-4"
      >
        + Add item
      </button>
    </div>
  )
}

// Permalink: encode/decode full state as base64 in the URL (?data=...).
// No backend — pure client-side share.
function encodeState(state) {
  try {
    const json = JSON.stringify(state)
    return btoa(encodeURIComponent(json))
  } catch {
    return null
  }
}
function decodeState(param) {
  try {
    const parsed = JSON.parse(decodeURIComponent(atob(param)))
    // Normalise rather than trust: a parseable-but-malformed payload renders the
    // default diagram instead of crashing. Only an undecodable param → null.
    return normalizeSlices(parsed)
  } catch {
    return null
  }
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function SankeyDiagram({ initialData, onDataChange, gradient }) {
  const isPhone = useIsPhone()
  // Permalink takes precedence over initialData on first mount.
  const urlState = (() => {
    if (typeof window === 'undefined') return null
    const param = new URLSearchParams(window.location.search).get('data')
    return param ? decodeState(param) : null
  })()

  const seed = urlState
    ? { income_sources: urlState.income_sources, expense_groups: urlState.expense_groups }
    : buildInitialSlices(initialData)

  const [incomeSources, setIncomeSources] = useState(seed.income_sources)
  const [expenseGroups, setExpenseGroups] = useState(seed.expense_groups)
  const [currency, setCurrency] = useState(urlState?.currency || '$')
  const [mode, setMode] = useState('amount') // 'amount' | 'percent'
  const [copied, setCopied] = useState(false)

  // Reload when a saved record loads (but not when the URL seeded us)
  useEffect(() => {
    if (initialData && !urlState) {
      const next = buildInitialSlices(initialData)
      setIncomeSources(next.income_sources)
      setExpenseGroups(next.expense_groups)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData])

  // Notify parent (strip internal version key)
  const onDataChangeRef = useRef(onDataChange)
  useEffect(() => {
    onDataChangeRef.current = onDataChange
  }, [onDataChange])
  useEffect(() => {
    onDataChangeRef.current?.(
      stripVersion({
        income_sources: incomeSources,
        expense_groups: expenseGroups,
      })
    )
  }, [incomeSources, expenseGroups])

  // ── Income mutations ──
  const addIncome = () => {
    const id = uid()
    setIncomeSources((p) => [...p, { id, label: 'New source', value: 0 }])
    return id
  }
  const incomeLabel = (id, label) =>
    setIncomeSources((p) => p.map((s) => (s.id === id ? { ...s, label } : s)))
  const incomeValue = (id, value) =>
    setIncomeSources((p) =>
      p.map((s) => (s.id === id ? { ...s, value: parseFloat(value) || 0 } : s))
    )
  const removeIncome = (id) => setIncomeSources((p) => p.filter((s) => s.id !== id))

  // ── Group / item mutations ──
  const addGroup = () =>
    setExpenseGroups((p) => [
      ...p,
      { id: uid(), label: 'New group', items: [{ id: uid(), label: 'New item', value: 0 }] },
    ])
  const removeGroup = (gid) => setExpenseGroups((p) => p.filter((g) => g.id !== gid))
  const groupLabel = (gid, label) =>
    setExpenseGroups((p) => p.map((g) => (g.id === gid ? { ...g, label } : g)))
  const addItem = (gid) => {
    const id = uid()
    setExpenseGroups((p) =>
      p.map((g) =>
        g.id === gid ? { ...g, items: [...g.items, { id, label: 'New item', value: 0 }] } : g
      )
    )
    return id
  }
  const itemLabel = (gid, iid, label) =>
    setExpenseGroups((p) =>
      p.map((g) =>
        g.id === gid
          ? { ...g, items: g.items.map((it) => (it.id === iid ? { ...it, label } : it)) }
          : g
      )
    )
  const itemValue = (gid, iid, value) =>
    setExpenseGroups((p) =>
      p.map((g) =>
        g.id === gid
          ? {
              ...g,
              items: g.items.map((it) =>
                it.id === iid ? { ...it, value: parseFloat(value) || 0 } : it
              ),
            }
          : g
      )
    )
  const itemRemove = (gid, iid) =>
    setExpenseGroups((p) =>
      p.map((g) => (g.id === gid ? { ...g, items: g.items.filter((it) => it.id !== iid) } : g))
    )

  // ── Totals ──
  const {
    income: totalIncome,
    expenses: totalExpenses,
    surplus,
  } = totals({ income_sources: incomeSources, expense_groups: expenseGroups })
  const savingsRate = totalIncome > 0 ? ((surplus / totalIncome) * 100).toFixed(1) : '0'

  // ── Permalink ──
  const handleCopyLink = useCallback(async () => {
    const encoded = encodeState({
      income_sources: incomeSources,
      expense_groups: expenseGroups,
      currency,
    })
    if (!encoded) return
    const url = `${window.location.origin}${window.location.pathname}?data=${encoded}`
    try {
      await navigator.clipboard.writeText(url)
      // Reflect the shareable state in the address bar without a reload
      window.history.replaceState(null, '', url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked — still update the URL so the user can copy manually
      window.history.replaceState(null, '', url)
    }
  }, [incomeSources, expenseGroups, currency])

  const fmtStat = (v) =>
    mode === 'percent'
      ? `${totalIncome > 0 ? ((v / totalIncome) * 100).toFixed(1) : '0'}%`
      : fmt(v, { currency, thousandDecimals: 1 })

  if (isPhone) {
    return (
      <CashflowPhone
        incomeSources={incomeSources}
        expenseGroups={expenseGroups}
        currency={currency}
        currencies={CURRENCIES}
        onCurrency={setCurrency}
        income={{ add: addIncome, rename: incomeLabel, change: incomeValue, remove: removeIncome }}
        items={{ add: addItem, rename: itemLabel, change: itemValue, remove: itemRemove }}
        groups={{ add: addGroup, rename: groupLabel, remove: removeGroup }}
        copied={copied}
        onCopyLink={handleCopyLink}
        gradient={gradient}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SankeyStat
          label="Total Income"
          value={fmtStat(totalIncome)}
          Icon={TrendingUp}
          iconClass="text-emerald-500"
          gradientClass="from-emerald-500 to-teal-600"
        />
        <SankeyStat
          label="Total Expenses"
          value={fmtStat(totalExpenses)}
          Icon={TrendingDown}
          iconClass="text-red-500"
          gradientClass="from-red-500 to-rose-600"
        />
        <SankeyStat
          label={surplus >= 0 ? 'Surplus' : 'Deficit'}
          value={fmtStat(Math.abs(surplus))}
          Icon={PiggyBank}
          iconClass="text-emerald-500"
          gradientClass="from-emerald-500 to-teal-600"
          highlight={surplus > 0}
        />
        <SankeyStat
          label="Savings Rate"
          value={`${savingsRate}%`}
          Icon={Percent}
          iconClass="text-violet-500"
          gradientClass="from-violet-500 to-purple-600"
        />
      </div>

      {/* Main area */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Inputs */}
        <div className="flex flex-col gap-4 w-full lg:w-72 shrink-0">
          {/* Income */}
          <div className="bg-white rounded-lg shadow-md p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Income
              </h3>
              <button
                onClick={addIncome}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            <div className="space-y-2.5">
              {incomeSources.map((item, i) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  colour={INCOME_PALETTE[i % INCOME_PALETTE.length].node}
                  currency={currency}
                  onLabelChange={incomeLabel}
                  onValueChange={incomeValue}
                  onRemove={removeIncome}
                />
              ))}
            </div>
          </div>

          {/* Expense groups */}
          <div className="bg-white rounded-lg shadow-md p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Expense groups
              </h3>
              <button
                onClick={addGroup}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add group
              </button>
            </div>
            <div className="space-y-3">
              {expenseGroups.map((group, gi) => (
                <GroupEditor
                  key={group.id}
                  group={group}
                  colour={GROUP_PALETTE[gi % GROUP_PALETTE.length].node}
                  currency={currency}
                  onGroupLabel={groupLabel}
                  onGroupRemove={removeGroup}
                  onItemLabel={itemLabel}
                  onItemValue={itemValue}
                  onItemRemove={itemRemove}
                  onItemAdd={addItem}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Diagram */}
        <div className="flex-1 bg-white rounded-lg shadow-md p-6 min-h-64">
          {/* Toolbar: currency picker + % toggle + permalink */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {/* Currency segmented control */}
              <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
                {CURRENCIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`px-3 py-1.5 text-sm font-medium transition ${currency === c ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {/* Amount / % toggle */}
              <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setMode('amount')}
                  className={`px-3 py-1.5 text-sm font-medium transition ${mode === 'amount' ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                >
                  {currency}
                </button>
                <button
                  onClick={() => setMode('percent')}
                  className={`px-3 py-1.5 text-sm font-medium transition ${mode === 'percent' ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                >
                  %
                </button>
              </div>
            </div>

            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50 transition"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" /> Copied
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" /> Copy permalink
                </>
              )}
            </button>
          </div>

          {totalIncome === 0 ? (
            <p className="text-sm text-gray-400 py-12 text-center">
              Add income to see the diagram.
            </p>
          ) : (
            <SankeyChart
              incomeSources={incomeSources}
              expenseGroups={expenseGroups}
              currency={currency}
              mode={mode}
              totalIncome={totalIncome}
            />
          )}

          {mode === 'percent' && (
            <p className="text-xs text-gray-400 mt-3">
              Percentages are shown as a share of total income.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

// Local stat card (kept here — Sankey's `highlight` variant isn't in ui/StatCard)
function SankeyStat({ label, value, Icon, iconClass, gradientClass, highlight }) {
  return (
    <div
      className={`rounded-lg shadow-md p-5 hover:shadow-lg hover:-translate-y-1 transition ${highlight ? 'bg-linear-to-r from-emerald-500 to-teal-600 text-white' : 'bg-white'}`}
    >
      <div className="flex items-start justify-between mb-3">
        <p className={`text-sm font-medium ${highlight ? 'text-emerald-100' : 'text-gray-600'}`}>
          {label}
        </p>
        <div className={`p-2 rounded-lg ${highlight ? 'bg-white/20' : 'bg-gray-50'}`}>
          <Icon className={`w-4 h-4 ${highlight ? 'text-white' : iconClass}`} />
        </div>
      </div>
      <p className={`text-4xl font-bold ${highlight ? 'text-white' : 'text-gray-800'}`}>{value}</p>
      {!highlight && <div className={`h-1 rounded-full bg-linear-to-r ${gradientClass} mt-4`} />}
    </div>
  )
}
