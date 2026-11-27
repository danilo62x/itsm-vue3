<template>
  <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('pricing.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('pricing.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-6 lg:grid-cols-3">
      <div
        v-for="p in PLANS"
        :key="p.key"
        class="relative flex flex-col rounded-3xl border p-8"
        :class="p.featured ? 'border-brand-500 shadow-theme-lg' : 'border-themed surface-card'"
      >
        <span
          v-if="p.featured"
          class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white"
        >
          {{ t('pricing.popular') }}
        </span>
        <h3 class="text-lg font-semibold text-heading">{{ t(`pricing.plans.${p.key}.name`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`pricing.plans.${p.key}.desc`) }}</p>
        <div class="mt-6 flex items-baseline gap-1">
          <span class="text-4xl font-bold text-heading">
            {{ p.price === 0 ? t('pricing.free') : formatCurrency(p.price, locale) }}
          </span>
          <span v-if="p.price > 0" class="text-sm text-muted">{{ t('pricing.perAgent') }}</span>
        </div>
        <ul class="mt-6 flex-1 space-y-3 text-sm">
          <li v-for="f in p.features" :key="f" class="flex items-center gap-2 text-body">
            <IconBase name="check" :size="16" class="text-success-500" />
            {{ t(`pricing.plans.${p.key}.features.${f}`) }}
          </li>
        </ul>
        <RouterLink
          to="/registro"
          class="mt-8 flex h-11 items-center justify-center rounded-lg text-sm font-semibold transition"
          :class="
            p.featured
              ? 'bg-brand-500 text-white hover:bg-brand-600'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          "
        >
          {{ t('pricing.cta') }}
        </RouterLink>
      </div>
    </div>

    <div class="mx-auto mt-16 max-w-3xl">
      <h2 class="text-center text-2xl font-bold text-heading">{{ t('landing.faqTitle') }}</h2>
      <div class="mt-8 space-y-4">
        <div v-for="q in FAQ" :key="q" class="surface-card rounded-2xl border p-6">
          <h3 class="text-base font-semibold text-heading">{{ t(`pricing.faq.${q}`) }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t(`pricing.faq.${q.replace('q', 'a')}`) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(t('nav.pricing'))

const PLANS = [
  { key: 'starter', price: 0, featured: false, features: ['f1', 'f2', 'f3'] },
  { key: 'team', price: 49, featured: true, features: ['f1', 'f2', 'f3', 'f4', 'f5'] },
  { key: 'enterprise', price: 149, featured: false, features: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] },
]

const FAQ = ['q1', 'q2', 'q3']
</script>
