#!/usr/bin/env node
/**
 * 墨隙：活字改命 — cinematic clip production pipeline.
 *
 * Reads ARK credentials from ~/.dsh/.credentials.yaml into memory only.
 * NEVER prints, logs or writes API keys, bearer headers or signed media URLs.
 *
 * Commands
 *   node scripts/produce-cinema.mjs probe    # cover_river only: submit -> poll -> download -> encode -> poster -> audit
 *   node scripts/produce-cinema.mjs batch    # submit the other 10, poll all concurrently, encode as they land
 *   node scripts/produce-cinema.mjs verify   # ffprobe + size assertions, rewrite manifest.json, print table
 *   node scripts/produce-cinema.mjs sheet    # build 4x3 contact sheets of all 22 assets for visual review
 *   node scripts/produce-cinema.mjs status   # task-state summary
 *   node scripts/produce-cinema.mjs clean    # delete temporary audit jpgs
 *
 * Idempotent: valid outputs are skipped, completed task ids are reused.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT_DIR = path.join(ROOT, 'public', 'media', 'cinema')
const MASTER = path.join(ROOT, '.cinema-master')
const RAW_DIR = path.join(MASTER, 'cinema-raw')
const AUDIT_DIR = path.join(MASTER, 'cinema-audit')
const SHEET_DIR = path.join(MASTER, 'cinema-sheets')
const STATE_FILE = path.join(MASTER, 'cinema-tasks.json')
const MANIFEST = path.join(OUT_DIR, 'manifest.json')

const API = 'https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks'
const MAX_BYTES = 700 * 1024
const MIN_DURATION = 2.0
const POLL_MS = 12000

for (const d of [OUT_DIR, RAW_DIR, AUDIT_DIR, SHEET_DIR]) fs.mkdirSync(d, { recursive: true })

/* ------------------------------------------------------------------ style */

const STYLE =
  'Photoreal 35mm film still, Song dynasty China, midnight noir. Real aged wood, wet stone, rough linen, real wax candles. ' +
  'Natural film grain, restrained negative space, locked-off tripod framing, physical real motion only. ' +
  'Dark cinematic color grade of charcoal black + mineral cinnabar + old paper + muted antique gold. No modern objects.'

const NEGATIVE =
  'no text, no chinese characters, no calligraphy, no seal letters, no watermark, no subtitles, no logo, no plastic gloss, ' +
  'no smooth 3D render, no neon glow, no warped face, no morphing limbs, no extra fingers, no deformed objects, ' +
  'no camera movement, no cuts, no flicker.'

const STRENGTHEN =
  'Static locked tripod shot, no camera movement, no morphing, no human face closeup, no text. ' +
  'One single continuous unbroken frame, subject stays centred, geometry stays rigidly identical for the whole shot.'

/* ----------------------------------------------------------------- scenes */

