import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Pagination({ page, pageCount, total, pageSize, onPageChange, onPageSizeChange, offset }) {
  if (total === 0) return null
  const from = offset + 1
  const to = Math.min(offset + pageSize, total)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 text-[13px] text-muted-foreground">
      <div className="flex items-center gap-2">
        <span>Rows per page</span>
        <select
          className="h-7 cursor-pointer rounded-md border border-input bg-white px-1.5 text-[13px] text-foreground"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <span className="ml-2">{from}–{to} of {total}</span>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" className="size-7" disabled={page <= 1} onClick={() => onPageChange(1)} aria-label="First page"><ChevronsLeft /></Button>
        <Button variant="outline" size="icon" className="size-7" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page"><ChevronLeft /></Button>
        <span className="px-2 text-foreground">Page {page} of {pageCount}</span>
        <Button variant="outline" size="icon" className="size-7" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} aria-label="Next page"><ChevronRight /></Button>
        <Button variant="outline" size="icon" className="size-7" disabled={page >= pageCount} onClick={() => onPageChange(pageCount)} aria-label="Last page"><ChevronsRight /></Button>
      </div>
    </div>
  )
}
