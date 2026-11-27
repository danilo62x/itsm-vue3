<template>
  <div class="surface-card mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-3">
    <div class="relative min-w-[220px] flex-1">
      <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
        <IconBase name="search" :size="16" />
      </span>
      <input
        :value="store.assetFilters.query ?? ''"
        :placeholder="t('assets.searchPlaceholder')"
        class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"
        @input="store.setAssetFilters({ query: ($event.target as HTMLInputElement).value })"
      />
    </div>

    <select
      :value="store.assetFilters.type ?? ''"
      :class="selectCls"
      @change="store.setAssetFilters({ type: ($event.target as HTMLSelectElement).value as any })"
    >
      <option value="">{{ t('assets.filters.allTypes') }}</option>
      <option v-for="ty in ASSET_TYPES" :key="ty" :value="ty">{{ t(`assetTypes.${ty}`) }}</option>
    </select>

    <select
      :value="store.assetFilters.status ?? ''"
      :class="selectCls"
      @change="store.setAssetFilters({ status: ($event.target as HTMLSelectElement).value as any })"
    >
      <option value="">{{ t('assets.filters.allStatuses') }}</option>
      <option v-for="s in ASSET_STATUSES" :key="s" :value="s">{{ t(`assetStatuses.${s}`) }}</option>
    </select>

    <select
      :value="store.assetFilters.department ?? ''"
      :class="selectCls"
      @change="store.setAssetFilters({ department: ($event.target as HTMLSelectElement).value })"
    >
      <option value="">{{ t('assets.filters.allDepartments') }}</option>
      <option v-for="d in DEPARTMENTS" :key="d.id" :value="d.id">{{ t(`departments.${d.nameKey}`) }}</option>
    </select>

    <button
      v-if="hasActive"
      type="button"
      class="inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-muted hover:text-body"
      @click="store.resetAssetFilters()"
    >
      <IconBase name="x" :size="14" /> {{ t('common.clear') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { ASSET_STATUSES, ASSET_TYPES, DEPARTMENTS } from '@/data/catalog'
import { useItsmStore } from '@/stores/itsm'

const { t } = useI18n()
const store = useItsmStore()

const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

const hasActive = computed(() => {
  const f = store.assetFilters
  return !!f.query || !!f.type || !!f.status || !!f.department
})
</script>
