// Domain model for the ITSM / IT Asset Management template. Human-readable
// labels render via i18n keys (types, statuses, priorities, departments);
// raw values (names, tags, titles) live in the mock data and stores directly.

// ---- Assets / CMDB ------------------------------------------------------

export type AssetType = 'notebook' | 'desktop' | 'servidor' | 'rede' | 'mobile' | 'software'
export type AssetStatus = 'em-uso' | 'estoque' | 'manutencao' | 'baixado'

/** A configuration item (CI) in the CMDB. */
export interface Asset {
  id: number
  /** asset/patrimony tag, e.g. "NB-0042" */
  tag: string
  name: string
  type: AssetType
  status: AssetStatus
  /** responsible person (owner) name, or null when in stock */
  owner: string | null
  /** department id (see DEPARTMENTS) */
  department: string
  manufacturer: string
  model: string
  /** acquisition date (ISO yyyy-mm-dd) */
  acquiredAt: string
  /** warranty expiry date (ISO yyyy-mm-dd) */
  warrantyUntil: string
  /** acquisition cost in BRL */
  cost: number
  /** free-form spec lines (cpu, ram, disk, os, ip…) */
  specs: { label: string; value: string }[]
  /** lifecycle history entries (most recent last) */
  history: AssetEvent[]
  notes?: string
}

export interface AssetEvent {
  id: number
  /** i18n key suffix under `assets.events.<kind>` */
  kind: 'created' | 'assigned' | 'maintenance' | 'status' | 'note'
  /** human detail (owner name, status label…) */
  detail: string
  at: string
}

// ---- Incidents ----------------------------------------------------------

export type IncidentStatus = 'aberto' | 'em-andamento' | 'resolvido'
export type IncidentPriority = 'baixa' | 'media' | 'alta' | 'critica'

export interface Incident {
  id: number
  /** human reference, e.g. "INC-2041" */
  ref: string
  title: string
  description: string
  status: IncidentStatus
  priority: IncidentPriority
  /** affected asset id, or null */
  assetId: number | null
  requester: string
  assignee: string | null
  category: string
  createdAt: string
  updatedAt: string
  /** SLA: resolution due date (ISO) */
  resolutionDue: string
  /** whether the incident has been resolved */
  resolvedAt: string | null
}

// ---- Change requests ----------------------------------------------------

export type ChangeType = 'normal' | 'emergencial' | 'padrao'
export type ChangeRisk = 'baixo' | 'medio' | 'alto'
export type ChangeStatus = 'solicitada' | 'aprovada' | 'em-implementacao' | 'concluida'

export interface ChangeRequest {
  id: number
  ref: string
  title: string
  description: string
  type: ChangeType
  risk: ChangeRisk
  status: ChangeStatus
  requester: string
  approver: string | null
  /** maintenance window start (ISO) */
  windowStart: string
  /** affected asset ids */
  assetIds: number[]
  createdAt: string
}

// ---- Licenses / contracts ----------------------------------------------

export type LicenseStatus = 'ativa' | 'a-vencer' | 'vencida'

export interface License {
  id: number
  software: string
  vendor: string
  /** total seats / quantity contracted */
  total: number
  /** seats currently assigned */
  used: number
  /** renewal / expiry date (ISO yyyy-mm-dd) */
  expiresAt: string
  /** annual cost in BRL */
  cost: number
  /** license / contract key reference */
  contractRef: string
}

// ---- Catalog reference --------------------------------------------------

export interface Department {
  id: string
  /** i18n key suffix under `departments.<nameKey>` */
  nameKey: string
}
