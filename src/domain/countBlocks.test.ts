// Tests for count block marker parsing and pairing.
import { describe, expect, it } from 'vitest'
import { findCountBlocks, getCountBlockStatus, parseCountBlockMarker } from './countBlocks'

describe('parseCountBlockMarker', () => {
  it('accepts plain and full-width markers with optional targets', () => {
    expect(parseCountBlockMarker('===')).toEqual({ target: null })
    expect(parseCountBlockMarker('=== 400')).toEqual({ target: { min: 400, max: 400 } })
    expect(parseCountBlockMarker('＝＝＝　４００字')).toEqual({ target: { min: 400, max: 400 } })
    expect(parseCountBlockMarker('===== 800 chars')).toEqual({ target: { min: 800, max: 800 } })
  })

  it('accepts ranges with various separators and orders them', () => {
    expect(parseCountBlockMarker('=== 350-500')).toEqual({ target: { min: 350, max: 500 } })
    expect(parseCountBlockMarker('＝＝＝ ３５０〜５００字')).toEqual({ target: { min: 350, max: 500 } })
    expect(parseCountBlockMarker('=== 500 ~ 350')).toEqual({ target: { min: 350, max: 500 } })
  })

  it('rejects ordinary lines', () => {
    expect(parseCountBlockMarker('==')).toBeNull()
    expect(parseCountBlockMarker('=== note')).toBeNull()
    expect(parseCountBlockMarker('a === 400')).toBeNull()
    expect(parseCountBlockMarker('=== 350-')).toBeNull()
  })
})

describe('findCountBlocks', () => {
  it('counts only the lines between paired markers', () => {
    const blocks = findCountBlocks(['memo', '=== 10', 'ab c', 'de', '===', 'tail'])
    expect(blocks).toEqual([
      { startIndex: 1, endIndex: 4, target: { min: 10, max: 10 }, count: { characters: 6, charactersWithoutSpaces: 5 } },
    ])
  })

  it('takes the target from the closing marker and lets an unclosed block run to the end', () => {
    const blocks = findCountBlocks(['===', 'abc', '=== 5', '===', 'xy'])
    expect(blocks.map(({ startIndex, endIndex, target, count }) => [startIndex, endIndex, target?.max ?? null, count.characters])).toEqual([
      [0, 2, 5, 3],
      [3, null, null, 2],
    ])
  })
})

describe('getCountBlockStatus', () => {
  const count = (characters: number) => ({ characters, charactersWithoutSpaces: characters })

  it('compares the length with a single target', () => {
    const target = { min: 5, max: 5 }
    expect(getCountBlockStatus({ target: null, count: count(3) })).toBe('none')
    expect(getCountBlockStatus({ target, count: count(3) })).toBe('under')
    expect(getCountBlockStatus({ target, count: count(5) })).toBe('within')
    expect(getCountBlockStatus({ target, count: count(6) })).toBe('over')
  })

  it('compares the length with a range', () => {
    const target = { min: 350, max: 500 }
    expect(getCountBlockStatus({ target, count: count(349) })).toBe('under')
    expect(getCountBlockStatus({ target, count: count(350) })).toBe('within')
    expect(getCountBlockStatus({ target, count: count(500) })).toBe('within')
    expect(getCountBlockStatus({ target, count: count(501) })).toBe('over')
  })
})
