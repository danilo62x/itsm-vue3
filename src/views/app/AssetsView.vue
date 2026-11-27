<template>
  <div>
    <PageHeader
      :title="t('assets.title')"
      :subtitle="t('assets.subtitle')"
      :crumbs="[{ label: t('appNav.dashboard'), href: '/app' }, { label: t('assets.title') }]"
    >
      <template #action>
        <button
          type="button"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openCreate"
        >
          <IconBase name="plus" :size="16" /> {{ t('assets.new') }}
        </button>
      </template>
    </PageHeader>

    <FilterBar />

    <DataTable :columns="columns" :data="rows" :page-size="10" :searchable="false" />

    <AssetDrawer :asset="selected" @close="selected = null" @edit="openEdit" />

    <ModalBase
      v-model="modalOpen"
      :title="editing ? t('assets.editTitle') : t('assets.newTitle')"
      size="lg"
    >
      <Form :key="formKey" :validation-schema="schema" :initial-values="initialValues" class="space-y-4" @submit="onSubmit">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField name="tag" :label="t('assets.columns.tag')" placeholder="NB-0099" />
          <FormField name="name" :label="t('assets.columns.asset')" :placeholder="t('assets.namePlaceholder')" />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField name="type" as="select" :label="t('assets.columns.type')">
            <option v-for="ty in ASSET_TYPES" :key="ty" :value="ty">{{ t(`assetTypes.${ty}`) }}</option>
          </FormField>
          <FormField name="status" as="select" :label="t('assets.columns.status')">
            <option v-for="s in ASSET_STATUSES" :key="s" :value="s">{{ t(`assetStatuses.${s}`) }}</option>
          </FormField>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField name="manufacturer" :label="t('assets.manufacturer')" placeholder="Dell" />
          <FormField name="model" :label="t('assets.model')" placeholder="Latitude 5440" />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField name="department" as="select" :label="t('assets.columns.department')">
            <option v-for="d in DEPARTMENTS" :key="d.id" :value="d.id">{{ t(`departments.${d.nameKey}`) }}</option>
          </FormField>
          <FormField name="owner" as="select" :label="t('assets.columns.owner')">
            <option value="">{{ t('assets.noOwner') }}</option>
            <option v-for="o in TEAM_MEMBERS" :key="o" :value="o">{{ o }}</option>
          </FormField>
          <FormField name="cost" type="number" :label="t('assets.columns.cost')" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="modalOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ editing ? t('common.save') : t('assets.create') }}
          </button>
        </div>
      </Form>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useItsmStore, type NewAssetInput } from '@/stores/itsm'
import { useUiStore } from '@/stores/ui'
import { filterAssets } from '@/data/query'
import { getDepartment, ASSET_STATUSES, ASSET_TYPES, DEPARTMENTS, TEAM_MEMBERS } from '@/data/catalog'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FilterBar from '@/components/itsm/FilterBar.vue'
import AssetTypeIcon from '@/components/itsm/AssetTypeIcon.vue'
import StatusPill from '@/components/itsm/StatusPill.vue'
import AssetDrawer from '@/components/itsm/AssetDrawer.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Asset } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('assets.title'))

const store = useItsmStore()
const ui = useUiStore()

const selected = ref<Asset | null>(null)
const modalOpen = ref(false)
const editing = ref<Asset | null>(null)
const formKey = ref(0)

const rows = computed(() => filterAssets(store.assets, store.assetFilters))

const columns = computed<ColumnDef<Asset, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('assets.columns.asset'),
    cell: ({ row }) => {
      const a = row.original
      return h('div', { class: 'flex items-center gap-3' }, [
        h(AssetTypeIcon, { type: a.type, boxed: true }),
        h('div', {}, [
          h('p', { class: 'font-medium text-heading' }, a.name),
          h('p', { class: 'text-xs text-muted' }, `${a.tag} · ${a.manufacturer}`),
        ]),
      ])
    },
  },
  {
    accessorKey: 'type',
    header: t('assets.columns.type'),
    cell: ({ getValue }) => t(`assetTypes.${getValue() as string}`),
  },
  {
    accessorKey: 'status',
    header: t('assets.columns.status'),
    cell: ({ getValue }) => h(StatusPill, { status: getValue() as Asset['status'] }),
  },
  {
    accessorKey: 'owner',
    header: t('assets.columns.owner'),
    cell: ({ getValue }) => (getValue() as string) ?? '—',
  },
  {
    accessorKey: 'department',
    header: t('assets.columns.department'),
    cell: ({ getValue }) => t(`departments.${getDepartment(getValue() as string).nameKey}`),
  },
  {
    accessorKey: 'cost',
    header: t('assets.columns.cost'),
    cell: ({ getValue }) => formatCurrency(getValue() as number, locale.value),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: ({ row }) =>
      h(
        'button',
        {
          type: 'button',
          class: 'inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700',
          onClick: () => (selected.value = row.original),
        },
        [t('common.details'), h(IconBase, { name: 'chevron-right', size: 14 })]
      ),
  },
])

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      tag: yup.string().required(t('assets.errors.tag')),
      name: yup.string().required(t('assets.errors.name')),
      cost: yup.number().min(0, t('assets.errors.cost')).required(t('assets.errors.cost')),
    })
  )
)

const initialValues = computed<Record<string, any>>(() =>
  editing.value
    ? {
        tag: editing.value.tag,
        name: editing.value.name,
        type: editing.value.type,
        status: editing.value.status,
        owner: editing.value.owner ?? '',
        department: editing.value.department,
        manufacturer: editing.value.manufacturer,
        model: editing.value.model,
        cost: editing.value.cost,
      }
    : {
        tag: '',
        name: '',
        type: 'notebook',
        status: 'estoque',
        owner: '',
        department: DEPARTMENTS[0].id,
        manufacturer: '',
        model: '',
        cost: 0,
      }
)

function openCreate() {
  editing.value = null
  formKey.value++
  modalOpen.value = true
}

function openEdit(asset: Asset) {
  editing.value = asset
  selected.value = null
  formKey.value++
  modalOpen.value = true
}

function onSubmit(values: Record<string, any>) {
  const payload: NewAssetInput = {
    tag: values.tag,
    name: values.name,
    type: values.type,
    status: values.status,
    manufacturer: values.manufacturer,
    model: values.model,
    department: values.department,
    cost: Number(values.cost),
    owner: values.owner ? values.owner : null,
  }
  if (editing.value) {
    store.updateAsset(editing.value.id, payload)
    ui.notifySuccess(t('assets.updated'))
  } else {
    store.addAsset(payload)
    ui.notifySuccess(t('assets.created'))
  }
  modalOpen.value = false
}
</script>
