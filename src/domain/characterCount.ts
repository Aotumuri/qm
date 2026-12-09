// Counts characters in memo text the way essay limits are usually measured.

/** Character totals for a piece of text. */
export interface CharacterCount {
  /** Characters excluding line breaks, which essay limits rarely include. */
  characters: number
  /** Characters excluding every kind of whitespace, including full-width spaces. */
  charactersWithoutSpaces: number
}

const graphemeSegmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null

/**
 * Counts user-perceived characters, so emoji and combined marks count as one.
 *
 * @param text - The text to count.
 * @returns The number of grapheme clusters in `text`.
 */
function countGraphemes(text: string): number {
  if (!graphemeSegmenter) return Array.from(text).length

  let count = 0
  for (const _ of graphemeSegmenter.segment(text)) count += 1
  return count
}

/**
 * Counts the characters of `text`, with and without whitespace.
 *
 * @param text - Plain text, with blocks separated by line breaks.
 * @returns The character totals for `text`.
 */
export function countCharacters(text: string): CharacterCount {
  return {
    characters: countGraphemes(text.replace(/\r\n?|\n/g, '')),
    charactersWithoutSpaces: countGraphemes(text.replace(/\s/g, '')),
  }
}
