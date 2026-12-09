// Tests for count block marker parsing and pairing.
import { describe, expect, it } from 'vitest'
import { findCountBlocks, getCountBlockStatus, parseCountBlockMarker } from './countBlocks'

describe('parseCountBlockMarker', () => {
  it('accepts plain and full-width markers with optional targets', () => {
    expect(parseCountBlockMarker('===')).toEqual({ target: null })
    expect(parseCountBlockMarker('=== 400')).toEqual({ target: 400 })
    expect(parseCountBlockMarker('＝＝＝　４００字')).toEqual({ target: 400 })
    expect(parseCountBlockMarker('===== 800 chars')).toEqual({ target: 800 })
  })

  it('rejects ordinary lines', () => {
    expect(parseCountBlockMarker('==')).toBeNull()
    expect(parseCountBlockMarker('=== note')).toBeNull()
    expect(parseCountBlockMarker('a === 400')).toBeNull()
  })
})

describe('findCountBlocks', () => {
  it('counts only the lines between paired markers', () => {
    const blocks = findCountBlocks(['memo', '=== 10', 'ab c', 'de', '===', 'tail'])
    expect(blocks).toEqual([
      { startIndex: 1, endIndex: 4, target: 10, count: { characters: 6, charactersWithoutSpaces: 5 } },
    ])
  })

  it('takes the target from the closing marker and lets an unclosed block run to the end', () => {
    const blocks = findCountBlocks(['===', 'abc', '=== 5', '===', 'xy'])
    expect(blocks.map(({ startIndex, endIndex, target, count }) => [startIndex, endIndex, target, count.characters])).toEqual([
      [0, 2, 5, 3],
      [3, null, null, 2],
    ])
  })
})

describe('getCountBlockStatus', () => {
  const count = (characters: number) => ({ characters, charactersWithoutSpaces: characters })

  it('compares the length with the target', () => {
    expect(getCountBlockStatus({ target: null, count: count(3) })).toBe('none')
    expect(getCountBlockStatus({ target: 5, count: count(3) })).toBe('under')
    expect(getCountBlockStatus({ target: 5, count: count(5) })).toBe('exact')
    expect(getCountBlockStatus({ target: 5, count: count(6) })).toBe('over')
  })
})
