<template>
  <tr class="border-b border-themed last:border-0">
    <td class="px-5 py-4">
      <p class="font-medium text-heading">{{ license.software }}</p>
      <p class="text-xs text-muted">{{ license.vendor }} · {{ license.contractRef }}</p>
    </td>
    <td class="px-5 py-4">
      <div class="flex items-center gap-2">
        <div class="h-2 w-28 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div class="h-full rounded-full" :class="barColor" :style="{ width: `${pct}%` }" />
        </div>
        <span class="text-xs font-medium text-body">{{ license.used }}/{{ license.total }}</span>
      </div>
    </td>
    <td class="px-5 py-4">
      <span class="inline-flex items-center gap-1.5 text-sm font-medium" :class="expiryClass">
        <IconBase v-if="status !== 'ativa'" name="alert-triangle" :size="14" />
        {{ formatDate(license.expiresAt, locale) }}
      </span>
      <p class="text-xs text-muted">
        {{ days < 0 ? t('licenses.expiredAgo', { count: Math.abs(days) }) : t('licenses.inDays', { count: days }) }}
      </p>
    </td>
    <td class="px-5 py-4 text-sm text-body">{{ formatCurrency(license.cost, locale) }}</td>
    <td class="px-5 py-4 text-right">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('renew', license)"
      >
        <IconBase name="refresh-cw" :size="14" /> {{ t('licenses.renew') }}
      </button>
    </td>
  </tr>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatCurrency, formatDate } from '@/lib/format'
import { daysUntil, licenseStatus } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'
import type { License } from '@/data/types'

const props = defineProps<{ license: License }>()
const emit = defineEmits<{ (e: 'renew', license: License): void }>()

const { t, locale } = useI18n()

const pct = computed(() => Math.min(100, Math.round((props.license.used / props.license.total) * 100)))
const status = computed(() => licenseStatus(props.license))
const days = computed(() => daysUntil(props.license.expiresAt))

const barColor = computed(() =>
  pct.value >= 100 ? 'bg-error-500' : pct.value >= 85 ? 'bg-warning-500' : 'bg-brand-500'
)

const expiryClass = computed(() =>
  status.value === 'vencida'
    ? 'text-error-600 dark:text-error-500'
    : status.value === 'a-vencer'
      ? 'text-warning-600 dark:text-warning-500'
      : 'text-body'
)
</script>
