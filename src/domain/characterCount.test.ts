// Tests for countCharacters.
import { describe, expect, it } from 'vitest'
import { countCharacters } from './characterCount'

describe('countCharacters', () => {
  it('returns zero for empty text', () => {
    expect(countCharacters('')).toEqual({ characters: 0, charactersWithoutSpaces: 0 })
  })

  it('ignores line breaks but keeps spaces in the main count', () => {
    expect(countCharacters('ab c\nde\r\nf')).toEqual({ characters: 7, charactersWithoutSpaces: 6 })
  })

  it('treats full-width spaces as whitespace', () => {
    expect(countCharacters('　私は学生です。')).toEqual({ characters: 8, charactersWithoutSpaces: 7 })
  })

  it('counts emoji and combined characters as one', () => {
    expect(countCharacters('👍🏽が')).toEqual({ characters: 2, charactersWithoutSpaces: 2 })
  })
})