const SCENES = [
  {
    name: 'cover_river',
    kind: 'plate',
    base:
      'Wide locked-off shot of a vast misty river at midnight in Song dynasty China, cold drizzle, layered distant mountains fading into ink-black haze. ' +
      'A single small wooden boat with one warm amber paper lantern drifts slowly; lantern light trembles on black water, fine rain rings spread on the surface, faint mist moves. ' +
      'Composition: boat small in the middle distance, huge negative space, melancholic. Five second seamless ambient motion.',
  },
  {
    name: 'act1_dark',
    kind: 'plate',
    base:
      'Interior of a shabby Song dynasty courier station at midnight. Aged cracked wooden lattice window at left with cold rain outside, dark lacquer table at right with an unlit candle, fine dust on the table, ' +
      'wet plaster wall stained and mottled, thin cold blue-grey moonlight, faint smoke drifting. No people, no hands. Background plate, the candle clearly unlit and dark.',
  },
  {
    name: 'act1_ignite',
    kind: 'evolution',
    base:
      'Interior of a shabby Song dynasty courier station at midnight, identical locked-off framing: aged cracked wooden lattice window at left with cold rain outside, dark lacquer table at right with a candle. ' +
      'The candle wick catches fire, a real warm flame grows, warm amber light physically spreads across the mottled plaster wall and the dusty table, dust motes float in the light, a thin curl of smoke. ' +
      'Cold-to-warm transformation inside one continuous shot. No people, no hands.',
  },
  {
    name: 'act2_door',
    kind: 'plate',
    base:
      'Threshold of a massive dark-lacquered Song dynasty wooden door at night, aged wood grain, heavy bronze ring handle, horizontal wooden bolt in place, cold rain and mist, faint blue moon rim light, wet stone floor. ' +
      'No people. Locked-off ominous negative space, the door closed and bolted.',
  },
  {
    name: 'act2_unbolt',
    kind: 'evolution',
    base:
      'Threshold of a massive dark-lacquered Song dynasty wooden door at night, identical locked-off framing with heavy bronze ring handle and horizontal wooden bolt. ' +
      'The heavy horizontal wooden bolt drops and swings down, the door shudders, a narrow gap opens and a thin blade of cold moonlight and rain mist cuts across the wet stone floor, dust falls from the lintel. ' +
      'Subtle physical shake of the door only. No camera movement, no people.',
  },
  {
    name: 'act3_fog',
    kind: 'plate',
    base:
      'Wide locked-off Song dynasty river ferry at night completely swallowed by thick layered fog, two bare dead pine trees and a broken stone stele on the near shore, black water, no moon, no people, ' +
      'desolate ink-wash monochrome.',
  },
  {
    name: 'act3_beacon',
    kind: 'evolution',
    base:
      'Wide locked-off Song dynasty river ferry at night, identical framing with two bare dead pine trees and a broken stone stele on the near shore. ' +
      'The fog curtains physically part to both sides, cold moon and clear river reflection appear; the dead shore wood ignites into a real bonfire, hundreds of embers rise, ' +
      'firelight ripples red-gold across the river, a distant small black boat slowly approaches through the cleared mist. No people, no camera movement.',
  },
  {
    name: 'act4_boat',
    kind: 'plate',
    base:
      'Low locked-off shot on the deck of a Song dynasty covered wooden boat in rain at night. Back view of a boatman wearing a rough straw rain cape and a wide conical hat, face completely hidden in darkness, ' +
      'a trembling gauze lantern hangs beside him, dark water and wet deck, folded blank paper and a low wooden table. No visible face, no hands closeup.',
  },
  {
    name: 'act4_reveal',
    kind: 'evolution',
    base:
      'Low locked-off shot on the deck of a Song dynasty covered boat in rain at night, identical framing: back view of a boatman in straw rain cape and wide conical hat, gauze lantern, wet deck. ' +
      'Concentric water ripples spread, the boatman hat tilts up slightly but the face stays in shadow, a sealed letter with dark red wax slowly rises from the black water into the air, ' +
      'faint warm rim light, lantern flame trembles. No face, no camera movement.',
  },
  {
    name: 'act5_storm',
    kind: 'plate',
    base:
      'Wide locked-off night river in a violent storm, black clouds pressing down, slanting rain, churning black water, one tiny lone boat with a dim lantern, distant mountain silhouette, ' +
      'deep charcoal and cinnabar-black palette, no lightning flashes.',
  },
  {
    name: 'act5_dawn',
    kind: 'evolution',
    base:
      'Wide locked-off night river in a violent storm, identical river geography with distant mountain silhouette and the lone boat. ' +
      'The storm clouds tear open, a deep crimson sun rises through gold-lit mist over the river, warm dawn light spreads across rippling water, the lone boat drifts away small into the distance, ' +
      'a few birds cross the sky. No people closeup, one continuous shot.',
  },
]

const byName = new Map(SCENES.map((s) => [s.name, s]))
const EVOLUTION = new Set(SCENES.filter((s) => s.kind === 'evolution').map((s) => s.name))

/**
 * Strengthened replacements used on the second (and only) attempt of a scene.
 * Each one targets the specific failure seen on the first take.
 */
