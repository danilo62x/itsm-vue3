<template>
  <div>
    <PageHeader
      :title="t('licenses.title')"
      :subtitle="t('licenses.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('licenses.title') }]"
    />

    <div class="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('licenses.kpis.total')" :value="store.licenses.length" icon="key" accent="brand" />
      <KpiCard :title="t('licenses.kpis.seats')" :value="`${usedSeats}/${totalSeats}`" icon="users" accent="info" />
      <KpiCard :title="t('licenses.kpis.expiring')" :value="expiringCount" icon="alert-triangle" accent="warning" />
      <KpiCard :title="t('licenses.kpis.annualCost')" :value="formatCurrency(totalCost, locale)" icon="dollar" accent="success" />
    </div>

    <div class="surface-card mb-4 flex flex-wrap items-center gap-2 rounded-xl border p-3">
      <button
        v-for="s in (['', 'ativa', 'a-vencer', 'vencida'] as StatusFilter[])"
        :key="s || 'all'"
        type="button"
        class="rounded-lg px-3 py-1.5 text-sm font-medium transition"
        :class="
          statusFilter === s
            ? 'bg-brand-500 text-white'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
        "
        @click="statusFilter = s"
      >
        {{ s === '' ? t('licenses.filters.all') : t(`licenseStatuses.${s}`) }}
      </button>
    </div>

    <div class="surface-card overflow-hidden rounded-xl border">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('licenses.columns.software') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('licenses.columns.usage') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('licenses.columns.expiry') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('licenses.columns.cost') }}</th>
              <th class="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="rows.length === 0">
              <td colspan="5" class="px-5 py-10 text-center text-muted">
                <IconBase name="key" :size="28" class="mx-auto mb-2 text-gray-400" />
                {{ t('common.noResults') }}
              </td>
            </tr>
            <LicenseRow v-for="lic in rows" :key="lic.id" :license="lic" @renew="handleRenew" />
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useItsmStore } from '@/stores/itsm'
import { useUiStore } from '@/stores/ui'
import { expiringLicenses, licenseStatus } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/itsm/KpiCard.vue'
import LicenseRow from '@/components/itsm/LicenseRow.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { License } from '@/data/types'

type StatusFilter = '' | 'ativa' | 'a-vencer' | 'vencida'

const { t, locale } = useI18n()
usePageTitle(() => t('licenses.title'))

const store = useItsmStore()
const ui = useUiStore()

const statusFilter = ref<StatusFilter>('')

const rows = computed(() =>
  statusFilter.value ? store.licenses.filter((l) => licenseStatus(l) === statusFilter.value) : store.licenses
)

const totalCost = computed(() => store.licenses.reduce((s, l) => s + l.cost, 0))
const totalSeats = computed(() => store.licenses.reduce((s, l) => s + l.total, 0))
const usedSeats = computed(() => store.licenses.reduce((s, l) => s + l.used, 0))
const expiringCount = computed(() => expiringLicenses(store.licenses, 30).length)

function handleRenew(license: License) {
  store.renewLicense(license.id)
  ui.notifySuccess(t('licenses.renewed', { software: license.software }))
}
</script>
