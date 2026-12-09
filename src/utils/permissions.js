import { PART_STATUS, ROLES } from '@/config/constants'

/**
 * Central authorization rules. Configurable parts come from settings:
 *  - allowSelfApproval, allowEditApproved, deletableStatuses
 */
export function getPermissions(user, settings = {}) {
  const role = user?.role
  const isAdmin = role === ROLES.ADMIN
  const isApprover = role === ROLES.APPROVER || isAdmin
  const isOwner = (part) => part && user && String(part.createdBy) === String(user.id)

  return {
    isAdmin,
    isApprover,
    canCreatePart: !!user,
    canManageMasterData: isAdmin,
    canManageSettings: isAdmin,
    canCreateBoc: isApprover,

    canApprove(part) {
      if (!isApprover || !part || part.status !== PART_STATUS.PENDING) return false
      if (settings.allowSelfApproval === false && isOwner(part)) return false
      return true
    },
    canEdit(part) {
      if (!part || !user) return false
      if (part.status === PART_STATUS.APPROVED) return isAdmin && !!settings.allowEditApproved
      return isAdmin || isOwner(part)
    },
    canDelete(part) {
      if (!part || !user) return false
      const allowed = settings.deletableStatuses || [PART_STATUS.PENDING, PART_STATUS.REJECTED]
      if (!allowed.includes(part.status)) return false
      return isAdmin || isOwner(part)
    },
  }
}
