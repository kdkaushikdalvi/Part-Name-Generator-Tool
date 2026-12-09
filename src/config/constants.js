/** Shared application constants. Keep this file free of imports (used by seed scripts). */

export const PROPERTY_KEYS = ['TYPE', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L11']

export const PROPERTY_KEY_LABELS = {
  TYPE: 'Type',
  ...Object.fromEntries(PROPERTY_KEYS.slice(1).map((k) => [k, `${k} Property`])),
}

export const PART_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
}

export const PART_STATUS_LABELS = {
  PENDING: 'Pending Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

export const HISTORY_ACTIONS = {
  CREATED: 'CREATED',
  EDITED: 'EDITED',
  RESUBMITTED: 'RESUBMITTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  BOC_CREATED: 'BOC_CREATED',
  DELETED: 'DELETED',
}

export const HISTORY_ACTION_LABELS = {
  CREATED: 'Created',
  EDITED: 'Edited',
  RESUBMITTED: 'Resubmitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  BOC_CREATED: 'BOC Created',
  DELETED: 'Deleted',
}

export const ROLES = {
  ADMIN: 'ADMIN',
  APPROVER: 'APPROVER',
  USER: 'USER',
}

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  APPROVER: 'Approver',
  USER: 'Part Creator',
}

export const NAME_CASE_OPTIONS = [
  { value: 'upper', label: 'UPPER CASE' },
  { value: 'title', label: 'Title Case' },
  { value: 'none', label: 'As configured' },
]
