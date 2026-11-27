<template>
  <div>
    <PageHeader
      :title="t('settings.title')"
      :subtitle="t('settings.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('settings.title') }]"
    />
    <div class="surface-card rounded-2xl border p-5 md:p-6">
      <Tabs v-model="tab" :tabs="tabs">
        <!-- Profile -->
        <template #tab-0>
          <form class="max-w-xl space-y-5" @submit.prevent="saveProfile">
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
              <input v-model="profile.name" :class="field" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
              <input v-model="profile.email" type="email" :class="field" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.profile.role') }}</label>
              <input v-model="profile.role" :class="field" />
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </form>
        </template>

        <!-- Organization -->
        <template #tab-1>
          <form class="max-w-xl space-y-5" @submit.prevent="ui.notifySuccess(t('settings.saved'))">
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.org.name') }}</label>
              <input v-model="org.name" :class="field" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.org.domain') }}</label>
              <input v-model="org.domain" :class="field" />
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-heading">{{ t('settings.org.timezone') }}</label>
              <select v-model="org.timezone" :class="field">
                <option value="America/Sao_Paulo">America/Sao_Paulo</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/Madrid">Europe/Madrid</option>
              </select>
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </form>
        </template>

        <!-- Categories -->
        <template #tab-2>
          <div class="max-w-2xl">
            <p class="mb-4 text-sm text-muted">{{ t('settings.categories.desc') }}</p>
            <ul class="divide-y divide-themed rounded-xl border border-themed">
              <li v-for="c in INCIDENT_CATEGORIES" :key="c" class="flex items-center justify-between px-4 py-3">
                <span class="flex items-center gap-2 text-sm font-medium text-body">
                  <IconBase name="tag" :size="16" class="text-brand-500" />
                  {{ t(`incidentCategories.${c}`) }}
                </span>
                <button type="button" class="text-gray-400 hover:text-error-500">
                  <IconBase name="trash" :size="16" />
                </button>
              </li>
            </ul>
          </div>
        </template>

        <!-- Notifications -->
        <template #tab-3>
          <div class="max-w-2xl space-y-6">
            <ul class="divide-y divide-themed rounded-xl border border-themed">
              <li v-for="i in notifItems" :key="i.key" class="flex items-center justify-between px-4 py-3.5">
                <div>
                  <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${i.key}.title`) }}</p>
                  <p class="text-xs text-muted">{{ t(`settings.notifications.${i.key}.desc`) }}</p>
                </div>
                <SwitchToggle :model-value="prefs[i.key]" @update:model-value="onTogglePref(i.key, $event)" />
              </li>
            </ul>

            <div class="rounded-xl border border-dashed border-themed p-4">
              <p class="text-sm font-medium text-heading">{{ t('settings.resetTitle') }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t('settings.resetDesc') }}</p>
              <button
                type="button"
                class="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                @click="doReset"
              >
                <IconBase name="refresh-cw" :size="14" /> {{ t('settings.resetButton') }}
              </button>
            </div>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useItsmStore } from '@/stores/itsm'
import { INCIDENT_CATEGORIES } from '@/data/catalog'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

const field = 'h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body focus-ring surface-card'

const { t } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const store = useItsmStore()

const tab = ref(0)

const tabs = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.org'), icon: 'building' },
  { label: t('settings.tabs.categories'), icon: 'tag' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const profile = reactive({
  name: auth.user?.name ?? '',
  email: auth.user?.email ?? '',
  role: auth.user?.role ?? '',
})

const org = reactive({ name: 'Nimbus IT', domain: 'empresa.com', timezone: 'America/Sao_Paulo' })

type PrefKey = 'slaBreach' | 'newIncident' | 'changeApproval' | 'weeklyReport'
const prefs = reactive<Record<PrefKey, boolean>>({
  slaBreach: true,
  newIncident: true,
  changeApproval: true,
  weeklyReport: false,
})

const notifItems: { key: PrefKey }[] = [
  { key: 'slaBreach' },
  { key: 'newIncident' },
  { key: 'changeApproval' },
  { key: 'weeklyReport' },
]

function saveProfile() {
  auth.updateProfile({ name: profile.name, email: profile.email, role: profile.role })
  ui.notifySuccess(t('settings.saved'))
}

function onTogglePref(key: PrefKey, value: boolean) {
  prefs[key] = value
  ui.notifySuccess(t('settings.saved'))
}

function doReset() {
  store.reset()
  ui.notifySuccess(t('settings.resetDone'))
}
</script>
