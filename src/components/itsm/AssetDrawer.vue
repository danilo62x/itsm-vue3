<template>
  <Drawer v-if="asset" :open="!!asset" :title="asset.tag" width="max-w-lg" @close="emit('close')">
    <div v-if="asset" class="space-y-6">
      <div class="flex items-start gap-4">
        <AssetTypeIcon :type="asset.type" boxed :size="24" />
        <div class="min-w-0 flex-1">
          <h3 class="text-lg font-semibold text-heading">{{ asset.name }}</h3>
          <p class="text-sm text-muted">{{ asset.manufacturer }} · {{ asset.model }}</p>
          <div class="mt-2">
            <StatusPill :status="asset.status" />
          </div>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('edit', asset)"
        >
          <IconBase name="edit" :size="14" /> {{ t('common.edit') }}
        </button>
      </div>

      <!-- Key facts -->
      <dl class="grid grid-cols-2 gap-4 rounded-xl border border-themed p-4 text-sm">
        <div>
          <dt class="text-xs text-muted">{{ t('assets.columns.type') }}</dt>
          <dd class="mt-0.5 font-medium text-body">{{ t(`assetTypes.${asset.type}`) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('assets.columns.department') }}</dt>
          <dd class="mt-0.5 font-medium text-body">{{ t(`departments.${getDepartment(asset.department).nameKey}`) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('assets.columns.owner') }}</dt>
          <dd class="mt-0.5 font-medium text-body">{{ asset.owner ?? '—' }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('assets.columns.cost') }}</dt>
          <dd class="mt-0.5 font-medium text-body">{{ formatCurrency(asset.cost, locale) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('assets.acquiredAt') }}</dt>
          <dd class="mt-0.5 font-medium text-body">{{ formatDate(asset.acquiredAt, locale) }}</dd>
        </div>
        <div>
          <dt class="text-xs text-muted">{{ t('assets.warranty') }}</dt>
          <dd class="mt-0.5 font-medium" :class="warrantyDays < 0 ? 'text-error-600 dark:text-error-500' : 'text-body'">
            {{ formatDate(asset.warrantyUntil, locale) }}
          </dd>
        </div>
      </dl>

      <!-- Specs -->
      <div v-if="asset.specs.length > 0">
        <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('assets.specs') }}</h4>
        <ul class="divide-y divide-themed rounded-xl border border-themed">
          <li v-for="s in asset.specs" :key="s.label" class="flex items-center justify-between px-4 py-2.5 text-sm">
            <span class="text-muted">{{ s.label }}</span>
            <span class="font-medium text-body">{{ s.value }}</span>
          </li>
        </ul>
      </div>

      <!-- History -->
      <div>
        <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('assets.history') }}</h4>
        <ol class="space-y-3">
          <li v-for="e in asset.history" :key="e.id" class="flex gap-3">
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-muted dark:bg-gray-800">
              <IconBase :name="EVENT_ICON[e.kind] ?? 'activity'" :size="14" />
            </span>
            <div>
              <p class="text-sm text-body">{{ t(`assets.events.${e.kind}`, { detail: e.detail }) }}</p>
              <p class="text-xs text-muted">{{ formatDate(e.at, locale) }}</p>
            </div>
          </li>
        </ol>
      </div>

      <!-- Quick status -->
      <div>
        <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('assets.quickStatus') }}</h4>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="s in ASSET_STATUSES"
            :key="s"
            type="button"
            :disabled="s === asset.status"
            class="rounded-lg border px-3 py-1.5 text-sm font-medium transition"
            :class="
              s === asset.status
                ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15'
                : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            "
            @click="changeStatus(s)"
          >
            {{ t(`assetStatuses.${s}`) }}
          </button>
        </div>
      </div>
    </div>
  </Drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useItsmStore } from '@/stores/itsm'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDate } from '@/lib/format'
import { getDepartment, ASSET_STATUSES } from '@/data/catalog'
import { daysUntil } from '@/data/query'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import AssetTypeIcon from './AssetTypeIcon.vue'
import StatusPill from './StatusPill.vue'
import type { Asset, AssetStatus } from '@/data/types'

const props = defineProps<{ asset: Asset | null }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'edit', asset: Asset): void
}>()

const { t, locale } = useI18n()
const store = useItsmStore()
const ui = useUiStore()

const EVENT_ICON: Record<string, string> = {
  created: 'plus',
  assigned: 'user',
  maintenance: 'sliders',
  status: 'refresh-cw',
  note: 'file-text',
}

const warrantyDays = computed(() => (props.asset ? daysUntil(props.asset.warrantyUntil) : 0))

function changeStatus(status: AssetStatus) {
  if (!props.asset) return
  store.setAssetStatus(props.asset.id, status)
  ui.notifySuccess(t('assets.statusChanged'))
}
</script>
