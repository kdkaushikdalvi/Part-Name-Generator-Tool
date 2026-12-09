import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, FilePlus2, History, Pencil, XCircle, Trash2 } from 'lucide-react'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { StatusBadge } from './StatusBadge'
import { Spinner } from './States'
import { useMasterData } from '@/context/MasterDataContext'
import { getPartHistory } from '@/services/approvalService'
import { getErrorMessage } from '@/services/api'
import { HISTORY_ACTION_LABELS, PROPERTY_KEYS } from '@/config/constants'
import { formatDateTime } from '@/utils/date'
import { usePermissions } from '@/hooks/usePermissions'

const ICONS = { CREATED: FilePlus2, EDITED: Pencil, RESUBMITTED: Clock, APPROVED: CheckCircle2, REJECTED: XCircle, BOC_CREATED: FilePlus2, DELETED: Trash2 }
const TONES = { APPROVED: 'text-emerald-600 bg-emerald-50', REJECTED: 'text-red-600 bg-red-50', CREATED: 'text-blue-700 bg-blue-50' }

function Field({ label, children, mono }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11.5px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`mt-0.5 break-words text-sm text-slate-900 ${mono ? 'font-mono' : ''}`}>{children || '—'}</dd>
    </div>
  )
}

export function PartDetailsDialog({ part, open, onOpenChange, onApprove, onReject, onDelete }) {
  const { uomById, groupLabel, subGroupLabel } = useMasterData()
  const perms = usePermissions()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open || !part) return
    let cancelled = false
    setLoading(true)
    setError(null)
    getPartHistory(part.id)
      .then((h) => !cancelled && setHistory(h))
      .catch((e) => !cancelled && setError(getErrorMessage(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [open, part])

  if (!part) return null
  const uom = uomById[String(part.uomId)]
  const props = PROPERTY_KEYS.map((k) => [k, part.properties?.[k]]).filter(([, v]) => v)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono">{part.partCode}</span>
            <StatusBadge status={part.status} />
            {part.bocNumber && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-normal text-slate-600">{part.bocNumber}</span>}
          </DialogTitle>
          <p className="text-sm font-medium text-slate-700">{part.description}</p>
        </DialogHeader>
        <DialogBody className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <section>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Classification</h4>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-md border p-3 sm:grid-cols-3">
                <Field label="Material Type">{part.materialTypeCode} – {part.materialTypeName}</Field>
                <Field label="UOM">{uom ? `${uom.code} – ${uom.name}` : '—'}</Field>
                <Field label="Material Group">{groupLabel(part.materialGroupId)}</Field>
                <Field label="Material Sub Group">{subGroupLabel(part.materialSubGroupId)}</Field>
                <Field label="Created">{formatDateTime(part.createdAt)}</Field>
                <Field label="Created By">{part.createdByName}</Field>
                {part.approvedAt && <Field label={part.status === 'REJECTED' ? 'Rejected' : 'Approved'}>{formatDateTime(part.approvedAt)}</Field>}
                {part.approvedByName && <Field label={part.status === 'REJECTED' ? 'Rejected By' : 'Approved By'}>{part.approvedByName}</Field>}
                {part.approvalRemarks && <Field label="Remarks">{part.approvalRemarks}</Field>}
              </dl>
            </section>
            <section>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Properties</h4>
              <div className="overflow-hidden rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-1.5 text-left font-semibold">Level</th>
                      <th className="px-3 py-1.5 text-left font-semibold">Property</th>
                      <th className="px-3 py-1.5 text-left font-semibold">Value</th>
                      <th className="px-3 py-1.5 text-left font-semibold">Code</th>
                    </tr>
                  </thead>
                  <tbody>
                    {props.map(([k, v]) => (
                      <tr key={k} className="border-t">
                        <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{k}</td>
                        <td className="px-3 py-1.5">{v.name}</td>
                        <td className="px-3 py-1.5 font-medium">{v.value}</td>
                        <td className="px-3 py-1.5 font-mono text-xs">{v.abbreviation || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <section>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <History className="size-3.5" /> Approval History
            </h4>
            {loading ? (
              <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground"><Spinner /> Loading…</div>
            ) : error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : (
              <ol className="relative space-y-4 border-l border-slate-200 pl-5">
                {history.map((h) => {
                  const Icon = ICONS[h.action] || History
                  return (
                    <li key={h.id} className="relative">
                      <span className={`absolute -left-[31px] flex size-5 items-center justify-center rounded-full ring-4 ring-white ${TONES[h.action] || 'bg-slate-100 text-slate-500'}`}>
                        <Icon className="size-3" />
                      </span>
                      <div className="text-[13px] font-medium text-slate-800">{HISTORY_ACTION_LABELS[h.action] || h.action}</div>
                      <div className="text-xs text-muted-foreground">{h.userName} · {formatDateTime(h.timestamp)}</div>
                      {h.remarks && <div className="mt-1 rounded bg-slate-50 px-2 py-1 text-xs text-slate-700">{h.remarks}</div>}
                    </li>
                  )
                })}
                {!history.length && <li className="text-sm text-muted-foreground">No history recorded.</li>}
              </ol>
            )}
          </section>
        </DialogBody>
        <DialogFooter className="justify-between">
          <div className="flex gap-2">
            {onDelete && perms.canDelete(part) && (
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => onDelete(part)}>
                <Trash2 /> Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {perms.canEdit(part) && (
              <Button variant="outline" asChild>
                <Link to={`/parts/${part.id}/edit`}><Pencil /> {part.status === 'REJECTED' ? 'Edit & Resubmit' : 'Edit'}</Link>
              </Button>
            )}
            {onReject && perms.canApprove(part) && (
              <Button variant="outline" className="text-red-700" onClick={() => onReject(part)}><XCircle /> Reject</Button>
            )}
            {onApprove && perms.canApprove(part) && (
              <Button variant="success" onClick={() => onApprove(part)}><CheckCircle2 /> Approve</Button>
            )}
            <Button variant="secondary" onClick={() => onOpenChange(false)}>Close</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
