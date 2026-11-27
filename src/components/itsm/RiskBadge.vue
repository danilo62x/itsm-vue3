<template>
  <Badge :color="CHANGE_RISK_COLOR[risk]" icon="shield">
    {{ t(`risks.${risk}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { CHANGE_RISK_COLOR } from '@/data/catalog'
import type { ChangeRisk } from '@/data/types'

defineProps<{ risk: ChangeRisk }>()

const { t } = useI18n()
</script>
