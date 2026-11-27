import type {
  AssetStatus,
  AssetType,
  ChangeRisk,
  ChangeStatus,
  ChangeType,
  Department,
  IncidentPriority,
  IncidentStatus,
} from './types'

// ---- Departments --------------------------------------------------------

export const DEPARTMENTS: Department[] = [
  { id: 'ti', nameKey: 'it' },
  { id: 'financeiro', nameKey: 'finance' },
  { id: 'rh', nameKey: 'hr' },
  { id: 'vendas', nameKey: 'sales' },
  { id: 'marketing', nameKey: 'marketing' },
  { id: 'operacoes', nameKey: 'operations' },
]

export function getDepartment(id: string): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0]
}

// ---- Asset type / status reference --------------------------------------

export const ASSET_TYPES: AssetType[] = ['notebook', 'desktop', 'servidor', 'rede', 'mobile', 'software']
export const ASSET_STATUSES: AssetStatus[] = ['em-uso', 'estoque', 'manutencao', 'baixado']

/** Icon per asset type (registered in IconBase). */
export const ASSET_TYPE_ICON: Record<AssetType, string> = {
  notebook: 'laptop',
  desktop: 'monitor',
  servidor: 'server',
  rede: 'router',
  mobile: 'smartphone',
  software: 'package',
}

/** Badge color per asset status. */
export const ASSET_STATUS_COLOR: Record<AssetStatus, 'success' | 'brand' | 'warning' | 'gray'> = {
  'em-uso': 'success',
  estoque: 'brand',
  manutencao: 'warning',
  baixado: 'gray',
}

// ---- Incident reference -------------------------------------------------

export const INCIDENT_STATUSES: IncidentStatus[] = ['aberto', 'em-andamento', 'resolvido']
export const INCIDENT_PRIORITIES: IncidentPriority[] = ['baixa', 'media', 'alta', 'critica']

/** Statuses that count as "open / active" for metrics. */
export const ACTIVE_INCIDENT_STATUSES: IncidentStatus[] = ['aberto', 'em-andamento']

export const INCIDENT_STATUS_COLOR: Record<IncidentStatus, 'brand' | 'warning' | 'success'> = {
  aberto: 'brand',
  'em-andamento': 'warning',
  resolvido: 'success',
}

export const INCIDENT_PRIORITY_COLOR: Record<IncidentPriority, 'gray' | 'brand' | 'warning' | 'error'> = {
  baixa: 'gray',
  media: 'brand',
  alta: 'warning',
  critica: 'error',
}

export const INCIDENT_PRIORITY_ICON: Record<IncidentPriority, string> = {
  baixa: 'arrow-down',
  media: 'minus',
  alta: 'arrow-up',
  critica: 'zap',
}

/** SLA resolution targets in hours, keyed by incident priority. */
export const INCIDENT_SLA_HOURS: Record<IncidentPriority, number> = {
  critica: 4,
  alta: 8,
  media: 24,
  baixa: 48,
}

export const INCIDENT_CATEGORIES = ['hardware', 'software', 'rede', 'acesso', 'email', 'seguranca'] as const

// ---- Change request reference -------------------------------------------

export const CHANGE_TYPES: ChangeType[] = ['normal', 'emergencial', 'padrao']
export const CHANGE_RISKS: ChangeRisk[] = ['baixo', 'medio', 'alto']

/** Board columns, in order. */
export const CHANGE_STAGES: ChangeStatus[] = ['solicitada', 'aprovada', 'em-implementacao', 'concluida']

/** Accent color per change stage (board headers). */
export const CHANGE_STAGE_COLOR: Record<ChangeStatus, string> = {
  solicitada: '#667085',
  aprovada: '#465fff',
  'em-implementacao': '#f79009',
  concluida: '#12b76a',
}

export const CHANGE_RISK_COLOR: Record<ChangeRisk, 'success' | 'warning' | 'error'> = {
  baixo: 'success',
  medio: 'warning',
  alto: 'error',
}

export const CHANGE_TYPE_ICON: Record<ChangeType, string> = {
  normal: 'git-branch',
  emergencial: 'alert-triangle',
  padrao: 'refresh-cw',
}

/** People who can be assigned / approve, reused across forms. */
export const TEAM_MEMBERS = [
  'Rafael Andrade',
  'Beatriz Nunes',
  'Carlos Mendes',
  'Daniela Rocha',
  'Eduardo Lima',
] as const
