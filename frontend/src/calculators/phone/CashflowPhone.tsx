import { Check, ChevronRight, Link2, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import NameRow from '../../components/phone/NameRow'
import NumberPad from '../../components/phone/NumberPad'
import { formatField, MONEY_MAX } from '../../components/phone/numberField'
import { ResultFrame } from '../../components/phone/ResultPanel'
import SegmentedControl from '../../components/phone/SegmentedControl'
import Sheet from '../../components/phone/Sheet'
import { type CashflowGroup, type CashflowItem, groupTotal, totals } from '../core/cashflow'
import SankeyChart, { GROUP_PALETTE } from '../SankeyChart'
import { money } from './format'

interface Props {
  incomeSources: CashflowItem[]
  expenseGroups: CashflowGroup[]
  currency: string
  currencies: string[]
  onCurrency: (currency: string) => void
  /** `add` returns the id of the new entry. */
  income: {
    add: () => string
    rename: (id: string, label: string) => void
    change: (id: string, value: string) => void
    remove: (id: string) => void
  }
  items: {
    add: (groupId: string) => string
    rename: (groupId: string, id: string, label: string) => void
    change: (groupId: string, id: string, value: string) => void
    remove: (groupId: string, id: string) => void
  }
  groups: {
    add: () => void
    rename: (id: string, label: string) => void
    remove: (id: string) => void
  }
  copied: boolean
  onCopyLink: () => void
  gradient: string
}

/** An open entry. Without a group it is income. `text` is what is being typed. */
interface Editing {
  groupId: string | null
  id: string
  text: string
}

const colourOf = (palette: { node: string }[], index: number) =>
  palette[index % palette.length]?.node ?? ''

export default function CashflowPhone(props: Props) {
  const { incomeSources, expenseGroups, currency, income, items, groups, gradient } = props
  const [editing, setEditing] = useState<Editing | null>(null)
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null)

  const sums = totals({ income_sources: incomeSources, expense_groups: expenseGroups })
  const show = (n: number) => money(n, currency)
  const field = { label: 'Amount', prefix: currency, min: 0, max: MONEY_MAX }

  const editingGroup = expenseGroups.find((g) => g.id === editingGroupId)
  const entries = editing?.groupId
    ? expenseGroups.find((g) => g.id === editing.groupId)?.items
    : incomeSources
  const entry = editing && entries?.find((item) => item.id === editing.id)

  const rename = (label: string) => {
    if (!editing) return
    if (editing.groupId) items.rename(editing.groupId, editing.id, label)
    else income.rename(editing.id, label)
  }
  const change = (text: string) => {
    if (!editing) return
    setEditing({ ...editing, text })
    if (editing.groupId) items.change(editing.groupId, editing.id, text)
    else income.change(editing.id, text)
  }
  const remove = () => {
    if (!editing) return
    if (editing.groupId) items.remove(editing.groupId, editing.id)
    else income.remove(editing.id)
    setEditing(null)
  }

  const row = (item: CashflowItem, groupId: string | null) => (
    <button
      key={item.id}
      type="button"
      onClick={() => setEditing({ groupId, id: item.id, text: String(item.value) })}
      className="w-full min-h-13 px-4 flex items-center gap-3 text-left active:bg-gray-50"
    >
      <span className="flex-1 min-w-0 truncate text-base text-gray-800">
        {item.label || 'Unnamed'}
      </span>
      <span className="text-base font-bold text-gray-800 tabular-nums">{show(item.value)}</span>
      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
    </button>
  )
  const addRow = (label: string, onAdd: () => void) => (
    <button
      type="button"
      onClick={onAdd}
      className="w-full min-h-12 flex items-center justify-center gap-1.5 text-base font-semibold text-blue-700 active:bg-gray-50"
    >
      <Plus className="w-4 h-4" /> {label}
    </button>
  )

  return (
    <>
      <ResultFrame
        gradient={gradient}
        lead={sums.surplus >= 0 ? 'You have left over' : 'You spend more than you earn'}
        value={show(Math.abs(sums.surplus))}
        detail={`${show(sums.income)} in, ${show(sums.expenses)} out`}
      >
        {/* Each group's share of everything that is spent. */}
        <div className="max-w-xl mx-auto px-5 pt-3 pb-4">
          <div
            aria-hidden="true"
            className="flex gap-0.5 h-4 rounded-full overflow-hidden bg-white/20"
          >
            {expenseGroups.map((group, i) => (
              <span
                key={group.id}
                className="h-full"
                style={{
                  backgroundColor: colourOf(GROUP_PALETTE, i),
                  width: `${(groupTotal(group) / Math.max(sums.income, sums.expenses, 1)) * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
      </ResultFrame>

      <div className="max-w-xl mx-auto p-4 space-y-4">
        <section className="bg-white rounded-lg shadow-md overflow-hidden divide-y divide-gray-100">
          <h2 className="min-h-13 px-4 flex items-center justify-between text-base font-bold text-gray-800">
            Income <span className="tabular-nums">{show(sums.income)}</span>
          </h2>
          {incomeSources.map((item) => row(item, null))}
          {addRow('Add income', () => setEditing({ groupId: null, id: income.add(), text: '0' }))}
        </section>

        {expenseGroups.map((group, i) => (
          <section
            key={group.id}
            className="bg-white rounded-lg shadow-md overflow-hidden divide-y divide-gray-100"
          >
            <h2>
              <button
                type="button"
                onClick={() => setEditingGroupId(group.id)}
                className="w-full min-h-13 px-4 flex items-center gap-2.5 text-left text-base font-bold text-gray-800"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: colourOf(GROUP_PALETTE, i) }}
                />
                <span className="truncate">{group.label || 'Unnamed group'}</span>
                <Pencil aria-label="Rename or remove" className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="ml-auto tabular-nums">{show(groupTotal(group))}</span>
              </button>
            </h2>
            {group.items.map((item) => row(item, group.id))}
            {addRow('Add expense', () =>
              setEditing({ groupId: group.id, id: items.add(group.id), text: '0' })
            )}
          </section>
        ))}

        <div className="bg-white rounded-lg shadow-md">{addRow('Add a group', groups.add)}</div>

        {sums.income > 0 && (
          <section className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-base font-bold text-gray-800">Where it goes</h2>
            <SankeyChart
              incomeSources={incomeSources}
              expenseGroups={expenseGroups}
              currency={currency}
              mode="amount"
              totalIncome={sums.income}
            />
          </section>
        )}

        <section className="bg-white rounded-lg shadow-md p-4 space-y-2.5">
          <p className="text-base text-gray-600">Currency</p>
          <SegmentedControl
            label="Currency"
            options={props.currencies.map((c) => ({ value: c, label: c }))}
            value={currency}
            onChange={props.onCurrency}
          />
          <button
            type="button"
            onClick={props.onCopyLink}
            className="w-full min-h-12 flex items-center justify-center gap-2 text-base font-semibold text-blue-700"
          >
            {props.copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
            {props.copied ? 'Copied' : 'Copy a link with these numbers'}
          </button>
        </section>
      </div>

      {editing && entry && (
        <Sheet label="Edit entry" dim={false} onClose={() => setEditing(null)}>
          <NameRow label="Name" value={entry.label} onChange={rename} onRemove={remove} />
          <output className="px-1 text-right text-3xl font-bold text-gray-900 tabular-nums">
            {formatField(field, editing.text)}
          </output>
          <NumberPad
            key={editing.id}
            field={field}
            value={editing.text}
            onChange={change}
            onDone={() => setEditing(null)}
          />
        </Sheet>
      )}

      {editingGroup && (
        <Sheet label="Edit group" onClose={() => setEditingGroupId(null)}>
          <NameRow
            label="Group name"
            value={editingGroup.label}
            onChange={(label) => groups.rename(editingGroup.id, label)}
            onRemove={() => {
              groups.remove(editingGroup.id)
              setEditingGroupId(null)
            }}
          />
          <p className="text-sm text-gray-600">Remove also deletes the expenses in this group.</p>
          <button
            type="button"
            data-initial-focus
            onClick={() => setEditingGroupId(null)}
            className="h-12 rounded-lg bg-blue-600 text-white font-semibold"
          >
            Done
          </button>
        </Sheet>
      )}
    </>
  )
}
