<template>
  <span
    v-if="boxed"
    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15"
  >
    <IconBase :name="icon" :size="size" />
  </span>
  <IconBase v-else :name="icon" :size="size" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import IconBase from '@/components/ui/IconBase.vue'
import { ASSET_TYPE_ICON } from '@/data/catalog'
import type { AssetType } from '@/data/types'

const props = withDefaults(
  defineProps<{
    type: AssetType
    size?: number
    /** render inside a tinted square badge */
    boxed?: boolean
  }>(),
  { size: 20, boxed: false }
)

const icon = computed(() => ASSET_TYPE_ICON[props.type])
</script>