const ALT_BASE = {
  act2_door:
    'Wide locked-off exterior threshold of a massive dark-lacquered Song dynasty wooden door at night, the door set into a thick timber gatehouse wall of cracked plaster. ' +
    'Wet uneven stone floor occupies the lower third with cold blue reflections; heavy bronze ring handle and a horizontal wooden bolt across the leaves. ' +
    'Faint blue moon rim light along the door frame edges, fine drizzle falling, mist low on the ground, deep black shadow in the left third as negative space. ' +
    'Aged wood grain and iron studs clearly readable, no people.',
  act3_fog:
    'Extremely dark monochrome river shore at midnight, Song dynasty. Pure charcoal and ink-black only, no warm or sepia tones, no brown, no beige. ' +
    'Dense cold grey fog in thin horizontal veils over black water, two bare dead pine trunks and one broken stone stele standing on the near shore, wet black rocks at the waterline. ' +
    'No boats, no lights, no moon, no people, vast empty negative space, desolate ink-wash photographic realism.',
  act4_reveal:
    'Low locked-off shot from the deck of a Song dynasty covered wooden boat in night rain, wide framing: the boatman back and shoulders fill the lower third seen from behind, ' +
    'straw rain cape and wide conical hat, a gauze lantern glowing at the right third, wet deck planks and black water beyond. ' +
    'A single sealed letter of old paper with dark red wax rises slowly and smoothly out of the black water, stopping to hover at the centre of the frame close to the boatman, ' +
    'thin warm rim light on its edge, faint concentric ripples spreading outward on the water, lantern flame trembling. Face stays in shadow, no people turning to camera.',
  act3_beacon:
    'Extremely dark monochrome river shore at midnight, Song dynasty. Charcoal and ink-black base only. ' +
    'Two bare dead pine trunks and one broken stone stele on the near shore; the fog splits into two curtains and cold moonlit river appears behind them. ' +
    'The dry shore wood catches fire and becomes a real layered bonfire, hundreds of small embers lifting into the night, firelight rippling red-gold over rippling black water, ' +
    'one distant small black boat approaching. No people, no warm sepia wash on the whole frame, fire is the only warm light.',
}

/** Take-three prompts, only for a scene that failed twice. */
const ALT_BASE2 = {
  act3_fog:
    'Very wide locked-off landscape shot, Song dynasty river ferry landing at midnight, seen from the near bank. ' +
    'Vast flat black river fills the middle third of the frame; a thick wall of layered pale grey fog sits low across the water in soft horizontal bands. ' +
    'On the near bank at the left a bare dead pine trunk, at the right a broken stone stele with a rough chipped top, both small in the frame against empty space. ' +
    'Wet black mud and flat stones along the bottom edge, no fire, no lamps, no warm light anywhere, no moon visible, no boats, no people. ' +
    'Extremely dark charcoal and ink-black monochrome with only cold grey fog as relief, fine rain, desolate and silent.',
}

function promptFor(scene, variant = 0) {
  const alt = variant >= 2 ? ALT_BASE2[scene.name] || ALT_BASE[scene.name] : ALT_BASE[scene.name]
  const base = variant > 0 && alt ? alt : scene.base
  const parts = [base, STYLE]
  if (variant > 0) parts.push(STRENGTHEN)
  parts.push(NEGATIVE)
  return parts.join(' ')
}

/* -------------------------------------------------------------- utilities */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function redact(text) {
  return String(text || '')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/https?:\/\/\S+/g, '[url]')
    .replace(/(ARK_API_KEY|api[_-]?key)["'\s:=]+[A-Za-z0-9._-]{12,}/gi, '$1 [redacted]')
    .slice(0, 400)
}

function credentials() {
  const file = path.join(os.homedir(), '.dsh', '.credentials.yaml')
  const raw = fs.readFileSync(file, 'utf8')
  const get = (name) => {
    const m = raw.match(new RegExp(`^\\s*${name}:\\s*["']?([^"'\\r\\n]+)["']?\\s*$`, 'm'))
    if (!m) throw new Error(`missing configuration entry ${name}`)
    const v = m[1].trim()
    if (!v) throw new Error(`empty configuration entry ${name}`)
    return v
  }
  return { key: get('ARK_API_KEY'), model: get('ARK_VIDEO_MODEL') }
}

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return { version: 1, scenes: {} }
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    if (!s.scenes) s.scenes = {}
    return s
  } catch {
    return { version: 1, scenes: {} }
  }
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true })
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2))
}

function ff(args) {
  return execFileSync('ffmpeg', ['-hide_banner', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 256 * 1024 * 1024,
  })
}

function probe(file) {
  const json = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], {
      maxBuffer: 16 * 1024 * 1024,
    }).toString(),
  )
  const v = (json.streams || []).find((s) => s.codec_type === 'video') || {}
  return {
    codec_name: v.codec_name,
    pix_fmt: v.pix_fmt,
    width: v.width,
    height: v.height,
    duration: Number(json.format?.duration ?? v.duration ?? 0),
    bytes: Number(json.format?.size ?? 0),
  }
}

const mp4Path = (name) => path.join(OUT_DIR, `${name}.mp4`)
const webpPath = (name) => path.join(OUT_DIR, `${name}.webp`)
const rawPath = (name) => path.join(RAW_DIR, `${name}.mp4`)

