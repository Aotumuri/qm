// Tracks character counts for the whole memo and for the current text selection.
import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { Editor } from '@tiptap/core'
import { countCharacters, type CharacterCount } from '../domain/characterCount'

/** Separates blocks so paragraphs never merge into one word. */
const BLOCK_SEPARATOR = '\n'

/**
 * Keeps character counts in sync with a Tiptap editor.
 *
 * @param editor - The editor to observe; it may be created later.
 * @returns The memo total and, while text is selected, the selection total.
 */
export function useMemoCharacterCount(editor: Readonly<Ref<Editor | undefined>>) {
  const memoText = ref('')
  const selectionText = ref('')

  /** Reads the memo and selection text from the editor's current state. */
  function readEditorText(currentEditor: Editor) {
    const { doc, selection } = currentEditor.state
    memoText.value = doc.textBetween(0, doc.content.size, BLOCK_SEPARATOR)
    selectionText.value = selection.empty
      ? ''
      : doc.textBetween(selection.from, selection.to, BLOCK_SEPARATOR)
  }

  /** Handles every editor transaction, covering both edits and selection moves. */
  function handleTransaction({ editor: currentEditor }: { editor: Editor }) {
    readEditorText(currentEditor)
  }

  watch(
    editor,
    (currentEditor, previousEditor) => {
      previousEditor?.off('transaction', handleTransaction)
      if (!currentEditor) return
      currentEditor.on('transaction', handleTransaction)
      readEditorText(currentEditor)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => editor.value?.off('transaction', handleTransaction))

  /** Character totals for the whole memo body. */
  const memoCount = computed<CharacterCount>(() => countCharacters(memoText.value))

  /** Character totals for the selected text, or null when nothing is selected. */
  const selectionCount = computed<CharacterCount | null>(() =>
    selectionText.value ? countCharacters(selectionText.value) : null,
  )

  return { memoCount, selectionCount }
}
