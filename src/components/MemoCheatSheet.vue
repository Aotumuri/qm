<!-- Button and dialog listing the memo editor's special syntax and keyboard shortcuts. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale } from '../i18n'

/** One row of the cheat sheet: what to type and what it does. */
interface CheatSheetEntry {
  /** The text or keys to type, shown as code. */
  syntax: string
  /** Message key describing the result. */
  descriptionKey: string
}

/** A titled group of cheat sheet rows. */
interface CheatSheetSection {
  /** Message key of the section heading. */
  titleKey: string
  /** The rows in this section. */
  entries: CheatSheetEntry[]
}

const { t } = useLocale()
const dialog = ref<HTMLDialogElement | null>(null)

/** Whether shortcuts should be spelled with Apple key names. */
const isApplePlatform = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** The primary modifier key name for shortcuts on this platform. */
const modifierKey = isApplePlatform ? '⌘' : 'Ctrl'

/** The Alt key name for shortcuts on this platform. */
const altKey = isApplePlatform ? 'Option' : 'Alt'

/** Every cheat sheet section, with shortcuts spelled for this platform. */
const sections = computed<CheatSheetSection[]>(() => [
  {
    titleKey: 'cheatSheet.countSection',
    entries: [
      { syntax: '===\n…\n===', descriptionKey: 'cheatSheet.countBlock' },
      { syntax: '=== 400', descriptionKey: 'cheatSheet.countTarget' },
      { syntax: '=== 350-500', descriptionKey: 'cheatSheet.countRange' },
      { syntax: '＝＝＝ ３５０〜５００字', descriptionKey: 'cheatSheet.countFullWidth' },
      { syntax: t('cheatSheet.selectSyntax'), descriptionKey: 'cheatSheet.countSelection' },
    ],
  },
  {
    titleKey: 'cheatSheet.formatSection',
    entries: [
      { syntax: '# ', descriptionKey: 'cheatSheet.heading1' },
      { syntax: '## ', descriptionKey: 'cheatSheet.heading2' },
      { syntax: '### ', descriptionKey: 'cheatSheet.heading3' },
      { syntax: '**text**', descriptionKey: 'cheatSheet.boldSyntax' },
    ],
  },
  {
    titleKey: 'cheatSheet.shortcutSection',
    entries: [
      { syntax: `${modifierKey} + B`, descriptionKey: 'cheatSheet.boldShortcut' },
      { syntax: `${modifierKey} + ${altKey} + 1 / 2 / 3`, descriptionKey: 'cheatSheet.headingShortcut' },
      { syntax: `${modifierKey} + ${altKey} + 0`, descriptionKey: 'cheatSheet.paragraphShortcut' },
      { syntax: 'Shift + Enter', descriptionKey: 'cheatSheet.lineBreak' },
      { syntax: `${modifierKey} + Z`, descriptionKey: 'cheatSheet.undo' },
      { syntax: `${modifierKey} + Shift + Z`, descriptionKey: 'cheatSheet.redo' },
    ],
  },
])

/** Opens the cheat sheet dialog. */
function open() {
  dialog.value?.showModal()
}

/** Closes the cheat sheet dialog. */
function close() {
  dialog.value?.close()
}

/** Closes the dialog when the backdrop outside its content is clicked. */
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) close()
}
</script>

<template>
  <button class="text-button cheat-sheet-button" type="button" aria-haspopup="dialog" @click="open">
    <span aria-hidden="true">?</span> {{ t('cheatSheet.open') }}
  </button>

  <dialog ref="dialog" class="confirm-dialog cheat-sheet-dialog" aria-labelledby="cheat-sheet-title" @click="closeOnBackdrop">
    <h2 id="cheat-sheet-title">{{ t('cheatSheet.title') }}</h2>

    <section v-for="section in sections" :key="section.titleKey" class="cheat-sheet-section">
      <h3>{{ t(section.titleKey) }}</h3>
      <dl>
        <template v-for="entry in section.entries" :key="entry.descriptionKey">
          <dt><code>{{ entry.syntax }}</code></dt>
          <dd>{{ t(entry.descriptionKey) }}</dd>
        </template>
      </dl>
    </section>

    <div class="dialog-actions">
      <button class="secondary-button" type="button" autofocus @click="close">{{ t('cheatSheet.close') }}</button>
    </div>
  </dialog>
</template>
