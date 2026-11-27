<template>
  <div>
    <PageHeader
      :title="t('inventory.title')"
      :subtitle="t('inventory.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('inventory.title') }]"
    />

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('inventory.byDepartment') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="bar"
            :height="320"
            :series="ASSET_TYPES.map((type) => ({ name: t(`assetTypes.${type}`), data: byDept.map((d) => d.byType[type]) }))"
            :options="deptOptions"
          />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('inventory.byType') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="bar"
            :height="320"
            :series="[{ name: t('inventory.count'), data: byType.map((x) => x.count) }]"
            :options="typeOptions"
          />
        </div>
      </div>
    </div>

    <!-- Value per type cards -->
    <div class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      <div v-for="v in valuePerType" :key="v.type" class="surface-card rounded-2xl border p-4">
        <div class="flex items-center gap-2 text-brand-500">
          <AssetTypeIcon :type="v.type" :size="18" />
          <span class="text-xs font-medium text-muted">{{ t(`assetTypes.${v.type}`) }}</span>
        </div>
        <p class="mt-2 text-lg font-bold text-heading">{{ formatCurrency(v.value, locale) }}</p>
      </div>
    </div>

    <!-- Department matrix table -->
    <div class="surface-card mt-5 overflow-hidden rounded-2xl border">
      <div class="border-b border-themed px-5 py-4">
        <h3 class="text-base font-semibold text-heading">{{ t('inventory.matrixTitle') }}</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('inventory.department') }}</th>
              <th v-for="type in ASSET_TYPES" :key="type" class="px-3 py-3 text-center font-medium">
                {{ t(`assetTypes.${type}`) }}
              </th>
              <th class="px-5 py-3 text-right font-medium">{{ t('inventory.total') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in byDept" :key="d.department" class="border-b border-themed last:border-0">
              <td class="px-5 py-3 font-medium text-heading">{{ t(`departments.${d.nameKey}`) }}</td>
              <td v-for="type in ASSET_TYPES" :key="type" class="px-3 py-3 text-center text-body">
                <template v-if="d.byType[type]">{{ d.byType[type] }}</template>
                <span v-else class="text-gray-300 dark:text-gray-700">—</span>
              </td>
              <td class="px-5 py-3 text-right font-semibold text-heading">{{ d.total }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useItsmStore } from '@/stores/itsm'
import { assetsByType, inventoryByDepartment, valueByType } from '@/data/query'
import { ASSET_TYPES } from '@/data/catalog'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import AssetTypeIcon from '@/components/itsm/AssetTypeIcon.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('inventory.title'))

const store = useItsmStore()

const byDept = computed(() => inventoryByDepartment(store.assets))
const byType = computed(() => assetsByType(store.assets))
const valuePerType = computed(() => valueByType(store.assets))

const deptOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar', stacked: true },
  plotOptions: { bar: { borderRadius: 3, columnWidth: '55%' } },
  xaxis: { categories: byDept.value.map((d) => t(`departments.${d.nameKey}`)) },
  legend: { position: 'top' },
  colors: ['#465fff', '#0ba5ec', '#f79009', '#12b76a', '#7592ff', '#f04438'],
}))

const typeOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar' },
  plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '55%' } },
  xaxis: { categories: byType.value.map((x) => t(`assetTypes.${x.type}`)) },
  colors: ['#465fff'],
  dataLabels: { enabled: true },
  legend: { show: false },
}))
</script>
