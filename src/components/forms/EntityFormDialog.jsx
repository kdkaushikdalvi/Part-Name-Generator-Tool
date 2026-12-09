import { useEffect, useState } from 'react'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { FormField } from '@/components/common/FormField'
import { Spinner } from '@/components/common/States'
import { getErrorMessage } from '@/services/api'
import { cn } from '@/utils/cn'

/**
 * Generic create/edit dialog driven by a field list:
 *  { name, label, type: 'text'|'number'|'textarea'|'select'|'switch', required, options, uppercase,
 *    maxLength, placeholder, hint, full (spans 2 columns), disabled(values), validate(value, values) }
 */
export function EntityFormDialog({ open, onOpenChange, title, fields, initialValues, onSubmit, submitLabel = 'Save', size = 'md' }) {
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setValues(initialValues || {})
      setErrors({})
      setFormError(null)
    }
  }, [open, initialValues])

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    for (const f of fields) {
      const v = values[f.name]
      if (f.required && (v === undefined || v === null || String(v).trim() === '')) errs[f.name] = `${f.label} is required.`
      else if (f.validate) {
        const msg = f.validate(v, values)
        if (msg) errs[f.name] = msg
      }
    }
    setErrors(errs)
    if (Object.keys(errs).length) return
    const clean = { ...values }
    for (const f of fields) {
      if (typeof clean[f.name] === 'string') clean[f.name] = clean[f.name].trim()
      if (f.type === 'number' && clean[f.name] !== '' && clean[f.name] !== undefined) clean[f.name] = Number(clean[f.name])
    }
    setBusy(true)
    setFormError(null)
    try {
      await onSubmit(clean)
      onOpenChange(false)
    } catch (err) {
      const msg = getErrorMessage(err)
      const field = err.response?.data?.field
      if (field && fields.some((f) => f.name === field)) setErrors((x) => ({ ...x, [field]: msg }))
      else setFormError(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent size={size}>
        <form onSubmit={submit} className="flex min-h-0 flex-col">
          <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
          <DialogBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {formError && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{formError}</div>}
            {fields.map((f) => {
              const id = `fld-${f.name}`
              const v = values[f.name]
              const disabled = typeof f.disabled === 'function' ? f.disabled(values) : f.disabled
              const opts = typeof f.options === 'function' ? f.options(values) : f.options
              if (f.type === 'switch') {
                return (
                  <div key={f.name} className={cn('flex items-center justify-between gap-3 rounded-md border px-3 py-2', f.full && 'sm:col-span-2')}>
                    <div>
                      <div className="text-[13px] font-medium">{f.label}</div>
                      {f.hint && <div className="text-xs text-muted-foreground">{f.hint}</div>}
                    </div>
                    <Switch id={id} checked={v !== false} disabled={disabled} onCheckedChange={(c) => set(f.name, c)} />
                  </div>
                )
              }
              return (
                <FormField key={f.name} label={f.label} required={f.required} htmlFor={id} error={errors[f.name]} hint={f.hint} className={f.full ? 'sm:col-span-2' : ''}>
                  {f.type === 'textarea' ? (
                    <Textarea id={id} value={v ?? ''} maxLength={f.maxLength} placeholder={f.placeholder} disabled={disabled} invalid={!!errors[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                  ) : f.type === 'select' ? (
                    <Select id={id} value={v == null ? '' : String(v)} placeholder={f.placeholder ?? 'Select…'} options={opts || []} disabled={disabled} invalid={!!errors[f.name]}
                      onChange={(e) => set(f.name, f.numeric && e.target.value !== '' ? Number(e.target.value) : e.target.value)} />
                  ) : (
                    <Input
                      id={id}
                      type={f.type === 'number' ? 'number' : 'text'}
                      value={v ?? ''}
                      maxLength={f.maxLength}
                      placeholder={f.placeholder}
                      disabled={disabled}
                      invalid={!!errors[f.name]}
                      className={f.uppercase ? 'font-mono uppercase' : ''}
                      onChange={(e) => set(f.name, f.uppercase ? e.target.value.toUpperCase() : e.target.value)}
                    />
                  )}
                </FormField>
              )
            })}
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy && <Spinner />} {submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
