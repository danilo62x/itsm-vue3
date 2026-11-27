<template>
  <Badge :color="INCIDENT_PRIORITY_COLOR[priority]" :icon="INCIDENT_PRIORITY_ICON[priority]">
    {{ t(`priorities.${priority}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { INCIDENT_PRIORITY_COLOR, INCIDENT_PRIORITY_ICON } from '@/data/catalog'
import type { IncidentPriority } from '@/data/types'

defineProps<{ priority: IncidentPriority }>()

const { t } = useI18n()
</script>
