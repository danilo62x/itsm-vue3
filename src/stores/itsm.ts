import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ASSETS, CHANGES, INCIDENTS, LICENSES } from '@/data/mock'
import { INCIDENT_SLA_HOURS } from '@/data/catalog'
import type {
  Asset,
  AssetStatus,
  ChangeRequest,
  ChangeStatus,
  Incident,
  IncidentStatus,
  License,
} from '@/data/types'
import type { AssetFilters, IncidentFilters } from '@/data/query'

let assetSeq = 1000
let incidentSeq = 2100
let changeSeq = 600
let eventSeq = 5000

const nowIso = () => new Date().toISOString()
const today = () => new Date().toISOString().slice(0, 10)
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400_000).toISOString().slice(0, 10)

const EMPTY_ASSET_FILTERS: AssetFilters = { query: '', type: '', status: '', department: '' }
const EMPTY_INCIDENT_FILTERS: IncidentFilters = { query: '', status: '', priority: '', category: '' }

/** Input for creating an asset from the CMDB modal. */
export interface NewAssetInput {
  tag: string
  name: string
  type: Asset['type']
  status: AssetStatus
  owner: string | null
  department: string
  manufacturer: string
  model: string
  cost: number
}

function patch<T extends { id: number }>(list: T[], id: number, fn: (x: T) => T): T[] {
  return list.map((x) => (x.id === id ? fn(x) : x))
}

export const useItsmStore = defineStore(
  'it-itsm',
  () => {
    const assets = ref<Asset[]>([...ASSETS])
    const incidents = ref<Incident[]>([...INCIDENTS])
    const changes = ref<ChangeRequest[]>([...CHANGES])
    const licenses = ref<License[]>([...LICENSES])

    const assetFilters = ref<AssetFilters>({ ...EMPTY_ASSET_FILTERS })
    const incidentFilters = ref<IncidentFilters>({ ...EMPTY_INCIDENT_FILTERS })

    function getAsset(id: number): Asset | undefined {
      return assets.value.find((a) => a.id === id)
    }
    function getIncident(id: number): Incident | undefined {
      return incidents.value.find((i) => i.id === id)
    }
    function getChange(id: number): ChangeRequest | undefined {
      return changes.value.find((c) => c.id === id)
    }
    function getLicense(id: number): License | undefined {
      return licenses.value.find((l) => l.id === id)
    }

    // Assets
    function addAsset(input: NewAssetInput): Asset {
      const id = ++assetSeq
      const asset: Asset = {
        id,
        tag: input.tag,
        name: input.name,
        type: input.type,
        status: input.status,
        owner: input.owner,
        department: input.department,
        manufacturer: input.manufacturer,
        model: input.model,
        acquiredAt: today(),
        warrantyUntil: daysFromNow(365),
        cost: input.cost,
        specs: [],
        history: [{ id: ++eventSeq, kind: 'created', detail: input.tag, at: nowIso() }],
      }
      assets.value = [asset, ...assets.value]
      return asset
    }
    function updateAsset(id: number, p: Partial<Asset>) {
      assets.value = patch(assets.value, id, (a) => ({ ...a, ...p }))
    }
    function setAssetStatus(id: number, status: AssetStatus) {
      assets.value = patch(assets.value, id, (a) => ({
        ...a,
        status,
        history: [...a.history, { id: ++eventSeq, kind: 'status', detail: status, at: nowIso() }],
      }))
    }

    // Incidents
    function setIncidentStatus(id: number, status: IncidentStatus) {
      incidents.value = patch(incidents.value, id, (i) => ({
        ...i,
        status,
        updatedAt: nowIso(),
        resolvedAt: status === 'resolvido' ? nowIso() : null,
      }))
    }
    function assignIncident(id: number, assignee: string | null) {
      incidents.value = patch(incidents.value, id, (i) => ({ ...i, assignee, updatedAt: nowIso() }))
    }

    // Changes
    function moveChangeStage(id: number, status: ChangeStatus) {
      changes.value = patch(changes.value, id, (c) => ({ ...c, status }))
    }
    function approveChange(id: number, approver: string) {
      changes.value = patch(changes.value, id, (c) =>
        c.status === 'solicitada' ? { ...c, status: 'aprovada', approver } : c
      )
    }

    // Licenses
    function renewLicense(id: number, months = 12) {
      licenses.value = patch(licenses.value, id, (l) => ({
        ...l,
        expiresAt: daysFromNow(months * 30),
      }))
    }

    // Filters
    function setAssetFilters(p: Partial<AssetFilters>) {
      assetFilters.value = { ...assetFilters.value, ...p }
    }
    function resetAssetFilters() {
      assetFilters.value = { ...EMPTY_ASSET_FILTERS }
    }
    function setIncidentFilters(p: Partial<IncidentFilters>) {
      incidentFilters.value = { ...incidentFilters.value, ...p }
    }
    function resetIncidentFilters() {
      incidentFilters.value = { ...EMPTY_INCIDENT_FILTERS }
    }

    function reset() {
      assets.value = [...ASSETS]
      incidents.value = [...INCIDENTS]
      changes.value = [...CHANGES]
      licenses.value = [...LICENSES]
      assetFilters.value = { ...EMPTY_ASSET_FILTERS }
      incidentFilters.value = { ...EMPTY_INCIDENT_FILTERS }
    }

    return {
      assets,
      incidents,
      changes,
      licenses,
      assetFilters,
      incidentFilters,
      getAsset,
      getIncident,
      getChange,
      getLicense,
      addAsset,
      updateAsset,
      setAssetStatus,
      setIncidentStatus,
      assignIncident,
      moveChangeStage,
      approveChange,
      renewLicense,
      setAssetFilters,
      resetAssetFilters,
      setIncidentFilters,
      resetIncidentFilters,
      reset,
    }
  },
  {
    persist: {
      key: 'it-itsm',
      pick: ['assets', 'incidents', 'changes', 'licenses', 'assetFilters', 'incidentFilters'],
    },
  }
)

/** Referenced for SLA target lookups in UI. */
export { INCIDENT_SLA_HOURS }
