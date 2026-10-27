/**
 * Voice commands: the renderer records the DJ's microphone, encodes 16 kHz mono
 * WAV and hands it here; this posts it to the local speech-to-text server set in
 * the AI settings — a whisper.cpp server (`…/inference`) or any OpenAI-compatible
 * one (`…/v1/audio/transcriptions`: faster-whisper-server, speaches, LocalAI).
 * Nothing leaves the machine unless the DJ points the setting elsewhere.
 */
import { app, ipcMain, net } from 'electron'
import { readSettings } from './ai'

const MAX_BYTES = 8 * 1024 * 1024 // ~4 minutes of 16 kHz mono

export async function transcribe(wav: ArrayBuffer): Promise<{ ok: boolean; text: string; error?: string }> {
  if (!(wav instanceof ArrayBuffer) || wav.byteLength < 44 || wav.byteLength > MAX_BYTES) return { ok: false, text: '', error: 'bad-audio' }
  const s = readSettings()
  const url = s.sttUrl
  const openAi = /\/audio\/transcriptions\/?$/.test(url)
  const form = new FormData()
  form.append('file', new Blob([wav], { type: 'audio/wav' }), 'command.wav')
  form.append('response_format', 'json')
  if (openAi) form.append('model', s.sttModel || 'whisper-1')
  else form.append('temperature', '0')
  await app.whenReady()
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 60_000)
  try {
    const res = await net.fetch(url, { method: 'POST', body: form, signal: ctl.signal })
    const body = await res.text()
    if (res.status !== 200) {
      // An HTML error page means something else answers on that port, not a speech server.
      const detail = /<html|<!doctype/i.test(body) ? '' : `: ${body.replace(/\s+/g, ' ').slice(0, 100)}`
      return { ok: false, text: '', error: res.status === 404
        ? `No speech-to-text server at ${url} (HTTP 404) — start whisper.cpp's whisper-server there, or set its URL below`
        : `Speech server at ${url} answered HTTP ${res.status}${detail}` }
    }
    let text = ''
    try { text = String(JSON.parse(body)?.text ?? '') } catch { text = body }
    text = text.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
    return text ? { ok: true, text } : { ok: false, text: '', error: 'Nothing was heard' }
  } catch (e: any) {
    return { ok: false, text: '', error: e?.name === 'AbortError' ? 'Speech server timed out' : `Speech server unreachable at ${url}` }
  } finally {
    clearTimeout(timer)
  }
}

export function registerSttIpc(): void {
  ipcMain.handle('stt:transcribe', (_e, wav: ArrayBuffer) => transcribe(wav))
}
