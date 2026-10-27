/**
 * The song suggester's library database (dj-library.json), kept between runs.
 * Same pattern as the facts store: an in-memory copy, debounced asynchronous
 * writes, flushed on quit.
 */
import { app, ipcMain } from 'electron'
import fs from 'fs'
import path from 'path'
import { queryCandidates, upsertRecords, type CandidateQuery, type TrackRecord } from './dj/trackDb'

let cache: Record<string, TrackRecord> | null = null
let timer: NodeJS.Timeout | null = null
const file = () => path.join(app.getPath('userData'), 'dj-library.json')

function all(): Record<string, TrackRecord> {
  if (!cache) { try { cache = JSON.parse(fs.readFileSync(file(), 'utf8')) || {} } catch { cache = {} } }
  return cache!
}
function saveSoon(): void {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    fs.promises.mkdir(path.dirname(file()), { recursive: true })
      .then(() => fs.promises.writeFile(file(), JSON.stringify(cache)))
      .catch(() => { /* next write retries */ })
  }, 3000)
}

export function flushTrackDb(): void {
  if (!timer || !cache) return
  clearTimeout(timer); timer = null
  try { fs.writeFileSync(file(), JSON.stringify(cache)) } catch { /* best effort on quit */ }
}

export function registerTrackDbIpc(): void {
  ipcMain.handle('dj:db:upsert', (_e, records: unknown) => {
    if (!Array.isArray(records)) return { ok: false, changed: 0 }
    const { db, changed } = upsertRecords(all(), records)
    if (changed) { cache = db; saveSoon() }
    return { ok: true, changed }
  })
  ipcMain.handle('dj:db:get', (_e, ids: unknown) => {
    const store = all()
    const out: Record<string, TrackRecord> = {}
    if (Array.isArray(ids)) for (const id of ids.slice(0, 500)) if (typeof id === 'string' && store[id]) out[id] = store[id]
    return out
  })
  ipcMain.handle('dj:db:query', (_e, q: unknown) => {
    const query = q as CandidateQuery
    if (!query || typeof query.bpm !== 'number' || !(query.bpm > 30 && query.bpm < 300)) return []
    return queryCandidates(all(), query)
  })
  ipcMain.handle('dj:db:count', () => Object.keys(all()).length)
}
