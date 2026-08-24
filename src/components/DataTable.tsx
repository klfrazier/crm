import type { ReactNode } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type CellContext,
  type ColumnDef,
} from '@tanstack/react-table'
import clsx from 'clsx'
import { EmptyState } from './ui'
import { IconPencil, IconTrash } from './Icons'

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  className?: string
  headerClassName?: string
}

interface ColumnMeta {
  className?: string
  headerClassName?: string
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  empty,
}: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => number | string
  onRowClick?: (row: T) => void
  empty?: { title: string; hint?: string; icon?: ReactNode }
}) {
  const table = useReactTable({
    data: rows,
    columns: columns.map((c, i) => ({
      id: `col-${i}`,
      header: c.header,
      cell: (ctx: CellContext<T, unknown>) => c.cell(ctx.row.original),
      meta: { className: c.className, headerClassName: c.headerClassName } as ColumnMeta,
    })) as ColumnDef<T, unknown>[],
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(rowKey(row)),
  })

  if (rows.length === 0 && empty) {
    return (
      <div className="card overflow-hidden">
        <EmptyState title={empty.title} hint={empty.hint} icon={empty.icon} />
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-ink-200 bg-ink-50">
                {hg.headers.map((header) => {
                  const meta = header.column.columnDef.meta as ColumnMeta | undefined
                  return (
                    <th
                      key={header.id}
                      className={clsx(
                        'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-500',
                        meta?.headerClassName,
                      )}
                    >
                      {header.isPlaceholder ? null : String(header.column.columnDef.header)}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                className={clsx(
                  'group border-b border-ink-100 last:border-b-0',
                  onRowClick && 'cursor-pointer transition-colors hover:bg-brand-blueSoft/40',
                )}
              >
                {row.getVisibleCells().map((cell) => {
                  const meta = cell.column.columnDef.meta as ColumnMeta | undefined
                  return (
                    <td key={cell.id} className={clsx('px-4 py-3 align-middle', meta?.className)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function RowActions({
  onEdit,
  onDelete,
  editLabel = 'Edit',
  deleteLabel = 'Delete',
}: {
  onEdit: () => void
  onDelete: () => void
  editLabel?: string
  deleteLabel?: string
}) {
  return (
    <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
      <button
        type="button"
        className="icon-btn"
        aria-label={editLabel}
        title={editLabel}
        onClick={(e) => {
          e.stopPropagation()
          onEdit()
        }}
      >
        <IconPencil width={16} height={16} />
      </button>
      <button
        type="button"
        className="icon-btn hover:!bg-red-50 hover:!text-red-600"
        aria-label={deleteLabel}
        title={deleteLabel}
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
      >
        <IconTrash width={16} height={16} />
      </button>
    </div>
  )
}
