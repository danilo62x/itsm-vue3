<template>
  <div>
    <PageHeader
      :title="t('incidents.title')"
      :subtitle="t('incidents.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('incidents.title') }]"
    />

    <div class="surface-card mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-3">
      <div class="relative min-w-[220px] flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <IconBase name="search" :size="16" />
        </span>
        <input
          :value="store.incidentFilters.query ?? ''"
          :placeholder="t('incidents.searchPlaceholder')"
          class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"
          @input="store.setIncidentFilters({ query: ($event.target as HTMLInputElement).value })"
        />
      </div>
      <select
        :value="store.incidentFilters.status ?? ''"
        :class="selectCls"
        @change="store.setIncidentFilters({ status: ($event.target as HTMLSelectElement).value as any })"
      >
        <option value="">{{ t('incidents.filters.allStatuses') }}</option>
        <option v-for="s in INCIDENT_STATUSES" :key="s" :value="s">{{ t(`incidentStatuses.${s}`) }}</option>
      </select>
      <select
        :value="store.incidentFilters.priority ?? ''"
        :class="selectCls"
        @change="store.setIncidentFilters({ priority: ($event.target as HTMLSelectElement).value as any })"
      >
        <option value="">{{ t('incidents.filters.allPriorities') }}</option>
        <option v-for="p in INCIDENT_PRIORITIES" :key="p" :value="p">{{ t(`priorities.${p}`) }}</option>
      </select>
      <select
        :value="store.incidentFilters.category ?? ''"
        :class="selectCls"
        @change="store.setIncidentFilters({ category: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">{{ t('incidents.filters.allCategories') }}</option>
        <option v-for="c in INCIDENT_CATEGORIES" :key="c" :value="c">{{ t(`incidentCategories.${c}`) }}</option>
      </select>
      <button
        v-if="hasActive"
        type="button"
        class="inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-muted hover:text-body"
        @click="store.resetIncidentFilters()"
      >
        <IconBase name="x" :size="14" /> {{ t('common.clear') }}
      </button>
    </div>

    <DataTable :columns="columns" :data="rows" :page-size="10" :searchable="false" />

    <Drawer :open="!!current" :title="current?.ref" width="max-w-lg" @close="selected = null">
      <div v-if="current" class="space-y-6">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <PriorityPill :priority="current.priority" />
            <IncidentStatusPill :status="current.status" />
            <SlaBadge :incident="current" />
          </div>
          <h3 class="mt-3 text-lg font-semibold text-heading">{{ current.title }}</h3>
          <p class="mt-1 text-sm text-muted">{{ current.description }}</p>
        </div>

        <dl class="grid grid-cols-2 gap-4 rounded-xl border border-themed p-4 text-sm">
          <div>
            <dt class="text-xs text-muted">{{ t('incidents.columns.requester') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ current.requester }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('incidents.category') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ t(`incidentCategories.${current.category}`) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('incidents.createdAt') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ formatDate(current.createdAt, locale) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('incidents.resolutionDue') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ formatDate(current.resolutionDue, locale) }}</dd>
          </div>
        </dl>

        <!-- Linked asset -->
        <div>
          <h4 class="mb-2 text-sm font-semibold text-heading">{{ t('incidents.linkedAsset') }}</h4>
          <div v-if="linkedAsset" class="flex items-center gap-3 rounded-xl border border-themed p-3">
            <AssetTypeIcon :type="linkedAsset.type" boxed />
            <div>
              <p class="text-sm font-medium text-heading">{{ linkedAsset.name }}</p>
              <p class="text-xs text-muted">{{ linkedAsset.tag }} · {{ linkedAsset.manufacturer }}</p>
            </div>
          </div>
          <p v-else class="rounded-xl border border-dashed border-themed p-3 text-sm text-muted">
            {{ t('incidents.noAsset') }}
          </p>
        </div>

        <!-- Assignee -->
        <div>
          <label class="mb-2 block text-sm font-semibold text-heading">{{ t('incidents.columns.assignee') }}</label>
          <select
            :value="current.assignee ?? ''"
            class="h-10 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card"
            @change="onAssign(($event.target as HTMLSelectElement).value)"
          >
            <option value="">{{ t('incidents.unassigned') }}</option>
            <option v-for="m in TEAM_MEMBERS" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>

        <!-- Status actions -->
        <div>
          <h4 class="mb-2 text-sm font-semibold text-heading">{{ t('incidents.changeStatus') }}</h4>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="s in INCIDENT_STATUSES"
              :key="s"
              type="button"
              :disabled="s === current.status"
              class="rounded-lg border px-3 py-1.5 text-sm font-medium transition"
              :class="
                s === current.status
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15'
                  : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              "
              @click="onSetStatus(s)"
            >
              {{ t(`incidentStatuses.${s}`) }}
            </button>
          </div>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useItsmStore } from '@/stores/itsm'
