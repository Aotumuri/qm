// Finds "count blocks": memo sections wrapped in marker lines whose characters are counted.
import { countCharacters, type CharacterCount } from './characterCount'

/**
 * Matches a marker line: three or more "=" (half or full width), optionally followed
 * by a target length such as "400" or "400字", or a range such as "350-500" or "350〜500字".
 */
const MARKER_PATTERN =
  /^[=＝]{3,}[\s　]*(?:([0-9０-９]+)(?:[\s　]*[-~〜～－][\s　]*([0-9０-９]+))?)?[\s　]*(?:文字|字|chars?|characters?)?[\s　]*$/i

/** The length a block should have: a single number when min equals max, otherwise a range. */
export interface CountTarget {
  /** The fewest characters allowed. */
  min: number
  /** The most characters allowed. */
  max: number
}

/** A parsed marker line. */
export interface CountBlockMarker {
  /** The target written on the marker, or null when none was given. */
  target: CountTarget | null
}

/** A section of the memo between an opening marker and its closing marker. */
export interface CountBlock {
  /** Index of the opening marker line. */
  startIndex: number
  /** Index of the closing marker line, or null when the block runs to the end of the memo. */
  endIndex: number | null
  /** The target from either marker, or null when none was given. */
  target: CountTarget | null
  /** Character totals of the lines between the markers. */
  count: CharacterCount
}

/** How a block's length compares with its target. */
export type CountBlockStatus = 'none' | 'under' | 'within' | 'over'

/**
 * Converts full-width digits to ASCII digits.
 *
 * @param digits - Digits that may be full width.
 * @returns The same digits in ASCII.
 */
function toAsciiDigits(digits: string): string {
  return digits.replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
}

/**
 * Parses one line as a count block marker.
 *
 * @param line - The text of a single memo line.
 * @returns The marker, or null when the line is not a marker.
 */
export function parseCountBlockMarker(line: string): CountBlockMarker | null {
  const match = MARKER_PATTERN.exec(line.trim())
  if (!match) return null

  if (!match[1]) return { target: null }

  const first = Number(toAsciiDigits(match[1]))
  const second = match[2] ? Number(toAsciiDigits(match[2])) : first
  const target = { min: Math.min(first, second), max: Math.max(first, second) }
  return { target: target.max > 0 ? target : null }
}

/**
 * Pairs marker lines into count blocks: the first marker opens a block, the next closes it.
 *
 * @param lines - The memo's lines (top-level blocks) in order.
 * @returns Every count block, in order of appearance.
 */
export function findCountBlocks(lines: readonly string[]): CountBlock[] {
  const blocks: CountBlock[] = []
  let opening: { index: number; marker: CountBlockMarker } | null = null

  for (const [index, line] of lines.entries()) {
    const marker = parseCountBlockMarker(line)
    if (!marker) continue

    // an unpaired marker opens a new block...
    if (!opening) {
      opening = { index, marker }
      continue
    }

    // ...and the next one closes it
    blocks.push(createBlock(lines, opening.index, index, opening.marker.target ?? marker.target))
    opening = null
  }

  // an unclosed block runs to the end of the memo
  if (opening) blocks.push(createBlock(lines, opening.index, null, opening.marker.target))

  return blocks
}

/**
 * Builds a count block from its marker positions.
 *
 * @param lines - The memo's lines.
 * @param startIndex - Index of the opening marker.
 * @param endIndex - Index of the closing marker, or null for the end of the memo.
 * @param target - The block's target.
 * @returns The counted block.
 */
function createBlock(
  lines: readonly string[],
  startIndex: number,
  endIndex: number | null,
  target: CountTarget | null,
): CountBlock {
  const body = lines.slice(startIndex + 1, endIndex ?? lines.length).join('\n')
  return { startIndex, endIndex, target, count: countCharacters(body) }
}

/**
 * Compares a block's length with its target.
 *
 * @param block - The block to check.
 * @returns Whether the block has no target, is below its minimum, within its target or above its maximum.
 */
export function getCountBlockStatus(block: Pick<CountBlock, 'target' | 'count'>): CountBlockStatus {
  if (block.target === null) return 'none'
  if (block.count.characters < block.target.min) return 'under'
  return block.count.characters > block.target.max ? 'over' : 'within'
}
