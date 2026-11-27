import type {
  Asset,
  AssetStatus,
  AssetType,
  ChangeRequest,
  ChangeStatus,
  Incident,
  IncidentPriority,
  IncidentStatus,
  License,
  LicenseStatus,
} from './types'
import { ACTIVE_INCIDENT_STATUSES, ASSET_TYPES, CHANGE_STAGES, DEPARTMENTS } from './catalog'

// ---- Assets: search / filter / paginate ---------------------------------

export interface AssetFilters {
  query?: string
  type?: AssetType | ''
  status?: AssetStatus | ''
  department?: string
}

export function searchAssets(list: Asset[], query: string): Asset[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.tag.toLowerCase().includes(q) ||
      a.manufacturer.toLowerCase().includes(q) ||
      a.model.toLowerCase().includes(q) ||
      (a.owner?.toLowerCase().includes(q) ?? false)
  )
}

export function filterAssets(list: Asset[], f: AssetFilters): Asset[] {
  let out = list
  if (f.query) out = searchAssets(out, f.query)
  if (f.type) out = out.filter((a) => a.type === f.type)
  if (f.status) out = out.filter((a) => a.status === f.status)
  if (f.department) out = out.filter((a) => a.department === f.department)
  return out
}

export interface Page<T> {
  rows: T[]
  total: number
  page: number
  pageCount: number
}

/** Slice a list into a 1-based page. */
export function paginate<T>(list: T[], page: number, pageSize: number): Page<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: list.slice(start, start + pageSize), total, page: safePage, pageCount }
}

// ---- Incidents: filter ---------------------------------------------------

export interface IncidentFilters {
  query?: string
  status?: IncidentStatus | ''
  priority?: IncidentPriority | ''
  category?: string
}

export function filterIncidents(list: Incident[], f: IncidentFilters): Incident[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.ref.toLowerCase().includes(q) ||
        i.requester.toLowerCase().includes(q) ||
        (i.assignee?.toLowerCase().includes(q) ?? false)
    )
  }
  if (f.status) out = out.filter((i) => i.status === f.status)
  if (f.priority) out = out.filter((i) => i.priority === f.priority)
  if (f.category) out = out.filter((i) => i.category === f.category)
  return out
}

// ---- SLA computation -----------------------------------------------------

export type SlaState = 'on-time' | 'due-soon' | 'breached' | 'met'

export interface SlaInfo {
  state: SlaState
  /** hours until due (negative = overdue) */
  hoursLeft: number
  dueAt: string
}

/**
 * Compute SLA status for an incident against `now`.
 * - Resolved incidents are considered "met".
 * - Otherwise we track the resolution deadline.
 */
export function computeSla(incident: Incident, now = Date.now()): SlaInfo {
  const dueAt = incident.resolutionDue
  const hoursLeft = (new Date(dueAt).getTime() - now) / 3600_000
  if (incident.status === 'resolvido') return { state: 'met', hoursLeft, dueAt }
  if (hoursLeft < 0) return { state: 'breached', hoursLeft, dueAt }
  if (hoursLeft <= 2) return { state: 'due-soon', hoursLeft, dueAt }
  return { state: 'on-time', hoursLeft, dueAt }
}

// ---- Changes: board grouping ---------------------------------------------

export function changesByStage(list: ChangeRequest[]): Record<ChangeStatus, ChangeRequest[]> {
  const out = {} as Record<ChangeStatus, ChangeRequest[]>
  for (const stage of CHANGE_STAGES) out[stage] = []
  for (const c of list) out[c.status].push(c)
  return out
}

// ---- Licenses ------------------------------------------------------------

/** Derive a license status from its expiry date (a-vencer = within 30 days). */
export function licenseStatus(license: License, now = Date.now()): LicenseStatus {
  const days = (new Date(license.expiresAt).getTime() - now) / 86400_000
  if (days < 0) return 'vencida'
  if (days <= 30) return 'a-vencer'
  return 'ativa'
}

/** Days until expiry (negative = already expired). */
export function daysUntil(iso: string, now = Date.now()): number {
  return Math.round((new Date(iso).getTime() - now) / 86400_000)
}

/** Licenses expiring within `withinDays` (or already expired), soonest first. */
export function expiringLicenses(list: License[], withinDays = 60): License[] {
  return list
    .filter((l) => daysUntil(l.expiresAt) <= withinDays)
    .sort((a, b) => daysUntil(a.expiresAt) - daysUntil(b.expiresAt))
}

// ---- Dashboard metrics ---------------------------------------------------

export interface ItsmMetrics {
  /** open + in-progress incidents */
  openIncidents: number
  /** assets that are in use or in stock (not retired) */
  activeAssets: number
  /** % of incidents within SLA (not breached) */
  slaCompliance: number
  /** changes awaiting approval or implementation */
  pendingChanges: number
  /** licenses expiring within 30 days or expired */
  expiringLicenses: number
  /** breached active incidents */
  breached: number
  /** unassigned active incidents */
  unassigned: number
}

export function computeMetrics(
  assets: Asset[],
  incidents: Incident[],
  changes: ChangeRequest[],
  licenses: License[],
  now = Date.now()
): ItsmMetrics {
  const openIncidents = incidents.filter((i) => ACTIVE_INCIDENT_STATUSES.includes(i.status)).length
  const activeAssets = assets.filter((a) => a.status !== 'baixado').length

  const tracked = incidents.filter((i) => i.status !== 'resolvido')
  const ok = tracked.filter((i) => computeSla(i, now).state !== 'breached').length
  const slaCompliance = tracked.length === 0 ? 100 : Math.round((ok / tracked.length) * 100)

  const pendingChanges = changes.filter((c) => c.status === 'solicitada' || c.status === 'aprovada').length
  const expiring = expiringLicenses(licenses, 30).length
  const breached = incidents.filter(
    (i) => ACTIVE_INCIDENT_STATUSES.includes(i.status) && computeSla(i, now).state === 'breached'
  ).length
  const unassigned = incidents.filter(
    (i) => i.assignee == null && ACTIVE_INCIDENT_STATUSES.includes(i.status)
  ).length

  return {
    openIncidents,
    activeAssets,
    slaCompliance,
    pendingChanges,
    expiringLicenses: expiring,
    breached,
    unassigned,
  }
}

/** Asset count per type (for the donut chart). */
export function assetsByType(assets: Asset[]): { type: AssetType; count: number }[] {
  return ASSET_TYPES.map((type) => ({
    type,
    count: assets.filter((a) => a.type === type).length,
  }))
}

/** Asset count per department + type matrix (for the inventory view). */
export function inventoryByDepartment(
  assets: Asset[]
): { department: string; nameKey: string; total: number; byType: Record<AssetType, number> }[] {
  return DEPARTMENTS.map((d) => {
    const inDept = assets.filter((a) => a.department === d.id)
    const byType = {} as Record<AssetType, number>
    for (const type of ASSET_TYPES) byType[type] = inDept.filter((a) => a.type === type).length
    return { department: d.id, nameKey: d.nameKey, total: inDept.length, byType }
  })
}

/** Total acquisition value of the active fleet, grouped by type. */
export function valueByType(assets: Asset[]): { type: AssetType; value: number }[] {
  return ASSET_TYPES.map((type) => ({
    type,
    value: assets.filter((a) => a.type === type).reduce((s, a) => s + a.cost, 0),
  }))
}
