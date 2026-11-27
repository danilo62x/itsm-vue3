<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: user?.name ?? '' })" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('dashboard.kpis.openIncidents')"
        :value="m.openIncidents"
        icon="alert-octagon"
        accent="error"
        :hint="t('dashboard.kpis.breached', { count: m.breached })"
      />
      <KpiCard :title="t('dashboard.kpis.activeAssets')" :value="m.activeAssets" icon="server" accent="brand" />
      <KpiCard
        :title="t('dashboard.kpis.sla')"
        :value="`${m.slaCompliance}%`"
        icon="shield-check"
        accent="success"
        trend="up"
        trend-value="3%"
      />
      <KpiCard
        :title="t('dashboard.kpis.pendingChanges')"
        :value="m.pendingChanges"
        icon="git-branch"
        accent="warning"
        :hint="t('dashboard.kpis.expiring', { count: m.expiringLicenses })"
      />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.incidentsTitle') }}</h3>
          <div class="flex gap-1 rounded-lg border border-themed p-0.5 text-xs">
            <button
              v-for="p in (['week', 'month'] as const)"
              :key="p"
              type="button"
              class="rounded-md px-3 py-1.5 font-medium transition"
              :class="period === p ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'"
              @click="period = p"
            >
              {{ t(`dashboard.period.${p}`) }}
            </button>
          </div>
        </div>
        <div class="mt-4">
          <ApexChart
            type="area"
            :height="300"
            :series="[
              { name: t('dashboard.opened'), data: series.opened },
              { name: t('dashboard.resolved'), data: series.resolved },
            ]"
            :options="incidentOptions"
          />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.assetsByType') }}</h3>
        <div class="mt-4">
          <ApexChart type="donut" :height="300" :series="byType.map((x) => x.count)" :options="typeOptions" />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentIncidents') }}</h3>
          <RouterLink to="/app/incidentes" class="text-sm font-medium text-brand-600 hover:text-brand-700">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="pb-2 pr-4 font-medium">{{ t('incidents.columns.title') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('incidents.columns.status') }}</th>
                <th class="pb-2 font-medium">{{ t('incidents.columns.sla') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="inc in recent" :key="inc.id" class="border-b border-themed last:border-0">
                <td class="py-3 pr-4">
                  <p class="font-medium text-heading">{{ inc.title }}</p>
                  <p class="text-xs text-muted">{{ inc.ref }} · {{ inc.requester }}</p>
                </td>
                <td class="py-3 pr-4"><IncidentStatusPill :status="inc.status" /></td>
                <td class="py-3"><SlaBadge :incident="inc" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.expiringLicenses') }}</h3>
          <RouterLink to="/app/licencas" class="text-sm font-medium text-brand-600 hover:text-brand-700">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <ul class="mt-4 space-y-3">
          <li v-for="lic in expiring" :key="lic.id" class="flex items-center gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name="key" :size="16" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ lic.software }}</p>
              <p class="text-xs text-muted">{{ formatDate(lic.expiresAt, locale) }}</p>
            </div>
            <span class="text-xs font-medium" :class="expiringColor(lic)">
              {{
                daysUntil(lic.expiresAt) < 0
                  ? t('licenses.expiredAgo', { count: Math.abs(daysUntil(lic.expiresAt)) })
                  : t('licenses.inDays', { count: daysUntil(lic.expiresAt) })
              }}
            </span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useItsmStore } from '@/stores/itsm'
import { INCIDENT_SERIES } from '@/data/mock'
import { assetsByType, computeMetrics, daysUntil, expiringLicenses, licenseStatus } from '@/data/query'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/itsm/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import IncidentStatusPill from '@/components/itsm/IncidentStatusPill.vue'
import SlaBadge from '@/components/itsm/SlaBadge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { License } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))

const auth = useAuthStore()
const store = useItsmStore()
const user = computed(() => auth.user)
const period = ref<'week' | 'month'>('week')

const m = computed(() => computeMetrics(store.assets, store.incidents, store.changes, store.licenses))
const byType = computed(() => assetsByType(store.assets).filter((x) => x.count > 0))
const expiring = computed(() => expiringLicenses(store.licenses, 60).slice(0, 5))
const series = computed(() => INCIDENT_SERIES[period.value])

const recent = computed(() =>
  [...store.incidents].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 6)
)

const incidentOptions = computed<ApexOptions>(() => ({
  chart: { type: 'area' },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0 } },
  xaxis: { categories: series.value.categories },
  legend: { show: true, position: 'top' },
  colors: ['#465fff', '#12b76a'],
}))

const typeOptions = computed<ApexOptions>(() => ({
  labels: byType.value.map((x) => t(`assetTypes.${x.type}`)),
  legend: { position: 'bottom' },
  colors: ['#465fff', '#0ba5ec', '#f79009', '#12b76a', '#7592ff', '#f04438'],
  dataLabels: { enabled: true },
}))

function expiringColor(lic: License) {
  const status = licenseStatus(lic)
  return status === 'vencida'
    ? 'text-error-600 dark:text-error-500'
    : status === 'a-vencer'
      ? 'text-warning-600 dark:text-warning-500'
      : 'text-muted'
}
</script>
