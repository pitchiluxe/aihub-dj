import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { DESIGN_PARTS, KITS } from './designs'

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))
const page = fs.readFileSync(path.join(dir, 'DjPage.tsx'), 'utf8')
const css = ['dj-real.css', 'dj-themes.css', 'dj-skins.css', 'dj-skins-pro.css', 'dj-skins-real.css', 'dj-reference-skins.css', 'dj-rigs.css', 'dj-palettes.css', 'dj-skins-controller.css']
  .map(f => { try { return fs.readFileSync(path.join(dir, f), 'utf8') } catch { return '' } }).join('\n')
const looks = [...page.slice(page.indexOf('export const DJ_LOOKS')).split('\n]')[0].matchAll(/id: '([a-z0-9-]+)'/g)].map(m => m[1])

describe('console skins', () => {
  it('offers the six VirtualDJ-style skins alongside the originals', () => {
    for (const id of ['pro-dark', 'carbon', 'cdj', 'neon-night', 'gold-elite', 'daylight']) expect(looks).toContain(id)
  })

  it.each(['pro-dark', 'carbon', 'cdj', 'neon-night', 'gold-elite', 'daylight'])('%s styles panels, displays, buttons, knobs and platters', id => {
    for (const part of ['.dj-panel', '.dj-lcd', '.dj-tbtn', '.dj-knob', '.dj-platter']) {
      expect(css).toContain(`[data-dj-look='${id}'] ${part}`)
    }
  })

  const MORE = ['midnight-blue', 'studio-black', 'graphite', 'crimson-rack', 'emerald', 'arctic']
  it('offers six more professional looks', () => {
    for (const id of MORE) expect(looks).toContain(id)
    expect(looks.length).toBeGreaterThanOrEqual(18)
  })
  /** A rule for this look whose selector names the part (directly or inside :is(...)). */
  const styles = (id: string, part: string) => css.split('}').some(rule => {
    const sel = rule.split('{')[0]
    return sel.includes(`[data-dj-look='${id}']`) && sel.includes(part)
  })
  it.each(MORE)('%s styles panels, displays, buttons, knobs, faders, platters and the library', id => {
    for (const part of ['.dj-panel', '.dj-lcd', '.dj-tbtn', '.dj-knob', '.dj-platter', '.dj-vfader-cap', '.dj-library']) {
      expect(styles(id, part), `${id} ${part}`).toBe(true)
    }
  })
  it('the light look restyles the whole library, not just the decks', () => {
    for (const part of ['.dj-browser', '.dj-thead', '.dj-search input']) expect(styles('arctic', part), part).toBe(true)
  })

  const MATERIAL = ['walnut-hifi', 'rose-gold', 'porcelain', 'field-olive', 'tube-amp', 'concrete', 'titanium', 'mahogany', 'ocean', 'obsidian']
  it('offers ten material skins', () => {
    for (const id of MATERIAL) expect(looks).toContain(id)
    expect(looks.length).toBeGreaterThanOrEqual(28)
  })
  it.each(MATERIAL)('%s styles panels, displays, buttons, knobs, faders, platters and the library', id => {
    for (const part of ['.dj-panel', '.dj-lcd', '.dj-tbtn', '.dj-knob', '.dj-platter', '.dj-vfader-cap', '.dj-library']) {
      expect(styles(id, part), `${id} ${part}`).toBe(true)
    }
  })
  it.each(MATERIAL)('%s paints knobs by part, not by the order of circles in the SVG', id => {
    for (const part of ['.dj-knob-base', '.dj-knob-cap', '.dj-knob-ptr']) expect(styles(id, part), `${id} ${part}`).toBe(true)
  })
  it('the material skins stay off filters and blend modes (they starve the YouTube players)', () => {
    const real = fs.readFileSync(path.join(dir, 'dj-skins-real.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    expect(real).not.toMatch(/\bfilter\s*:|mix-blend-mode|backdrop-filter|animation\s*:/)
  })
  it('the light material skin restyles the whole library, not just the decks', () => {
    for (const part of ['.dj-browser', '.dj-thead', '.dj-search input']) expect(styles('porcelain', part), part).toBe(true)
  })

  const CONTROLLER = Object.keys(KITS)
  const controllerCss = fs.readFileSync(path.join(dir, 'dj-skins-controller.css'), 'utf8')
  it('offers twenty controller looks, each in the picker with its own parts and kit', () => {
    expect(CONTROLLER).toHaveLength(20)
    for (const id of CONTROLLER) {
      expect(looks).toContain(id)
      expect(DESIGN_PARTS[id], id).toBeDefined()
    }
  })
  it('controller looks are built differently, not one build in twenty colours', () => {
    const kits = Object.values(KITS)
    for (const body of ['chassis', 'modular', 'rack', 'case']) expect(kits.some(k => k.body === body), body).toBe(true)
    for (const b of ['round', 'rubber', 'pill', 'piano']) expect(kits.some(k => k.buttons === b), b).toBe(true)
    for (const a of ['rig', 'insideout', 'original']) expect(kits.some(k => k.arrange === a), a).toBe(true)
    // No two controller looks share parts AND kit.
    const builds = new Set(CONTROLLER.map(id => JSON.stringify([DESIGN_PARTS[id], KITS[id]])))
    expect(builds.size).toBe(CONTROLLER.length)
  })
  it.each(CONTROLLER)('%s has its own finish: deck colours, panel metal, displays and library', id => {
    const block = controllerCss.split(`.aihub-dj[data-dj-look='${id}'] {`)[1]?.split('}')[0] ?? ''
    for (const token of ['--dj-metal', '--skin-a', '--skin-b', '--cx-lcd-ink', '--cx-lib']) expect(block, `${id} ${token}`).toContain(token)
  })
  it('the shared controller finish paints every part of the console', () => {
    for (const part of ['.dj-panel', '.dj-lcd', '.dj-tbtn', '.dj-knob-base', '.dj-knob-cap', '.dj-knob-ptr', '.dj-platter', '.dj-vfader-cap', '.dj-library', '.dj-needle-face']) {
      expect(controllerCss.split('}').some(r => r.split('{')[0].includes('[data-dj-body]') && r.split('{')[0].includes(part)), part).toBe(true)
    }
  })
  it('controller looks stay off filters, blend modes and animation (they starve the YouTube players)', () => {
    expect(controllerCss.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/\bfilter\s*:|mix-blend-mode|backdrop-filter|animation\s*:/)
  })
  it('light controller looks restyle the whole library', () => {
    for (const id of ['white-booth', 'broadcast', 'ivory-vintage']) for (const part of ['.dj-browser', '.dj-thead', '.dj-search input']) expect(styles(id, part), `${id} ${part}`).toBe(true)
  })

  it('every listed look has styles — none silently falls back', () => {
    for (const id of looks.filter(l => l !== 'classic')) expect(css).toContain(`[data-dj-look='${id}']`)
  })
})
