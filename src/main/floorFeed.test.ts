import { describe, it, expect } from 'vitest'
import { parseFloorReading } from './floorFeed'

describe('floor feed readings', () => {
  it('takes 0..1 or percent, rejects anything else', () => {
    expect(parseFloorReading('{"energy":0.7,"source":"crowd-mic"}')).toEqual({ energy: 0.7, source: 'crowd-mic' })
    expect(parseFloorReading('{"energy":85}')).toEqual({ energy: 0.85, source: 'external' })
    expect(parseFloorReading('{"energy":-1}')).toBeNull()
    expect(parseFloorReading('{"energy":"loud"}')).toBeNull()
    expect(parseFloorReading('not json')).toBeNull()
  })
})
