import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Settings as SettingsIcon, SlidersHorizontal, Layers, ListTree, Users } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Tabs } from '@/components/ui/tabs'
import { GeneralSettings } from './GeneralSettings'
import { MaterialTypesSettings } from './MaterialTypesSettings'
import { PropertyConfigSettings } from './PropertyConfigSettings'
import { UsersSettings } from './UsersSettings'

const TABS = [
  { value: 'general', label: 'General', icon: SlidersHorizontal },
  { value: 'material-types', label: 'Material Types', icon: Layers },
  { value: 'properties', label: 'Property Configuration', icon: ListTree },
  { value: 'users', label: 'Users', icon: Users },
]

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState(() => (TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'general'))
  const change = (v) => {
    setTab(v)
    setParams({ tab: v }, { replace: true })
  }
  return (
    <div>
      <PageHeader icon={SettingsIcon} title="Settings" description="Business rules, material types, property configuration and users." />
      <Tabs tabs={TABS} value={tab} onValueChange={change} className="mb-4" />
      {tab === 'general' && <GeneralSettings />}
      {tab === 'material-types' && <MaterialTypesSettings />}
      {tab === 'properties' && <PropertyConfigSettings />}
      {tab === 'users' && <UsersSettings />}
    </div>
  )
}
