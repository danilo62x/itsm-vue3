<template>
  <Badge :color="ASSET_STATUS_COLOR[status]" dot>
    {{ t(`assetStatuses.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { ASSET_STATUS_COLOR } from '@/data/catalog'
import type { AssetStatus } from '@/data/types'

defineProps<{ status: AssetStatus }>()

const { t } = useI18n()
</script>
