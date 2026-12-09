import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/common/States'
import { useMasterData } from '@/context/MasterDataContext'
import { PROPERTY_KEYS } from '@/config/constants'

export function ReviewDialog({ open, onOpenChange, materialType, partCode, generated, classification, onConfirm, saving, editMode, resubmit }) {
  const { uomById, groupById, subGroupById } = useMasterData()
  const uom = uomById[classification.uomId]
  const group = groupById[classification.materialGroupId]
  const sub = subGroupById[classification.materialSubGroupId]
  const props = PROPERTY_KEYS.map((k) => [k, generated.properties[k]]).filter(([, v]) => v)

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Review Part Before Saving</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="rounded-md border bg-slate-50 p-3">
            <div className="font-mono text-base font-semibold text-blue-800">{partCode}</div>
            <div className="mt-1 font-mono text-sm font-medium text-slate-900">{generated.description}</div>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Item label="Material Type">{materialType?.code} – {materialType?.name}</Item>
            <Item label="UOM">{uom ? `${uom.code} – ${uom.name}` : '—'}</Item>
            <Item label="Material Group">{group ? `${group.code} – ${group.name}` : '—'}</Item>
            <Item label="Material Sub Group">{sub ? `${sub.code} – ${sub.name}` : '—'}</Item>
          </dl>
          <div className="overflow-hidden rounded-md border text-sm">
            {props.map(([k, v]) => (
              <div key={k} className="flex border-b px-3 py-1.5 last:border-0">
                <span className="w-12 font-mono text-xs text-muted-foreground">{k}</span>
                <span className="w-44 text-muted-foreground">{v.name}</span>
                <span className="font-medium">{v.value}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {editMode
              ? resubmit
                ? 'The part will be resubmitted and return to Pending Approval.'
                : 'Changes will be saved and recorded in the approval history.'
              : 'The part will be saved with status Pending Approval.'}
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Back to edit</Button>
          <Button onClick={onConfirm} disabled={saving}>{saving && <Spinner />} Confirm &amp; Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Item({ label, children }) {
  return (
    <div>
      <dt className="text-[11.5px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  )
}