import { useUiStore } from '@/stores/ui'
import { filterIncidents } from '@/data/query'
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES, INCIDENT_STATUSES, TEAM_MEMBERS } from '@/data/catalog'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Drawer from '@/components/ui/Drawer.vue'
import IncidentStatusPill from '@/components/itsm/IncidentStatusPill.vue'
import PriorityPill from '@/components/itsm/PriorityPill.vue'
import SlaBadge from '@/components/itsm/SlaBadge.vue'
import AssetTypeIcon from '@/components/itsm/AssetTypeIcon.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Incident, IncidentStatus } from '@/data/types'

const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

const { t, locale } = useI18n()
usePageTitle(() => t('incidents.title'))

const store = useItsmStore()
const ui = useUiStore()

const selected = ref<Incident | null>(null)
const current = computed(() =>
  selected.value ? store.incidents.find((i) => i.id === selected.value!.id) ?? null : null
)

const rows = computed(() => filterIncidents(store.incidents, store.incidentFilters))
const hasActive = computed(() => {
  const f = store.incidentFilters
  return !!f.query || !!f.status || !!f.priority || !!f.category
})

const linkedAsset = computed(() => (current.value ? store.getAsset(current.value.assetId ?? -1) : undefined))

const columns = computed<ColumnDef<Incident, any>[]>(() => [
  {
    accessorKey: 'title',
    header: t('incidents.columns.title'),
    cell: ({ row }) => {
      const i = row.original
      const asset = store.getAsset(i.assetId ?? -1)
      return h('div', {}, [
        h('p', { class: 'font-medium text-heading' }, i.title),
        h('p', { class: 'text-xs text-muted' }, `${i.ref} · ${i.requester}${asset ? ` · ${asset.tag}` : ''}`),
      ])
    },
  },
  {
    accessorKey: 'priority',
    header: t('incidents.columns.priority'),
    cell: ({ getValue }) => h(PriorityPill, { priority: getValue() as Incident['priority'] }),
  },
  {
    accessorKey: 'status',
    header: t('incidents.columns.status'),
    cell: ({ getValue }) => h(IncidentStatusPill, { status: getValue() as Incident['status'] }),
  },
  {
    id: 'sla',
    header: t('incidents.columns.sla'),
    enableSorting: false,
    cell: ({ row }) => h(SlaBadge, { incident: row.original }),
  },
  {
    accessorKey: 'assignee',
    header: t('incidents.columns.assignee'),
    cell: ({ getValue }) => (getValue() as string) ?? t('incidents.unassigned'),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) =>
      h(
        'button',
        {
          type: 'button',
          class: 'inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700',
          onClick: () => (selected.value = row.original),
        },
        [t('common.details'), h(IconBase, { name: 'chevron-right', size: 14 })]
      ),
  },
])

function onAssign(value: string) {
  if (!current.value) return
  store.assignIncident(current.value.id, value || null)
  ui.notifySuccess(t('incidents.assigned'))
}

function onSetStatus(s: IncidentStatus) {
  if (!current.value) return
  store.setIncidentStatus(current.value.id, s)
  ui.notifySuccess(t('incidents.statusChanged'))
}
</script>
