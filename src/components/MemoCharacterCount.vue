<!-- Shows how many characters the memo, or the selected part of it, contains. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../i18n'
import type { CharacterCount } from '../domain/characterCount'

const props = defineProps<{
  /** Totals for the whole memo body. */
  memoCount: CharacterCount
  /** Totals for the selected text, or null when nothing is selected. */
  selectionCount: CharacterCount | null
}>()

const { t, n } = useLocale()

/** The totals currently on display: the selection takes priority over the memo. */
const shownCount = computed(() => props.selectionCount ?? props.memoCount)
</script>

<template>
  <span
    class="character-count"
    :class="{ 'is-selection': selectionCount }"
    :title="t('characterCountHelp')"
    aria-live="polite"
  >
    <span class="character-count-label">{{ selectionCount ? t('selectedCharacters') : t('memoCharacters') }}</span>
    {{ t('characterCountValue', { count: n(shownCount.characters) }) }}
    <span class="character-count-secondary">
      {{ t('characterCountWithoutSpaces', { count: n(shownCount.charactersWithoutSpaces) }) }}
    </span>
  </span>
</template>
