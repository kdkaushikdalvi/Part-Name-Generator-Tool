import { useEffect, useMemo, useState } from 'react'

export function usePagination(items, pageSize = 10, resetKey) {
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(pageSize)
  const total = items.length
  const pageCount = Math.max(1, Math.ceil(total / size))

  useEffect(() => setPage(1), [resetKey, size])
  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  const pageItems = useMemo(() => items.slice((page - 1) * size, page * size), [items, page, size])
  return { page, setPage, pageSize: size, setPageSize: setSize, pageCount, total, pageItems, offset: (page - 1) * size }
}
