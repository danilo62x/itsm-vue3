<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[80] flex" @click.self="emit('close')">
      <div
        class="absolute inset-0 bg-gray-900/50"
        :class="side === 'right' ? 'order-1' : 'order-2'"
        @click="emit('close')"
      />
      <div
        class="surface-card relative flex h-full w-full flex-col border shadow-theme-xl"
        :class="[width, side === 'right' ? 'order-2 ml-auto' : 'order-1 mr-auto']"
      >
        <header class="flex items-center justify-between border-b border-themed px-5 py-4">
          <h3 v-if="title" class="text-base font-semibold text-heading">{{ title }}</h3>
          <button
            type="button"
            aria-label="Fechar"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            @click="emit('close')"
          >
            <IconBase name="x" :size="20" />
          </button>
        </header>
        <div class="flex-1 overflow-y-auto px-5 py-5"><slot /></div>
        <footer v-if="$slots.footer" class="border-t border-themed px-5 py-3"><slot name="footer" /></footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { watch, onUnmounted } from 'vue'
import IconBase from './IconBase.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    side?: 'right' | 'left'
    width?: string
  }>(),
  { side: 'right', width: 'max-w-md' }
)

const emit = defineEmits<{ (e: 'close'): void }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKey)
    } else {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }
)

onUnmounted(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKey)
})
</script>
