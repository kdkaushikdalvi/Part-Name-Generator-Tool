import { CheckCircle2, Clock, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { PART_STATUS_LABELS } from '@/config/constants'

const MAP = {
  PENDING: { variant: 'warning', icon: Clock },
  APPROVED: { variant: 'success', icon: CheckCircle2 },
  REJECTED: { variant: 'destructive', icon: XCircle },
}

export function StatusBadge({ status }) {
  const cfg = MAP[status] || { variant: 'secondary' }
  const Icon = cfg.icon
  return (
    <Badge variant={cfg.variant}>
      {Icon && <Icon />}
      {PART_STATUS_LABELS[status] || status}
    </Badge>
  )
}

export function ActiveBadge({ active }) {
  return active === false ? <Badge variant="secondary">Inactive</Badge> : <Badge variant="success">Active</Badge>
}
