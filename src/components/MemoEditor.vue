<script setup lang="ts">
import { onBeforeUnmount, ref, toRaw, watch } from 'vue'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { useLocale } from '../i18n'
import { toMemoDocument } from '../domain/memoContent'
import { getCountBlockStatus, type CountBlock } from '../domain/countBlocks'
import { CountBlocksExtension, countBlocksPluginKey } from '../editor/countBlocksExtension'
import type { Memo } from '../domain/types'
import MemoFormattingToolbar from './MemoFormattingToolbar.vue'
import MemoCharacterCount from './MemoCharacterCount.vue'
import MemoCheatSheet from './MemoCheatSheet.vue'
import { useMemoCharacterCount } from '../composables/useMemoCharacterCount'

const props = defineProps<{
  memo: Memo | null
}>()

const emit = defineEmits<{
  save: [memo: Pick<Memo, 'id' | 'title' | 'content'>]
  delete: [id: string]
}>()

const { t, n, locale } = useLocale()
const title = ref(props.memo?.title ?? '')
const content = ref(toMemoDocument(props.memo?.content ?? ''))
let saveTimer: number | undefined

/** Message keys for blocks with a single target length, by status. */
const SINGLE_LABEL_KEYS = {
  under: 'countBlock.under',
  within: 'countBlock.exact',
  over: 'countBlock.over',
} as const

/** Message keys for blocks with a target range, by status. */
const RANGE_LABEL_KEYS = {
  under: 'countBlock.rangeUnder',
  within: 'countBlock.rangeWithin',
  over: 'countBlock.rangeOver',
} as const

/** Builds the localized length label for a count block, including the gap to its target. */
function formatCountBlockLabel(block: CountBlock): string {
  const count = n(block.count.characters)
  const status = getCountBlockStatus(block)
  if (status === 'none' || block.target === null) return t('countBlock.plain', { count })

  const { min, max } = block.target
  // under: gap to the minimum; within and over: gap to the maximum
  const diff = status === 'under' ? min - block.count.characters : Math.abs(max - block.count.characters)
  const values = { count, min: n(min), max: n(max), diff: n(diff) }

  if (min !== max) return t(RANGE_LABEL_KEYS[status], values)
  return t(SINGLE_LABEL_KEYS[status], values)
}

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      blockquote: false,
      bulletList: false,
      code: false,
      codeBlock: false,
      heading: { levels: [1, 2, 3] },
      horizontalRule: false,
      italic: false,
      link: false,
      orderedList: false,
      strike: false,
      underline: false,
    }),
    Placeholder.configure({ placeholder: t('memoPlaceholder') }),
    CountBlocksExtension.configure({ formatLabel: formatCountBlockLabel }),
  ],
  content: content.value,
  editorProps: {
    attributes: {
      id: 'memo-content',
      class: 'memo-content-input',
      role: 'textbox',
      'aria-label': t('memoContent'),
      'aria-multiline': 'true',
    },
  },
  onUpdate: ({ editor: currentEditor }) => {
    content.value = currentEditor.getJSON()
  },
})

const { memoCount, selectionCount } = useMemoCharacterCount(editor)

// redraw count block labels in the new language
watch(locale, () => {
  const view = editor.value?.view
  view?.dispatch(view.state.tr.setMeta(countBlocksPluginKey, true))
})

watch(
  [title, content],
  () => {
    if (!props.memo) return
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(saveNow, 350)
  },
  { flush: 'post' },
)

function saveNow() {
  if (!props.memo) return
  window.clearTimeout(saveTimer)
  saveTimer = undefined
  emit('save', {
    id: props.memo.id,
    title: title.value,
    content: structuredClone(toRaw(content.value)),
  })
}

function flushSave() {
  if (saveTimer !== undefined) saveNow()
}

onBeforeUnmount(flushSave)
window.addEventListener('pagehide', flushSave)
onBeforeUnmount(() => window.removeEventListener('pagehide', flushSave))
</script>

<template>
  <div v-if="memo" class="editor">
    <div class="editor-toolbar">
      <span class="editor-breadcrumb">{{ t('quickMemo') }}</span>
      <span class="editor-toolbar-actions">
        <MemoCheatSheet />
        <button
          class="text-button delete-memo-button"
          type="button"
          @click="emit('delete', memo.id)"
        >
          {{ t('delete') }}
        </button>
      </span>
    </div>

    <label class="visually-hidden" for="memo-title">{{ t('memoTitle') }}</label>
    <input
      id="memo-title"
      v-model="title"
      class="memo-title-input"
      name="memo-title"
      type="text"
      maxlength="160"
      :placeholder="t('untitledMemo')"
      @blur="flushSave"
    />

    <MemoFormattingToolbar v-if="editor" :editor="editor" />

    <div class="editor-meta">
      <span>{{ t('savedInBrowser') }}</span>
      <MemoCharacterCount :memo-count="memoCount" :selection-count="selectionCount" />
    </div>

    <EditorContent v-if="editor" :editor="editor" @blur="flushSave" />
  </div>

  <div v-else class="editor-empty-state">
    <span class="empty-state-icon" aria-hidden="true">✎</span>
    <h2>{{ t('welcomeTitle') }}</h2>
    <p>{{ t('welcomeMessage') }}</p>
  </div>
</template>
