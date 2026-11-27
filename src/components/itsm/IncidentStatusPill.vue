<template>
  <Badge :color="INCIDENT_STATUS_COLOR[status]" dot>
    {{ t(`incidentStatuses.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { INCIDENT_STATUS_COLOR } from '@/data/catalog'
import type { IncidentStatus } from '@/data/types'

defineProps<{ status: IncidentStatus }>()

const { t } = useI18n()
</script>
