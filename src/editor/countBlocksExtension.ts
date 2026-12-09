// Tiptap extension that highlights count blocks and shows each block's length beside its opening marker.
import { Extension } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { findCountBlocks, getCountBlockStatus, type CountBlock } from '../domain/countBlocks'

/** Options for {@link CountBlocksExtension}. */
export interface CountBlocksOptions {
  /** Builds the label shown beside a block's opening marker. */
  formatLabel: (block: CountBlock) => string
}

/** Identifies the plugin, and the transaction meta that asks it to redraw labels. */
export const countBlocksPluginKey = new PluginKey<DecorationSet>('countBlocks')

/**
 * Builds the decorations that mark count block lines and show their lengths.
 *
 * @param doc - The editor document.
 * @param formatLabel - Builds the label for a block.
 * @returns The decorations for every count block in `doc`.
 */
function createDecorations(doc: ProseMirrorNode, formatLabel: CountBlocksOptions['formatLabel']): DecorationSet {
  const lines: string[] = []
  const ranges: { from: number; to: number }[] = []

  // collect each top-level block's text and position
  doc.forEach((node, offset) => {
    lines.push(node.textContent)
    ranges.push({ from: offset, to: offset + node.nodeSize })
  })

  const decorations: Decoration[] = []

  for (const block of findCountBlocks(lines)) {
    const status = getCountBlockStatus(block)
    const lastBodyIndex = (block.endIndex ?? lines.length) - 1

    // the markers themselves
    for (const index of [block.startIndex, block.endIndex]) {
      if (index === null) continue
      decorations.push(Decoration.node(ranges[index].from, ranges[index].to, { class: 'count-block-marker' }))
    }

    // the counted lines
    for (let index = block.startIndex + 1; index <= lastBodyIndex; index += 1) {
      decorations.push(Decoration.node(ranges[index].from, ranges[index].to, { class: 'count-block-body' }))
    }

    // the length label at the end of the opening marker
    const label = document.createElement('span')
    label.className = `count-block-label is-${status}`
    label.contentEditable = 'false'
    label.textContent = formatLabel(block)
    decorations.push(
      Decoration.widget(ranges[block.startIndex].to - 1, label, {
        side: 1,
        ignoreSelection: true,
        key: `${block.startIndex}:${status}:${label.textContent}`,
      }),
    )
  }

  return DecorationSet.create(doc, decorations)
}

/** Highlights sections wrapped in "===" marker lines and shows their character counts. */
export const CountBlocksExtension = Extension.create<CountBlocksOptions>({
  name: 'countBlocks',

  addOptions() {
    return { formatLabel: (block) => String(block.count.characters) }
  },

  addProseMirrorPlugins() {
    const { formatLabel } = this.options
    // redrawing labels mid-composition makes IMEs commit the raw keystroke (e.g. "s" + "えかい")
    let isComposing = false

    return [
      new Plugin<DecorationSet>({
        key: countBlocksPluginKey,
        state: {
          init: (_, state) => createDecorations(state.doc, formatLabel),
          apply: (transaction, previous) => {
            if (isComposing) return previous.map(transaction.mapping, transaction.doc)
            return transaction.docChanged || transaction.getMeta(countBlocksPluginKey)
              ? createDecorations(transaction.doc, formatLabel)
              : previous
          },
        },
        props: {
          decorations: (state) => countBlocksPluginKey.getState(state),
          handleDOMEvents: {
            compositionstart: () => {
              isComposing = true
              return false
            },
            compositionend: (view) => {
              isComposing = false
              // recount once the IME has handed over its final text
              window.setTimeout(() => {
                if (!view.isDestroyed) view.dispatch(view.state.tr.setMeta(countBlocksPluginKey, true))
              })
              return false
            },
          },
        },
      }),
    ]
  },
})
