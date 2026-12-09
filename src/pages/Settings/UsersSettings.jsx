import { useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/components/tables/DataTable'
import { EntityFormDialog } from '@/components/forms/EntityFormDialog'
import { useAuth } from '@/context/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import { usersApi } from '@/services/api'
import { ROLE_LABELS } from '@/config/constants'

const FIELDS = [
  { name: 'name', label: 'Full Name', required: true, maxLength: 60 },
  { name: 'username', label: 'Username', required: true, maxLength: 30 },
  { name: 'role', label: 'Role', type: 'select', required: true, options: Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label })) },
  { name: 'department', label: 'Department', maxLength: 40 },
  { name: 'email', label: 'Email', full: true, maxLength: 80, validate: (v) => (v && !/^\S+@\S+\.\S+$/.test(v) ? 'Enter a valid email.' : null) },
  { name: 'active', label: 'Active', type: 'switch', full: true },
]

export function UsersSettings() {
  const { users, reloadUsers, currentUser } = useAuth()
  const perms = usePermissions()
  const [editing, setEditing] = useState(null)
  const ro = !perms.isAdmin

  const columns = [
    { key: 'name', header: 'Name', className: 'font-medium', cell: (u) => <>{u.name}{String(u.id) === String(currentUser?.id) && <Badge variant="secondary" className="ml-2">You</Badge>}</> },
    { key: 'username', header: 'Username', className: 'font-mono text-xs' },
    { key: 'role', header: 'Role', cell: (u) => ROLE_LABELS[u.role] || u.role },
    { key: 'department', header: 'Department' },
    { key: 'email', header: 'Email', className: 'text-muted-foreground' },
    { key: 'active', header: 'Status', cell: (u) => <ActiveBadge active={u.active} /> },
    { key: 'actions', header: '', className: 'text-right', cell: (u) => <Button variant="ghost" size="icon" disabled={ro} onClick={() => setEditing(u)} title="Edit"><Pencil /></Button> },
  ]

  return (
    <>
      <Card>
        <div className="flex items-center justify-between border-b p-4">
          <div>
            <div className="text-sm font-semibold">Users &amp; Roles</div>
            <div className="text-xs text-muted-foreground">Approvers and Administrators can approve parts. Only Administrators manage master data and settings.</div>
          </div>
          {!ro && <Button onClick={() => setEditing({ role: 'USER', active: true })}><Plus /> Add User</Button>}
        </div>
        <DataTable columns={columns} rows={users} />
      </Card>
      <EntityFormDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing?.id ? 'Edit User' : 'Add User'}
        fields={FIELDS}
        initialValues={editing}
        onSubmit={async (f) => {
          if (editing.id && String(editing.id) === String(currentUser?.id) && (f.role !== 'ADMIN' || f.active === false)) {
            throw new Error('You cannot remove your own administrator access.')
          }
          if (editing.id) await usersApi.update(editing.id, { ...editing, ...f })
          else await usersApi.create(f)
          toast.success('User saved.')
          await reloadUsers()
        }}
      />
    </>
  )
}
