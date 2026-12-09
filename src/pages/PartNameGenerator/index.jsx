import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { RotateCcw, Save, Wand2, X } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState, ErrorState, PageLoader } from '@/components/common/States'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useMasterData } from '@/context/MasterDataContext'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { useParts } from '@/context/PartsContext'
import { usePermissions } from '@/hooks/usePermissions'
import { usePartGenerator } from '@/hooks/usePartGenerator'
import { createPart, getPart, updatePart, ValidationError } from '@/services/partService'
import { getErrorMessage } from '@/services/api'
import { PART_STATUS } from '@/config/constants'
import { MaterialTypeStep } from './MaterialTypeStep'
import { PropertySelector } from './PropertySelector'
import { ClassificationStep, CodeStep } from './CodeAndClassification'
import { GeneratedSummary } from './GeneratedSummary'
import { ReviewDialog } from './ReviewDialog'

export default function PartNameGenerator() {
  const { id: editId } = useParams()
  const [searchParams] = useSearchParams()
  const editMode = !!editId
  const navigate = useNavigate()
  const master = useMasterData()
  const { currentUser } = useAuth()
  const { settings } = useSettings()
  const { refresh } = useParts()
  const permissions = usePermissions()
  const gen = usePartGenerator()

  const [existing, setExisting] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null) // { title, description, action }

  // Deep link: /generator?type=<materialTypeId> loads that material type directly.
  useEffect(() => {
    const typeId = searchParams.get('type')
    if (editMode || master.loading || !typeId || gen.materialType) return
    const mt = master.materialTypeById[typeId]
    if (mt) gen.loadMaterialType(mt)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [master.loading])

  // Load part when editing.
  useEffect(() => {
    if (!editMode || master.loading) return
    let cancelled = false
    setLoadError(null)
    getPart(editId)
      .then((part) => {
        if (cancelled) return
        const mt = master.materialTypeById[String(part.materialTypeId)]
        setExisting(part)
        gen.loadPart(part, mt)
      })
      .catch((e) => !cancelled && setLoadError(getErrorMessage(e)))
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, master.loading])

  if (master.loading) return <PageLoader />
  if (editMode && loadError) return <ErrorState message={loadError} onRetry={() => navigate(0)} />
  if (editMode && !existing) return <PageLoader label="Loading part…" />
  if (editMode && existing && !permissions.canEdit(existing)) {
    return (
      <Card>
        <EmptyState
          title="This part cannot be modified"
          description={existing.status === PART_STATUS.APPROVED ? 'Approved parts are locked. An administrator can allow edits in Settings.' : 'Only the creator or an administrator can edit this part.'}
          action={<Button variant="outline" onClick={() => navigate('/parts')}>Back to Part Master List</Button>}
        />
      </Card>
    )
  }

  const startReview = () => {
    gen.setShowErrors(true)
    if (!gen.isValid) {
      toast.error('Please complete all mandatory fields.', { description: Object.values(gen.errors).slice(0, 3).join(' ') })
      return
    }
    setReviewOpen(true)
  }

  const save = async () => {
    setSaving(true)
    const form = {
      materialType: gen.materialType,
      partCode: gen.partCode,
      properties: gen.generated.properties,
      description: gen.generated.description,
      ...gen.classification,
    }
    try {
      if (editMode) {
        const updated = await updatePart({ existing, form, user: currentUser, settings, permissions })
        toast.success(`${updated.partCode} updated${existing.status === PART_STATUS.REJECTED ? ' and resubmitted for approval' : ''}.`)
        await refresh()
        navigate('/parts')
      } else {
        const part = await createPart({ form, user: currentUser, settings })
        toast.success(`Part ${part.partCode} saved`, { description: `${part.description} — sent for approval.` })
        setReviewOpen(false)
        gen.resetForm()
        refresh()
      }
    } catch (e) {
      if (e instanceof ValidationError && e.details.codeTaken) {
        gen.setPartCode(e.details.nextCode)
        gen.refreshNextCode(gen.materialType)
        toast.warning(e.message, { description: `The next available code ${e.details.nextCode} has been assigned. Please review and save again.` })
      } else {
        toast.error(getErrorMessage(e))
      }
      setReviewOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const askReset = () => {
    if (!gen.isDirty) return gen.resetForm()
    setConfirm({ title: 'Reset form?', description: 'All selected properties and classification values will be cleared.', action: gen.resetForm, label: 'Reset' })
  }
  const askCancel = () => {
    const action = () => (editMode ? navigate('/parts') : gen.clearAll())
    if (!gen.isDirty) return action()
    setConfirm({ title: 'Discard changes?', description: 'Unsaved changes will be lost.', action, label: 'Discard', variant: 'destructive' })
  }
  const switchMaterialType = (mt) => {
    if (!gen.isDirty) return gen.loadMaterialType(mt)
    setConfirm({
      title: `Load ${mt.name}?`,
      description: 'Changing the material type clears the current selections.',
      action: () => gen.loadMaterialType(mt),
      label: 'Load',
    })
  }

  const propsComplete = gen.materialType && gen.generated.missing.length === 0
  const classComplete = !!(gen.partCode && gen.generated.description && gen.classification.uomId && gen.classification.materialGroupId && gen.classification.materialSubGroupId)

  return (
    <div>
      <PageHeader
        icon={Wand2}
        title={editMode ? `Edit Part ${existing?.partCode}` : 'Part Name Generator'}
        description={editMode ? 'Update properties and classification. The part code stays the same.' : 'Generate standardized part names and unique part codes.'}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <MaterialTypeStep materialTypes={master.materialTypes} loaded={gen.materialType} onGo={switchMaterialType} locked={editMode} />

          {!gen.materialType ? (
            <Card>
              <EmptyState icon={Wand2} title="Select a material type and click Go" description="The property form for the selected material type will load here." />
            </Card>
          ) : (
            <>
              {gen.configs.length === 0 ? (
                <Card>
                  <EmptyState title="No properties configured" description="Configure properties for this material type in Settings → Property Configuration." />
                </Card>
              ) : (
                <PropertySelector
                  configs={gen.configs}
                  values={master.propertyValues}
                  selections={gen.selections}
                  onChange={gen.setSelection}
                  errors={gen.errors}
                  showErrors={gen.showErrors}
                  complete={propsComplete}
                  showUnused={settings.showUnusedLevels !== false}
                />
              )}
              <CodeStep
                partCode={gen.partCode}
                nextCode={gen.nextCode}
                codeLoading={gen.codeLoading}
                codeError={gen.codeError}
                editMode={editMode}
                error={gen.showErrors ? gen.errors.partCode : null}
                onRefresh={() => gen.refreshNextCode(gen.materialType)}
                onGenerate={async () => {
                  const r = await gen.generateCode()
                  if (r.ok) toast.success(`Part code ${r.code} generated.`)
                  else toast.error(r.reason)
                }}
              />
              <ClassificationStep
                partCode={gen.partCode}
                classification={gen.classification}
                onChange={gen.setClassificationField}
                description={gen.generated.description}
                uoms={master.uoms}
                groups={master.materialGroups}
                subGroups={master.materialSubGroups}
                errors={gen.errors}
                showErrors={gen.showErrors}
                complete={classComplete}
              />

              <Card className="flex flex-wrap items-center justify-end gap-2 px-5 py-3">
                <span className="mr-auto text-xs text-muted-foreground">Step 5 · Save sends the part for approval.</span>
                <Button variant="outline" onClick={askCancel}><X /> Cancel</Button>
                <Button variant="outline" onClick={askReset}><RotateCcw /> Reset</Button>
                <Button onClick={startReview}><Save /> Save</Button>
              </Card>
            </>
          )}
        </div>

        <div>
          <GeneratedSummary
            materialType={gen.materialType}
            generated={gen.generated}
            partCode={gen.partCode}
            configs={gen.configs}
            selections={gen.selections}
          />
        </div>
      </div>

      <ReviewDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        materialType={gen.materialType}
        partCode={gen.partCode}
        generated={gen.generated}
        classification={gen.classification}
        onConfirm={save}
        saving={saving}
        editMode={editMode}
        resubmit={existing?.status === PART_STATUS.REJECTED}
      />
      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.label}
        variant={confirm?.variant}
        onConfirm={() => confirm?.action()}
      />
    </div>
  )
}
