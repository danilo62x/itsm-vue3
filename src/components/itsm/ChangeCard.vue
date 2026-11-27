<template>
  <div
    class="surface-card cursor-pointer rounded-xl border p-3 shadow-theme-xs transition hover:shadow-theme-md"
    @click="emit('click')"
  >
    <div class="flex items-start justify-between gap-2">
      <span class="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
        <IconBase :name="CHANGE_TYPE_ICON[change.type]" :size="13" />
        {{ change.ref }}
      </span>
      <RiskBadge :risk="change.risk" />
    </div>

    <p class="mt-2 text-sm font-semibold text-heading">{{ change.title }}</p>

    <div class="mt-3 flex items-center gap-2 text-xs text-muted">
      <span class="rounded-full bg-gray-100 px-2 py-0.5 font-medium dark:bg-gray-800">
        {{ t(`changeTypes.${change.type}`) }}
      </span>
      <span v-if="affectedCount > 0" class="inline-flex items-center gap-1">
        <IconBase name="layers" :size="12" />
        {{ affectedCount }}
      </span>
    </div>

    <div class="mt-3 flex items-center justify-between border-t border-themed pt-3 text-xs text-muted">
      <span class="inline-flex items-center gap-1">
        <IconBase name="calendar" :size="12" />
        {{ formatDate(change.windowStart, locale) }}
      </span>
      <button
        v-if="change.status === 'solicitada'"
        type="button"
        class="inline-flex items-center gap-1 rounded-md bg-brand-500 px-2 py-1 text-xs font-medium text-white transition hover:bg-brand-600"
        @click.stop="emit('approve', change)"
      >
        <IconBase name="check" :size="12" :stroke-width="2.5" /> {{ t('changes.approve') }}
      </button>
      <span v-else class="font-medium text-body">{{ change.approver ?? '—' }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useItsmStore } from '@/stores/itsm'
import { formatDate } from '@/lib/format'
import { CHANGE_TYPE_ICON } from '@/data/catalog'
import IconBase from '@/components/ui/IconBase.vue'
import RiskBadge from './RiskBadge.vue'
import type { ChangeRequest } from '@/data/types'

const props = defineProps<{ change: ChangeRequest }>()
const emit = defineEmits<{
  (e: 'approve', change: ChangeRequest): void
  (e: 'click'): void
}>()

const { t, locale } = useI18n()
const store = useItsmStore()

const affectedCount = computed(
  () => props.change.assetIds.map((id) => store.getAsset(id)).filter(Boolean).length
)
</script>