/** A finished, shippable mp4: h264 / yuv420p / >=1280 wide / >=2s / 30KB..700KB. */
function outputValid(name) {
  const f = mp4Path(name)
  if (!fs.existsSync(f)) return false
  const size = fs.statSync(f).size
  if (size < 30 * 1024 || size > MAX_BYTES) return false
  try {
    const p = probe(f)
    return p.codec_name === 'h264' && p.pix_fmt === 'yuv420p' && p.duration >= MIN_DURATION && (p.width || 0) >= 1280
  } catch {
    return false
  }
}

/* --------------------------------------------------------------- ARK calls */

function makeArk(creds) {
  const headers = { Authorization: `Bearer ${creds.key}`, 'Content-Type': 'application/json' }
  return async function ark(method, suffix, body) {
    const res = await fetch(API + suffix, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60000),
    })
    const text = await res.text()
    let data = null
    try {
      data = JSON.parse(text)
    } catch {
      /* non-json body */
    }
    if (!res.ok) {
      const msg = data?.error?.message || data?.message || text
      const err = new Error(`ARK HTTP ${res.status}: ${redact(msg)}`)
      err.status = res.status
      err.detail = String(msg || '')
      throw err
    }
    return data
  }
}

async function submitScene(ark, creds, state, scene, variant = 0) {
  const body = {
    model: creds.model,
    content: [{ type: 'text', text: promptFor(scene, variant) }],
    duration: 5,
    ratio: '16:9',
    resolution: '720p',
    generate_audio: false,
    watermark: false,
  }
  const data = await ark('POST', '', body)
  const taskId = data?.id || data?.task_id
  if (!taskId) throw new Error(`submit returned no task id (${redact(JSON.stringify(data))})`)
  const prev = state.scenes[scene.name] || {}
  state.scenes[scene.name] = {
    ...prev,
    taskId,
    status: 'submitted',
    promptVariant: variant,
    attempts: (prev.attempts || 0) + 1,
    submittedAt: new Date().toISOString(),
  }
  saveState(state)
  console.log(`[submit] ${scene.name} variant=${variant} task=${taskId}`)
  return taskId
}

async function taskStatus(ark, taskId) {
  const data = await ark('GET', '/' + encodeURIComponent(taskId))
  return { status: data?.status || 'unknown', url: data?.content?.video_url || data?.video_url || null }
}

/* -------------------------------------------------------------- processing */

function transcode(input, output) {
  // Exact client recipe. Escalating CRF until the file fits the byte budget.
  for (const crf of [24, 26, 28]) {
    ff(['-y', '-loglevel', 'error', '-i', input, '-an', '-c:v', 'libx264', '-profile:v', 'main', '-level', '3.1',
      '-pix_fmt', 'yuv420p', '-crf', String(crf), '-maxrate', '1000k', '-bufsize', '2000k',
      '-vf', 'scale=1280:-2,fps=24', '-movflags', '+faststart', output])
    const bytes = fs.statSync(output).size
    if (bytes <= MAX_BYTES) {
      console.log(`[encode] ${path.basename(output)} crf=${crf} ${bytes}B`)
      return bytes
    }
    console.log(`[encode] ${path.basename(output)} crf=${crf} ${bytes}B over budget, retrying`)
  }
  throw new Error(`${path.basename(output)} still over ${MAX_BYTES}B at crf 28`)
}

function makePoster(name) {
  // static plate -> first frame; evolution -> LAST frame (end-state poster)
  const flags = EVOLUTION.has(name) ? ['-sseof', '-0.12'] : []
  ff(['-y', '-loglevel', 'error', ...flags, '-i', mp4Path(name), '-frames:v', '1',
    '-vf', 'scale=1280:-2', '-c:v', 'libwebp', '-quality', '84', webpPath(name)])
  return fs.statSync(webpPath(name)).size
}

