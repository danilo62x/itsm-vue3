<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
    :class="STYLES[sla.state]"
  >
    <IconBase :name="ICON[sla.state]" :size="12" :stroke-width="2.2" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { computeSla } from '@/data/query'
import type { Incident } from '@/data/types'

const props = defineProps<{ incident: Incident }>()

const { t } = useI18n()

const STYLES = {
  'on-time': 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  'due-soon': 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
  breached: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
  met: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
} as const

const ICON = {
  'on-time': 'clock',
  'due-soon': 'clock',
  breached: 'zap',
  met: 'check-circle',
} as const

const sla = computed(() => computeSla(props.incident))

const label = computed(() => {
  const s = sla.value
  const abs = Math.abs(s.hoursLeft)
  const human =
    abs < 1
      ? t('sla.minutes', { count: Math.max(1, Math.round(abs * 60)) })
      : t('sla.hours', { count: Math.round(abs) })
  if (s.state === 'met') return t('sla.met')
  if (s.state === 'breached') return t('sla.breachedBy', { time: human })
  return t('sla.dueIn', { time: human })
})
</script>
