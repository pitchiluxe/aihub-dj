/**
 * Console designs: what a look is BUILT from, not just how it is painted.
 *
 * Most looks restyle the same hardware. The design looks swap the hardware
 * itself — the deck can be a turntable, a CDJ-style jog wheel, a controller
 * jog with an LED ring or a screen deck with a touch strip; meters can be
 * analog needles; knobs can be chicken-head pointers or LED rings — and their
 * CSS (dj-designs.css) rearranges the console and reshapes the buttons.
 * Every look not listed here keeps the original parts.
 */
import { createContext, useContext } from 'react'

export type DeckKind = 'turntable' | 'cdj' | 'ledjog' | 'screen'
export type MeterKind = 'led' | 'needle'
export type KnobKind = 'classic' | 'chicken' | 'ledring'

export interface DesignParts { deck: DeckKind; meter: MeterKind; knob: KnobKind }

export const CLASSIC_PARTS: DesignParts = { deck: 'turntable', meter: 'led', knob: 'classic' }

export const DESIGN_PARTS: Record<string, DesignParts> = {
  'walnut-hifi': { deck: 'turntable', meter: 'needle', knob: 'chicken' },
  'tube-amp': { deck: 'turntable', meter: 'needle', knob: 'chicken' },
  'obsidian': { deck: 'cdj', meter: 'led', knob: 'ledring' },
  'ocean': { deck: 'cdj', meter: 'led', knob: 'classic' },
  'mahogany': { deck: 'cdj', meter: 'needle', knob: 'chicken' },
  'titanium': { deck: 'ledjog', meter: 'led', knob: 'ledring' },
  'rose-gold': { deck: 'ledjog', meter: 'needle', knob: 'classic' },
  'concrete': { deck: 'screen', meter: 'led', knob: 'ledring' },
  'porcelain': { deck: 'screen', meter: 'needle', knob: 'classic' },
  'field-olive': { deck: 'screen', meter: 'needle', knob: 'chicken' },
  // Controller collection (dj-skins-controller.css): each is also a kit below.
  'onyx-booth': { deck: 'cdj', meter: 'led', knob: 'ledring' },
  'white-booth': { deck: 'cdj', meter: 'needle', knob: 'classic' },
  'rgb-performance': { deck: 'ledjog', meter: 'led', knob: 'ledring' },
  'stealth-matte': { deck: 'ledjog', meter: 'needle', knob: 'chicken' },
  'touch-glass': { deck: 'screen', meter: 'led', knob: 'ledring' },
  'aurora-touch': { deck: 'screen', meter: 'led', knob: 'classic' },
  'scratch-pro': { deck: 'turntable', meter: 'led', knob: 'ledring' },
  'vinyl-lounge': { deck: 'turntable', meter: 'needle', knob: 'classic' },
  'rack-studio': { deck: 'cdj', meter: 'needle', knob: 'ledring' },
  'broadcast': { deck: 'screen', meter: 'needle', knob: 'ledring' },
  'festival-main': { deck: 'cdj', meter: 'led', knob: 'chicken' },
  'synthwave': { deck: 'ledjog', meter: 'led', knob: 'classic' },
  'brushed-steel': { deck: 'turntable', meter: 'led', knob: 'chicken' },
  'carbon-race': { deck: 'ledjog', meter: 'needle', knob: 'ledring' },
  'midnight-studio': { deck: 'screen', meter: 'led', knob: 'chicken' },
  'ivory-vintage': { deck: 'turntable', meter: 'needle', knob: 'ledring' },
  'copper-forge': { deck: 'cdj', meter: 'needle', knob: 'chicken' },
  'neon-tokyo': { deck: 'ledjog', meter: 'led', knob: 'chicken' },
  'sapphire-pro': { deck: 'cdj', meter: 'led', knob: 'classic' },
  'flight-case': { deck: 'turntable', meter: 'led', knob: 'classic' },
}

export function partsFor(look: string): DesignParts {
  return DESIGN_PARTS[look] ?? CLASSIC_PARTS
}

/**
 * How a controller-collection look is built around those parts:
 *   arrange — where the decks, pads and mixer sit (Classic layout only)
 *             rig: pads lie flat under each jog, mixer stands tall between
 *             insideout: decks outside, pads either side of the mixer
 *             original: the usual order
 *   body    — chassis: one seamless controller; modular: separate units with
 *             air between them; rack: 19-inch units on rails; case: the whole
 *             rig sits in an aluminium flight case
 *   buttons — round CDJ transport, rubber blocks, touch pills or piano keys
 *   pads    — rgb: each pad lit by its own colour; rubber; flat
 * Set as data-dj-arrange / -body / -btn / -pads on the console root.
 */
export interface Kit {
  arrange: 'rig' | 'insideout' | 'original'
  body: 'chassis' | 'modular' | 'rack' | 'case'
  buttons: 'round' | 'rubber' | 'pill' | 'piano'
  pads: 'rgb' | 'rubber' | 'flat'
}

export const KITS: Record<string, Kit> = {
  'onyx-booth': { arrange: 'rig', body: 'modular', buttons: 'round', pads: 'rubber' },
  'white-booth': { arrange: 'rig', body: 'modular', buttons: 'round', pads: 'flat' },
  'rgb-performance': { arrange: 'insideout', body: 'chassis', buttons: 'rubber', pads: 'rgb' },
  'stealth-matte': { arrange: 'insideout', body: 'modular', buttons: 'rubber', pads: 'flat' },
  'touch-glass': { arrange: 'insideout', body: 'chassis', buttons: 'pill', pads: 'flat' },
  'aurora-touch': { arrange: 'insideout', body: 'modular', buttons: 'pill', pads: 'rgb' },
  'scratch-pro': { arrange: 'original', body: 'case', buttons: 'rubber', pads: 'rgb' },
  'vinyl-lounge': { arrange: 'original', body: 'modular', buttons: 'piano', pads: 'flat' },
  'rack-studio': { arrange: 'rig', body: 'rack', buttons: 'round', pads: 'rubber' },
  'broadcast': { arrange: 'insideout', body: 'rack', buttons: 'pill', pads: 'flat' },
  'festival-main': { arrange: 'rig', body: 'modular', buttons: 'round', pads: 'rgb' },
  'synthwave': { arrange: 'insideout', body: 'chassis', buttons: 'rubber', pads: 'rgb' },
  'brushed-steel': { arrange: 'original', body: 'case', buttons: 'rubber', pads: 'rubber' },
  'carbon-race': { arrange: 'insideout', body: 'chassis', buttons: 'rubber', pads: 'rgb' },
  'midnight-studio': { arrange: 'rig', body: 'modular', buttons: 'pill', pads: 'rubber' },
  'ivory-vintage': { arrange: 'original', body: 'case', buttons: 'piano', pads: 'flat' },
  'copper-forge': { arrange: 'rig', body: 'modular', buttons: 'round', pads: 'flat' },
  'neon-tokyo': { arrange: 'insideout', body: 'chassis', buttons: 'rubber', pads: 'rgb' },
  'sapphire-pro': { arrange: 'rig', body: 'rack', buttons: 'round', pads: 'rgb' },
  'flight-case': { arrange: 'original', body: 'case', buttons: 'rubber', pads: 'rubber' },
}

export function kitFor(look: string): Kit | undefined {
  return KITS[look]
}

export const DesignContext = createContext<DesignParts>(CLASSIC_PARTS)
export const useDesign = () => useContext(DesignContext)
