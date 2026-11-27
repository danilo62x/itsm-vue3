<template>
  <div>
    <PageHeader
      :title="t('changes.title')"
      :subtitle="t('changes.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('changes.title') }]"
    />

    <div class="flex gap-4 overflow-x-auto pb-4">
      <div
        v-for="stage in CHANGE_STAGES"
        :key="stage"
        class="flex w-80 shrink-0 flex-col rounded-2xl border border-themed bg-card-bg p-3 surface-card"
      >
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: CHANGE_STAGE_COLOR[stage] }" />
            <span class="text-sm font-semibold text-heading">{{ t(`changeStatuses.${stage}`) }}</span>
            <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
              {{ (grouped[stage] ?? []).length }}
            </span>
          </div>
        </div>
        <div class="flex flex-1 flex-col gap-2.5" :style="{ minHeight: '80px' }">
          <ChangeCard
            v-for="change in grouped[stage] ?? []"
            :key="change.id"
            :change="change"
            @approve="handleApprove"
            @click="selected = change"
          />
          <div
            v-if="(grouped[stage] ?? []).length === 0"
            class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted"
          >
            {{ t('changes.empty') }}
          </div>
        </div>
      </div>
    </div>

    <Drawer :open="!!current" :title="current?.ref" width="max-w-lg" @close="selected = null">
      <div v-if="current" class="space-y-6">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-body dark:bg-gray-800">
              {{ t(`changeTypes.${current.type}`) }}
            </span>
            <RiskBadge :risk="current.risk" />
          </div>
          <h3 class="mt-3 text-lg font-semibold text-heading">{{ current.title }}</h3>
          <p class="mt-1 text-sm text-muted">{{ current.description }}</p>
        </div>

        <dl class="grid grid-cols-2 gap-4 rounded-xl border border-themed p-4 text-sm">
          <div>
            <dt class="text-xs text-muted">{{ t('changes.columns.requester') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ current.requester }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('changes.columns.approver') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ current.approver ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('changes.window') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ formatDate(current.windowStart, locale) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">{{ t('changes.columns.status') }}</dt>
            <dd class="mt-0.5 font-medium text-body">{{ t(`changeStatuses.${current.status}`) }}</dd>
          </div>
        </dl>

        <div v-if="affected.length > 0">
          <h4 class="mb-2 text-sm font-semibold text-heading">{{ t('changes.affectedAssets') }}</h4>
          <ul class="space-y-2">
            <li
              v-for="a in affected"
              :key="a!.id"
              class="flex items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm"
            >
              <IconBase name="layers" :size="14" class="text-muted" />
              <span class="font-medium text-body">{{ a!.name }}</span>
              <span class="text-xs text-muted">· {{ a!.tag }}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="mb-2 text-sm font-semibold text-heading">{{ t('changes.advance') }}</h4>
          <div class="flex flex-wrap gap-2">
            <button
              v-if="current.status === 'solicitada'"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
              @click="handleApprove(current)"
            >
              <IconBase name="check" :size="14" :stroke-width="2.5" /> {{ t('changes.approve') }}
            </button>
            <button
              v-for="stage in CHANGE_STAGES"
              :key="stage"
              type="button"
              :disabled="stage === current.status"
              class="rounded-lg border px-3 py-1.5 text-sm font-medium transition"
              :class="
                stage === current.status
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15'
                  : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              "
              @click="onMove(stage)"
            >
              {{ t(`changeStatuses.${stage}`) }}
            </button>
          </div>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useItsmStore } from '@/stores/itsm'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { changesByStage } from '@/data/query'
import { CHANGE_STAGES, CHANGE_STAGE_COLOR } from '@/data/catalog'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ChangeCard from '@/components/itsm/ChangeCard.vue'
import Drawer from '@/components/ui/Drawer.vue'
import RiskBadge from '@/components/itsm/RiskBadge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { ChangeRequest, ChangeStatus } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('changes.title'))

const store = useItsmStore()
const ui = useUiStore()
const auth = useAuthStore()

const selected = ref<ChangeRequest | null>(null)
const current = computed(() =>
  selected.value ? store.changes.find((c) => c.id === selected.value!.id) ?? null : null
)

const grouped = computed(() => changesByStage(store.changes))

const affected = computed(() =>
  current.value ? current.value.assetIds.map((id) => store.getAsset(id)).filter(Boolean) : []
)

function handleApprove(change: ChangeRequest) {
  store.approveChange(change.id, auth.user?.name ?? 'Aprovador')
  ui.notifySuccess(t('changes.approved', { ref: change.ref }))
}

function onMove(stage: ChangeStatus) {
  if (!current.value) return
  store.moveChangeStage(current.value.id, stage)
  ui.notifySuccess(t('changes.moved', { stage: t(`changeStatuses.${stage}`) }))
}
</script>
