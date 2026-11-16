import { CATEGORY_IDS, SPEED_OPTIONS } from '@/lib/simulation'
import type { CategoryId, SpeedMultiplier } from '@/lib/types'

export interface Permissions {
  categories: CategoryId[]
  speeds: SpeedMultiplier[]
}

export type LockedItem =
  | { kind: 'network'; id: CategoryId }
  | { kind: 'power'; id: SpeedMultiplier }

export const ALL_PERMISSIONS: Permissions = { categories: CATEGORY_IDS, speeds: SPEED_OPTIONS }

export function permissionsFromAccess(access: { networks: string[]; powers: number[] }): Permissions {
  return {
    categories: CATEGORY_IDS.filter((id) => access.networks.includes(id)),
    speeds: SPEED_OPTIONS.filter((speed) => speed === 1 || access.powers.includes(speed)),
  }
}

export function isBasicX1Profile(permissions: Permissions): boolean {
  return permissions.categories.length === 1 && permissions.speeds.length === 1 && permissions.speeds[0] === 1
}

export function samePermissions(a: Permissions, b: Permissions) {
  return a.categories.join() === b.categories.join() && a.speeds.join() === b.speeds.join()
}
