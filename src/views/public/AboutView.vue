<template>
  <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('about.title') }}</h1>
      <p class="mt-4 text-lg text-muted">{{ t('about.subtitle') }}</p>
    </div>

    <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div v-for="s in STATS" :key="s.key" class="surface-card rounded-2xl border p-5 text-center">
        <p class="text-2xl font-bold text-heading sm:text-3xl">{{ s.value }}</p>
        <p class="mt-1 text-xs text-muted">{{ t(`about.stats.${s.key}`) }}</p>
      </div>
    </div>

    <div class="surface-card mt-12 rounded-2xl border p-8">
      <h2 class="text-xl font-semibold text-heading">{{ t('about.missionTitle') }}</h2>
      <p class="mt-3 text-sm leading-relaxed text-muted">{{ t('about.missionBody') }}</p>
    </div>

    <div class="mt-12 grid gap-6 sm:grid-cols-3">
      <div v-for="v in VALUES" :key="v.key" class="surface-card rounded-2xl border p-6">
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="v.icon" :size="24" />
        </span>
        <h3 class="mt-5 text-lg font-semibold text-heading">{{ t(`about.values.${v.key}.title`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`about.values.${v.key}.desc`) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(t('nav.about'))

const VALUES = [
  { icon: 'shield-check', key: 'reliability' },
  { icon: 'zap', key: 'speed' },
  { icon: 'users', key: 'people' },
]

const STATS = [
  { value: '2015', key: 'founded' },
  { value: '600+', key: 'customers' },
  { value: '4.500+', key: 'assets' },
  { value: '30', key: 'countries' },
]
</script>
