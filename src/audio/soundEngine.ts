/** 东方声景：纯 Web Audio，无采样。全通道经压缩器，增益变化 ≥20ms。 */
export type SoundCue =
  | 'pick' | 'split' | 'merge' | 'place' | 'flip' | 'ui' | 'candle' | 'bolt'
  | 'fog' | 'fire' | 'oar' | 'stone' | 'tear' | 'seal' | 'dawn' | 'abyss'
  | 'paper' | 'bell' | 'hitstop'

type Scene = 'cover' | 'ink' | 'zhu' | 'finale' | 'silent'
const P = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392]
const MIN = 0.0001

class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private out: GainNode | null = null
  private noise: AudioBuffer | null = null
  private bed: { gain: GainNode; nodes: AudioScheduledSourceNode[]; timer: number | null } | null = null
  private scene: Scene = 'silent'
  private muted = false
  private step = 0
  private bound = false
  private gone = false

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === 'running'
  }

  unlock(): void {
    if (this.gone) return
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext
        if (!Ctor) return
        const ctx = new Ctor({ latencyHint: 'interactive' })
        const comp = ctx.createDynamicsCompressor()
        comp.threshold.value = -18
        comp.knee.value = 18
        comp.ratio.value = 5
        comp.attack.value = 0.003
        comp.release.value = 0.24
        const master = ctx.createGain()
        master.gain.value = this.muted ? MIN : 0.5
        const out = ctx.createGain()
        out.gain.value = 0.9
        out.connect(comp)
        const shelf = ctx.createBiquadFilter()
        shelf.type = 'highshelf'
        shelf.frequency.value = 6500
        shelf.gain.value = -3.5
        comp.connect(shelf)
        shelf.connect(master)
        master.connect(ctx.destination)
        this.ctx = ctx
        this.master = master
        this.out = out
        this.noise = this.makeNoise(ctx)
        this.bind()
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
      this.startBed(this.scene === 'silent' ? 'cover' : this.scene, 0.4)
    } catch {
      /* 静默降级 */
    }
  }

  setMuted(m: boolean): void {
    this.muted = m
    if (!this.ctx || !this.master) return
    const t = this.ctx.currentTime
    const g = this.master.gain
    g.cancelScheduledValues(t)
    g.setValueAtTime(Math.max(g.value, MIN), t)
    g.exponentialRampToValueAtTime(m ? MIN : 0.5, t + 0.05)
  }

  isMuted(): boolean {
    return this.muted
  }

  setScene(scene: Scene): void {
    if (scene === this.scene) {
      if (this.ctx && !this.bed && scene !== 'silent') this.startBed(scene, 0.4)
      return
    }
    const old = this.scene
    this.scene = scene
    if (!this.ctx) return
    if (scene === 'silent') {
      this.stopBed(0.8)
      return
    }
    const fade =
      (old === 'ink' && scene === 'zhu') || (old === 'zhu' && scene === 'ink') ? 0.25 : 0.55
    this.stopBed(fade)
    this.startBed(scene, fade)
  }

  cue(name: SoundCue, opts?: { pan?: number; intensity?: number }): void {
    if (!this.ctx || !this.out || this.muted) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const out = this.pan(opts?.pan ?? 0)
    const k = Math.max(0.3, Math.min(1.5, opts?.intensity ?? 1))
    const tone = (f: number, d: number, type: OscillatorType, g: number, end = f, at = 0.006) =>
      this.tone(out, f, end, d, type, g * k, t, at)
    const noise = (d: number, type: BiquadFilterType, f: number, g: number, q = 0.8) =>
      this.burst(out, d, type, f, g * k, q, t)
    const sweep = (d: number, a: number, b: number, g: number) => this.sweep(out, d, a, b, g * k, t)
    switch (name) {
      case 'pick': tone(1720, 0.09, 'triangle', 0.05, 1380, 0.003); tone(430, 0.12, 'sine', 0.025, 360, 0.003); break
      case 'split': noise(0.09, 'bandpass', 1600, 0.11, 1.4); tone(196, 0.55, 'triangle', 0.055, 192, 0.002); noise(0.16, 'highpass', 3200, 0.022); break
      case 'merge': [523.25, 784.88, 1174.66].forEach((f, i) => tone(f * (1 + i * 0.0017), 1.6 - i * 0.2, 'sine', 0.05 / (i + 1), f, 0.006)); tone(130.81, 0.9, 'sine', 0.035, 128, 0.01); break
      case 'place': tone(150, 0.18, 'sine', 0.07, 72, 0.003); noise(0.14, 'highpass', 2400, 0.035); break
      case 'flip': sweep(0.34, 280, 3600, 0.055); tone(720, 0.22, 'sine', 0.02, 510, 0.01); break
      case 'ui': tone(980, 0.035, 'triangle', 0.018, 900, 0.002); break
      case 'candle': tone(280, 0.09, 'sine', 0.035, 190, 0.002); noise(0.08, 'bandpass', 900, 0.04, 1.2); break
      case 'bolt': tone(96, 0.55, 'sine', 0.13, 44, 0.002); noise(0.2, 'lowpass', 380, 0.1, 0.5); noise(0.08, 'bandpass', 1800, 0.05, 1.2); break
      case 'fog': sweep(0.95, 480, 160, 0.05); break
      case 'fire': for (let i = 0; i < 7; i++) this.burst(out, 0.04, 'highpass', 1900 + i * 300, 0.032, 0.7, t + i * 0.035); break
      case 'oar': sweep(0.55, 900, 240, 0.055); tone(330, 0.16, 'sine', 0.02, 210, 0.02); break
      case 'stone': noise(0.16, 'bandpass', 2400, 0.1, 1.3); tone(120, 0.4, 'sine', 0.08, 48, 0.002); noise(0.36, 'highpass', 3200, 0.03); break
      case 'tear': tone(1280, 0.28, 'sine', 0.045, 360, 0.002); tone(760, 0.4, 'sine', 0.02, 240, 0.02); break
      case 'seal': tone(64, 0.8, 'sine', 0.16, 28, 0.002); noise(0.22, 'bandpass', 1800, 0.12, 1.1); for (let i = 0; i < 8; i++) this.burst(out, 0.05, 'highpass', 2200 + i * 260, 0.026, 0.7, t + 0.08 + i * 0.035); break
      case 'dawn': [392, 587.33, 783.99, 1174.66].forEach((f, i) => tone(f, 2.8 - i * 0.35, 'sine', 0.045 / (i + 1), f, 0.02)); tone(98, 2.4, 'sine', 0.03, 96, 0.05); break
      case 'abyss': sweep(1.3, 700, 100, 0.06); tone(110, 1.1, 'sine', 0.06, 42, 0.03); break
      case 'paper': noise(0.15, 'highpass', 2900, 0.028); break
      case 'bell': [220, 330, 440, 880].forEach((f, i) => tone(f * 1.001, 3.2 - i * 0.4, 'sine', 0.035 / (i + 1), f, 0.01)); break
      case 'hitstop': tone(84, 0.1, 'sine', 0.18, 20, 0.001); noise(0.07, 'lowpass', 220, 0.12, 0.5); break
    }
  }

  dispose(): void {
    this.gone = true
    this.stopBed(0.05)
    if (this.ctx) {
      const ctx = this.ctx
      this.ctx = null
      this.master = null
      this.out = null
      this.noise = null
      void ctx.close().catch(() => {})
    }
  }

  private bind(): void {
    if (this.bound) return
    this.bound = true
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return
      if (document.hidden) void this.ctx.suspend().catch(() => {})
      else if (this.scene !== 'silent') void this.ctx.resume().catch(() => {})
    })
    window.addEventListener('pagehide', (e) => {
      if (e.persisted) {
        if (this.ctx) void this.ctx.suspend().catch(() => {})
      } else {
        this.dispose()
      }
    })
    window.addEventListener('pageshow', (e) => {
      if (e.persisted && this.ctx && this.scene !== 'silent' && !document.hidden) {
        void this.ctx.resume().catch(() => {})
      }
    })
  }

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 2)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      let last = 0
      for (let i = 0; i < len; i++) {
        last = last * 0.965 + (Math.random() * 2 - 1) * 0.035
        d[i] = last * 4.5
      }
    }
    return buf
  }

  private pan(v: number): AudioNode {
    const ctx = this.ctx as AudioContext
    const out = this.out as GainNode
    if (Math.abs(v) < 0.001 || !('createStereoPanner' in ctx)) return out
    const p = ctx.createStereoPanner()
    p.pan.value = Math.max(-1, Math.min(1, v))
    p.connect(out)
    window.setTimeout(() => {
      try { p.disconnect() } catch { /* noop */ }
    }, 3600)
    return p
  }

  private tone(o: AudioNode, f: number, end: number, d: number, type: OscillatorType, g: number, t: number, at = 0.008): void {
    const ctx = this.ctx as AudioContext
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 5200
    osc.type = type
    osc.frequency.setValueAtTime(Math.max(20, f), t)
    if (end !== f) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + d)
    const attack = Math.min(d * 0.45, Math.min(0.05, Math.max(0.02, at)))
    amp.gain.setValueAtTime(MIN, t)
    amp.gain.exponentialRampToValueAtTime(Math.max(MIN, g), t + attack)
    amp.gain.exponentialRampToValueAtTime(MIN, t + Math.max(d, attack + 0.01))
    osc.connect(lp)
    lp.connect(amp)
    amp.connect(o)
    osc.start(t)
    osc.stop(t + d + 0.03)
  }

  private burst(o: AudioNode, d: number, type: BiquadFilterType, f: number, g: number, q: number, t: number): void {
    const ctx = this.ctx as AudioContext
    if (!this.noise) return
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const filt = ctx.createBiquadFilter()
    filt.type = type
    filt.frequency.value = f
    filt.Q.value = q
    const amp = ctx.createGain()
    const attack = Math.min(d * 0.45, 0.02)
    amp.gain.setValueAtTime(MIN, t)
    amp.gain.exponentialRampToValueAtTime(Math.max(MIN, g), t + attack)
    amp.gain.exponentialRampToValueAtTime(MIN, t + Math.max(d, attack + 0.01))
    src.connect(filt)
    filt.connect(amp)
    amp.connect(o)
    src.start(t, Math.random() * 1.2, d + 0.02)
    src.stop(t + d + 0.03)
  }

  private sweep(o: AudioNode, d: number, a: number, b: number, g: number, t: number): void {
    const ctx = this.ctx as AudioContext
    if (!this.noise) return
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const filt = ctx.createBiquadFilter()
    filt.type = 'bandpass'
    filt.Q.value = 0.9
    filt.frequency.setValueAtTime(a, t)
    filt.frequency.exponentialRampToValueAtTime(b, t + d)
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(MIN, t)
    amp.gain.exponentialRampToValueAtTime(Math.max(MIN, g), t + d * 0.25)
    amp.gain.exponentialRampToValueAtTime(MIN, t + d)
    src.connect(filt)
    filt.connect(amp)
    amp.connect(o)
    src.start(t, Math.random(), d + 0.05)
    src.stop(t + d + 0.06)
  }

  private stopBed(fade: number): void {
    const bed = this.bed
    if (!bed) return
    this.bed = null
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    if (bed.timer !== null) window.clearTimeout(bed.timer)
    bed.gain.gain.cancelScheduledValues(t)
    bed.gain.gain.setValueAtTime(Math.max(bed.gain.gain.value, MIN), t)
    bed.gain.gain.exponentialRampToValueAtTime(MIN, t + Math.max(0.05, fade))
    window.setTimeout(() => {
      for (const n of bed.nodes) { try { n.stop() } catch { /* noop */ } }
      try { bed.gain.disconnect() } catch { /* noop */ }
    }, Math.ceil((fade + 0.1) * 1000))
  }

  private startBed(scene: Scene, fade: number): void {
    const ctx = this.ctx
    const out = this.out
    if (!ctx || !out || !this.noise) return
    if (this.bed) this.stopBed(fade)
    const gain = ctx.createGain()
    gain.gain.value = MIN
    gain.connect(out)
    const nodes: AudioScheduledSourceNode[] = []
    const layer = (type: BiquadFilterType, f: number, q: number, level: number) => {
      const src = ctx.createBufferSource()
      src.buffer = this.noise
      src.loop = true
      const filt = ctx.createBiquadFilter()
      filt.type = type
      filt.frequency.value = f
      filt.Q.value = q
      const amp = ctx.createGain()
      amp.gain.value = level
      src.connect(filt)
      filt.connect(amp)
      amp.connect(gain)
      src.start()
      nodes.push(src)
    }
    if (scene === 'ink' || scene === 'cover') { layer('lowpass', 520, 0.6, 0.05); layer('highpass', 2400, 0.4, 0.012) }
    else if (scene === 'zhu') { layer('lowpass', 220, 0.8, 0.07); layer('bandpass', 1100, 0.7, 0.012) }
    else if (scene === 'finale') layer('lowpass', 400, 0.5, 0.025)
    const bed = { gain, nodes, timer: null as number | null }
    this.bed = bed
    const t = ctx.currentTime
    gain.gain.setValueAtTime(MIN, t)
    gain.gain.exponentialRampToValueAtTime(0.85, t + fade)
    const tick = () => {
      if (this.bed !== bed || !this.ctx) return
      try { this.note(scene) } catch { /* noop */ }
      const delay = scene === 'zhu' ? 760 : scene === 'finale' ? 1700 : 2600
      bed.timer = window.setTimeout(tick, delay + Math.random() * 400)
    }
    bed.timer = window.setTimeout(tick, scene === 'zhu' ? 260 : 700)
  }

  private note(scene: Scene): void {
    const ctx = this.ctx
    const bed = this.bed
    if (!ctx || !bed) return
    const t = ctx.currentTime + 0.01
    if (scene === 'zhu') {
      const strong = this.step++ % 2 === 0
      this.tone(bed.gain, strong ? 72 : 58, 40, strong ? 0.45 : 0.3, 'sine', strong ? 0.08 : 0.05, t, 0.006)
      if (this.step % 4 === 1) { const f = P[2 + (this.step % 4)]; this.tone(bed.gain, f * 2, f * 2, 0.35, 'sawtooth', 0.01, t + 0.12, 0.004) }
    } else if (scene === 'finale') {
      const f = P[(this.step++ + 2) % P.length] * 2
      this.tone(bed.gain, f, f, 2.2, 'sine', 0.018, t, 0.02)
      this.tone(bed.gain, f * 1.5, f * 1.5, 1.6, 'sine', 0.008, t, 0.02)
    } else {
      const f = P[(this.step++ * 3 + 1) % P.length]
      this.tone(bed.gain, f, f * 0.998, 2.8, 'triangle', 0.014, t, 0.004)
      this.tone(bed.gain, f * 2, f * 2, 1.2, 'sine', 0.006, t, 0.008)
    }
  }
}

export const soundEngine = new SoundEngine()