/** Mean luminance + inter-frame motion from a tiny grayscale decode (no deps). */
function lumaStats(file) {
  const W = 64
  const H = 36
  let buf
  try {
    buf = ff(['-v', 'error', '-i', file, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'])
  } catch {
    return null
  }
  const px = W * H
  const frames = Math.floor(buf.length / px)
  if (!frames) return null
  const means = []
  for (let f = 0; f < frames; f++) {
    let sum = 0
    const off = f * px
    for (let i = 0; i < px; i++) sum += buf[off + i]
    means.push(sum / px)
  }
  // Per-pixel frame difference: catches slow drift (boat, mist) that a
  // frame-mean delta would report as frozen. A truly static encode sits < 0.01.
  let pixDiff = 0
  for (let f = 1; f < frames; f++) {
    let d = 0
    const a = f * px
    const b = (f - 1) * px
    for (let i = 0; i < px; i++) d += Math.abs(buf[a + i] - buf[b + i])
    pixDiff += d / px
  }
  const mean = means.reduce((a, b) => a + b, 0) / means.length
  return {
    frames,
    meanLuma: +mean.toFixed(2),
    minLuma: +Math.min(...means).toFixed(2),
    maxLuma: +Math.max(...means).toFixed(2),
    motion: +(frames > 1 ? pixDiff / (frames - 1) : 0).toFixed(3),
  }
}

function auditStrip(name) {
  const src = mp4Path(name)
  const { duration } = probe(src)
  const times = [0.25, duration / 2, Math.max(0.35, duration - 0.35)]
  const parts = times.map((t, i) => {
    const out = path.join(AUDIT_DIR, `${name}_${i}.jpg`)
    ff(['-y', '-v', 'error', '-ss', t.toFixed(3), '-i', src, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '3', out])
    return out
  })
  const strip = path.join(AUDIT_DIR, `${name}_strip.jpg`)
  ff(['-y', '-v', 'error', '-i', parts[0], '-i', parts[1], '-i', parts[2],
    '-filter_complex', 'hstack=inputs=3', '-q:v', '3', strip])
  return strip
}

function processScene(name) {
  const raw = rawPath(name)
  if (!fs.existsSync(raw) || fs.statSync(raw).size < 50 * 1024) throw new Error(`${name}: raw download missing or too small`)
  const bytes = transcode(raw, mp4Path(name))
  const posterBytes = makePoster(name)
  const p = probe(mp4Path(name))
  if (p.codec_name !== 'h264') throw new Error(`${name}: codec ${p.codec_name}`)
  if (p.pix_fmt !== 'yuv420p') throw new Error(`${name}: pix_fmt ${p.pix_fmt}`)
  if (p.duration < MIN_DURATION) throw new Error(`${name}: duration ${p.duration}`)
  if ((p.width || 0) < 1280) throw new Error(`${name}: width ${p.width}`)
  if (bytes > MAX_BYTES) throw new Error(`${name}: ${bytes}B over budget`)
  const luma = lumaStats(mp4Path(name))
  if (luma) {
    if (luma.maxLuma < 12 || luma.meanLuma < 8) throw new Error(`${name}: effectively black (meanLuma ${luma.meanLuma} maxLuma ${luma.maxLuma})`)
    if (luma.motion < 0.02) throw new Error(`${name}: frozen (motion ${luma.motion})`)
  }
  const strip = auditStrip(name)
  return { name, bytes, posterBytes, probe: p, luma, strip }
}

async function download(name, url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(180000) })
  if (!res.ok) throw new Error(`download HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length < 50 * 1024) throw new Error(`download too small (${buf.length}B)`)
  fs.writeFileSync(rawPath(name), buf)
  return buf.length
}

/* ---------------------------------------------------------------- commands */

async function ensureTasks(ark, creds, state, names, variantOverride) {
  for (const name of names) {
    if (outputValid(name)) {
      console.log(`[skip] ${name} already valid`)
      continue
    }
    const entry = state.scenes[name]
    if (entry?.taskId && entry.status !== 'failed') {
      console.log(`[reuse] ${name} status=${entry.status} task=${entry.taskId}`)
      continue
    }
    const variant = variantOverride ?? (entry?.attempts ? 1 : 0)
    try {
      await submitScene(ark, creds, state, byName.get(name), variant)
    } catch (e) {
      state.scenes[name] = { ...(entry || {}), status: 'submit-failed', error: redact(e.message) }
      saveState(state)
      console.log(`[submit-fail] ${name}: ${redact(e.message)}`)
    }
    await sleep(500)
  }
}

async function pollAll(ark, state, names, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  let active = names.filter((n) => !outputValid(n))
  if (!active.length) return []
  let round = 0
  while (active.length && Date.now() < deadline) {
    round++
    const results = await Promise.all(
      active.map(async (name) => {
        const entry = state.scenes[name]
        if (!entry?.taskId) return { name, status: 'no-task' }
        try {
          const r = await taskStatus(ark, entry.taskId)
          return { name, ...r }
        } catch (e) {
          return { name, status: 'poll-error', error: redact(e.message) }
        }
      }),
    )
    for (const r of results) {
      const entry = state.scenes[r.name] || (state.scenes[r.name] = {})
      if (r.error) entry.lastError = r.error
      if (r.status && r.status !== entry.status) {
        entry.status = r.status
        entry.updatedAt = new Date().toISOString()
        saveState(state)
      }
      if (r.status === 'succeeded') {
        if (!r.url) {
          entry.status = 'no-url'
          entry.error = 'succeeded without media url'
          saveState(state)
          active = active.filter((n) => n !== r.name)
          console.log(`[fail] ${r.name}: succeeded without media url`)
          continue
        }
        try {
          const rawBytes = await download(r.name, r.url)
          entry.rawBytes = rawBytes
          entityTouch(entry)
          saveState(state)
          const info = processScene(r.name)
          entry.status = 'done'
          entry.outputBytes = info.bytes
          entry.posterBytes = info.posterBytes
          entry.luma = info.luma
          entry.probe = { codec_name: info.probe.codec_name, pix_fmt: info.probe.pix_fmt, width: info.probe.width, height: info.probe.height, duration: +info.probe.duration.toFixed(3) }
          delete entry.error
          saveState(state)
          active = active.filter((n) => n !== r.name)
          console.log(`[done] ${r.name} ${info.bytes}B poster=${info.posterBytes}B luma=${JSON.stringify(info.luma)}`)
        } catch (e) {
          entry.status = 'failed'
          entry.error = redact(e.message)
          saveState(state)
          active = active.filter((n) => n !== r.name)
          console.log(`[fail] ${r.name}: ${entry.error}`)
        }
      } else if (r.status === 'failed') {
        entry.error = 'api reported failed'
        saveState(state)
        active = active.filter((n) => n !== r.name)
        console.log(`[fail] ${r.name}: api reported failed`)
      }
    }
    if (active.length) {
      const brief = active.map((n) => `${n}:${state.scenes[n]?.status || '?'}`).join(' ')
      console.log(`[poll ${round}] waiting ${active.length} :: ${brief}`)
      await sleep(POLL_MS)
    }
  }
  return active
}

function entityTouch(entry) {
  entry.updatedAt = new Date().toISOString()
}

async function cmdProbe() {
  const { key, model } = credentials()
  console.log(`[config] model=${model}`)
  const ark = makeArk({ key, model })
  const state = loadState()
  const names = ['cover_river']
  await ensureTasks(ark, { key, model }, state, names)
  const left = await pollAll(ark, state, names, 12 * 60 * 1000)
  for (const n of names) {
    const e = state.scenes[n]
    if (outputValid(n)) {
      const info = processScene(n)
      console.log(`[probe] ${n} OK ${info.bytes}B strip=${path.basename(info.strip)}`)
    } else {
      console.log(`[probe] ${n} NOT READY status=${e?.status} error=${e?.error || 'none'}`)
    }
  }
  if (!outputValid('cover_river')) process.exitCode = 2
}

async function cmdBatch() {
  const { key, model } = credentials()
  console.log(`[config] model=${model}`)
  const ark = makeArk({ key, model })
  const state = loadState()
  const names = SCENES.map((s) => s.name).filter((n) => n !== 'cover_river')
  // cover_river must already be good; process it too if it slipped through
  if (!outputValid('cover_river')) console.log('[warn] cover_river not valid yet')
  await ensureTasks(ark, { key, model }, state, names)
  const left = await pollAll(ark, state, names, 26 * 60 * 1000)
  if (left.length) console.log(`[batch] still pending after timeout: ${left.join(' ')}`)
}

function cmdVerify() {
  const state = loadState()
  const NOTES = {
    act2_door: 'darkest plate by design; same framing as act2_unbolt so the bolt-drop reads as a continuous shot',
    act3_fog: 'take 1 rejected (bright sepia illustration look), take 2 rejected (tight shore crop did not match act3_beacon), take 3 shipped',
    act4_reveal: 'take 1 rejected (tight lantern crop, letter jumped position); take 2 re-framed to match act4_boat',
  }
  const rows = []
  for (const scene of SCENES) {
    const name = scene.name
    const mp4 = mp4Path(name)
    const webp = webpPath(name)
    const problems = []
    if (!fs.existsSync(mp4)) problems.push('missing mp4')
    if (!fs.existsSync(webp)) problems.push('missing webp')
    let p = null
    if (fs.existsSync(mp4)) {
      try {
        p = probe(mp4)
        if (p.codec_name !== 'h264') problems.push(`codec=${p.codec_name}`)
        if (p.pix_fmt !== 'yuv420p') problems.push(`pix_fmt=${p.pix_fmt}`)
        if (p.duration < MIN_DURATION) problems.push(`duration=${p.duration}`)
        if ((p.width || 0) < 1280) problems.push(`width=${p.width}`)
        if (p.bytes < 30 * 1024) problems.push(`too small ${p.bytes}B`)
        if (p.bytes > MAX_BYTES) problems.push(`over budget ${p.bytes}B`)
      } catch (e) {
        problems.push(`probe failed: ${redact(e.message)}`)
      }
    }
    const webpBytes = fs.existsSync(webp) ? fs.statSync(webp).size : 0
    const entry = state.scenes[name] || {}
    let luma = entry.luma || null
    if (p) {
      const measured = lumaStats(mp4)
      if (measured) luma = measured
      if (measured && measured.maxLuma < 12) problems.push('effectively black')
    }
    rows.push({
      name,
      kind: scene.kind,
      mp4,
      p,
      webpBytes,
      problems,
      taskId: entry.taskId || null,
      luma,
    })
  }

  const assets = rows
    .filter((r) => r.p)
    .map((r) => ({
      name: r.name,
      kind: r.kind,
      file: `${r.name}.mp4`,
      bytes: r.p.bytes,
      width: r.p.width,
      height: r.p.height,
      duration: +r.p.duration.toFixed(3),
      codec_name: r.p.codec_name,
      pix_fmt: r.p.pix_fmt,
      taskId: r.taskId,
      poster: `${r.name}.webp`,
      posterBytes: r.webpBytes,
      luma: r.luma,
      posterFrame: r.kind === 'evolution' ? 'last' : 'first',
      fallback: false,
      note: NOTES[r.name],
    }))

  const manifest = {
    generatedAt: new Date().toISOString(),
    pipeline: 'ark-text2video -> ffmpeg h264 main/3.1 1280x720p24 crf24-28 <=700KB',
    count: assets.length,
    expected: SCENES.length,
    assets,
    missing: rows.filter((r) => r.problems.length).map((r) => ({ name: r.name, problems: r.problems })),
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2))

  for (const r of rows) {
    const ok = r.problems.length === 0
    const d = r.p ? `${r.p.width}x${r.p.height} ${r.p.duration.toFixed(2)}s` : '--'
    console.log(`${ok ? 'PASS' : 'FAIL'} ${r.name.padEnd(14)} ${String(r.p?.bytes ?? 0).padStart(7)}B webp=${String(r.webpBytes).padStart(6)}B ${d} ${r.problems.join(', ')}`)
  }
  console.log(`[manifest] ${MANIFEST} (${assets.length}/${SCENES.length} assets)`)
  if (manifest.missing.length) process.exitCode = 1
}

function blackTile(out) {
  ff(['-y', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=480x270:d=1', '-frames:v', '1', '-q:v', '3', out])
  return out
}

function contactSheet(files, out) {
  const files2 = files.slice()
  while (files2.length % 3 !== 0) files2.push(null)
  const rows = []
  for (let i = 0; i < files2.length; i += 3) rows.push(files2.slice(i, i + 3))
  const rowFiles = rows.map((row, ri) => {
    const norm = row.map((f, ci) => {
      const n = path.join(SHEET_DIR, `n_${ri}_${ci}.jpg`)
      if (!f) return blackTile(n)
      ff(['-y', '-v', 'error', '-i', f, '-vf',
        'scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2:black,setsar=1', '-q:v', '3', n])
      return n
    })
    const r = path.join(SHEET_DIR, `row_${ri}.jpg`)
    ff(['-y', '-v', 'error', ...norm.flatMap((f) => ['-i', f]), '-filter_complex', `hstack=inputs=${norm.length}`, '-q:v', '3', r])
    return r
  })
  ff(['-y', '-v', 'error', ...rowFiles.flatMap((f) => ['-i', f]), '-filter_complex', `vstack=inputs=${rowFiles.length}`, '-q:v', '3', out])
  return out
}

function cmdSheet() {
  const mids = []
  const posters = []
  for (const scene of SCENES) {
    const name = scene.name
    if (!fs.existsSync(mp4Path(name))) continue
    const { duration } = probe(mp4Path(name))
    const mid = path.join(SHEET_DIR, `${name}_mid.jpg`)
    ff(['-y', '-v', 'error', '-ss', (duration / 2).toFixed(3), '-i', mp4Path(name), '-frames:v', '1', '-q:v', '3', mid])
    mids.push(mid)
    if (fs.existsSync(webpPath(name))) posters.push(webpPath(name))
  }
  const a = contactSheet(mids, path.join(SHEET_DIR, 'sheet_video_mid_4x3.jpg'))
  const b = contactSheet(posters, path.join(SHEET_DIR, 'sheet_posters_4x3.jpg'))
  console.log(`[sheet] ${a}`)
  console.log(`[sheet] ${b}`)
}

function cmdStatus() {
  const state = loadState()
  for (const scene of SCENES) {
    const e = state.scenes[scene.name] || {}
    const v = outputValid(scene.name) ? 'valid' : '-'
    console.log(`${scene.name.padEnd(14)} status=${String(e.status || 'none').padEnd(12)} valid=${v} attempts=${e.attempts || 0} out=${e.outputBytes || 0}B ${e.error ? 'err=' + e.error : ''}`)
  }
}

function cmdClean() {
  let n = 0
  for (const d of [AUDIT_DIR, SHEET_DIR]) {
    if (!fs.existsSync(d)) continue
    for (const f of fs.readdirSync(d)) {
      if (/\.(jpg|jpeg|png)$/i.test(f)) {
        fs.rmSync(path.join(d, f))
        n++
      }
    }
  }
  console.log(`[clean] removed ${n} temporary image files`)
}

async function cmdRetry() {
  const args = process.argv.slice(3)
  const vIdx = args.indexOf('--variant')
  const variant = vIdx >= 0 ? Number(args[vIdx + 1]) || 1 : 1
  const targets = args.filter((n, i) => byName.has(n) && (vIdx < 0 || i !== vIdx + 1))
  if (!targets.length) {
    console.error('usage: retry <scene> [scene ...] [--variant N]')
    process.exit(3)
  }
  const { key, model } = credentials()
  const ark = makeArk({ key, model })
  const state = loadState()
  for (const name of targets) {
    // keep the previous take outside public/ before regenerating
    if (fs.existsSync(mp4Path(name))) {
      const bdir = path.join(RAW_DIR, 'backup')
      fs.mkdirSync(bdir, { recursive: true })
      fs.copyFileSync(mp4Path(name), path.join(bdir, `${name}_v${state.scenes[name]?.promptVariant ?? 0}.mp4`))
    }
    for (const f of [mp4Path(name), webpPath(name), rawPath(name)]) if (fs.existsSync(f)) fs.rmSync(f)
    const prev = state.scenes[name] || {}
    state.scenes[name] = {
      taskId: null,
      status: 'retry-pending',
      attempts: prev.attempts || 0,
      promptVariant: variant,
      retriedAt: new Date().toISOString(),
      rejectedNote: prev.note || prev.error || 'previous take rejected on visual review',
    }
    saveState(state)
  }
  for (const name of targets) {
    try {
      await submitScene(ark, { key, model }, state, byName.get(name), variant)
    } catch (e) {
      state.scenes[name].status = 'submit-failed'
      state.scenes[name].error = redact(e.message)
      saveState(state)
      console.log(`[submit-fail] ${name}: ${redact(e.message)}`)
    }
    await sleep(600)
  }
  const left = await pollAll(ark, state, targets, 18 * 60 * 1000)
  if (left.length) console.log(`[retry] still pending: ${left.join(' ')}`)
  for (const name of targets) console.log(`${outputValid(name) ? 'PASS' : 'FAIL'} ${name}`)
}

/* -------------------------------------------------------------------- main */

const COMMANDS = {
  probe: cmdProbe,
  batch: cmdBatch,
  retry: cmdRetry,
  verify: cmdVerify,
  sheet: cmdSheet,
  status: cmdStatus,
  clean: cmdClean,
}

const cmd = process.argv[2] || 'status'
if (!COMMANDS[cmd]) {
  console.error(`unknown command "${cmd}". use: ${Object.keys(COMMANDS).join(' | ')}`)
  process.exit(3)
}
Promise.resolve()
  .then(() => COMMANDS[cmd]())
  .catch((e) => {
    console.error('[error]', redact(e?.message || e))
    process.exit(1)
  })
