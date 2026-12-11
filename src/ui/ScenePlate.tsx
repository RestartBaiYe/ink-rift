import type { ActDef, Ending } from '../core/types'

/* 朱界“木刻内景”覆层：与母带同焦点的第二层印，全部确定性矢量。 */
const INK = '#0C0E12'
const ZHU = '#8C1D18'
const PAPER = '#EFE9DD'
const GOLD = '#D4A252'

const SPECKS: Array<[number, number, number]> = [
  [72, 96, 0.5], [148, 512, 0.3], [236, 188, 0.4], [318, 648, 0.45], [402, 62, 0.3],
  [486, 430, 0.35], [560, 700, 0.5], [636, 256, 0.25], [712, 604, 0.4], [788, 132, 0.35],
  [862, 340, 0.3], [934, 688, 0.45], [1008, 208, 0.3], [1082, 476, 0.4], [1156, 92, 0.35],
  [1204, 574, 0.5], [54, 348, 0.35], [368, 122, 0.25], [820, 566, 0.3], [1118, 656, 0.3],
]

function Defs() {
  return (
    <defs>
      <pattern id="sp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
        <line x1="0" y1="0" x2="0" y2="6" stroke={PAPER} strokeWidth="0.6" opacity="0.16" />
      </pattern>
      <pattern id="sp-hatchZ" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
        <line x1="0" y1="0" x2="0" y2="7" stroke={ZHU} strokeWidth="0.8" opacity="0.5" />
      </pattern>
      <pattern id="sp-cage" width="46" height="46" patternUnits="userSpaceOnUse">
        <path d="M0 0H46M0 0V46" stroke={INK} strokeWidth="0.7" opacity="0.5" fill="none" />
      </pattern>
      <pattern id="sp-fiber" width="120" height="120" patternUnits="userSpaceOnUse">
        <path d="M6 22q28-10 54 2t56-4M0 68q32 12 60-2t58 6" fill="none" stroke={PAPER} strokeWidth="0.45" opacity="0.09" />
        <path d="M14 104q26-14 52 0M92 6q10 30-4 58" fill="none" stroke={PAPER} strokeWidth="0.35" opacity="0.06" />
      </pattern>
      <linearGradient id="sp-slit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={PAPER} stopOpacity="0" />
        <stop offset="0.3" stopColor={PAPER} stopOpacity="0.72" />
        <stop offset="0.72" stopColor={GOLD} stopOpacity="0.5" />
        <stop offset="1" stopColor={ZHU} stopOpacity="0" />
      </linearGradient>
      <radialGradient id="sp-warm" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={GOLD} stopOpacity="0.5" />
        <stop offset="0.4" stopColor={GOLD} stopOpacity="0.16" />
        <stop offset="1" stopColor={GOLD} stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

function Ground() {
  return (
    <g fill={PAPER}>
      {SPECKS.map(([x, y, o], i) => (
        <rect key={i} x={x} y={y} width={i % 3 === 0 ? 2.2 : 1.4} height={i % 3 === 0 ? 2.2 : 1.4} opacity={o} />
      ))}
    </g>
  )
}

function Dark({ done }: { done: string[] }) {
  const lit = done.includes('lampLit')
  const clean = done.includes('dustClear')
  return (
    <g>
      {/* 壁上“无异状”的空白矩形，手裁边 */}
      <path d="M302 128l562-10 12 336-16 6-556 8-10-6Z" fill={PAPER} opacity="0.008" />
      <path d="M302 128l562-10 12 336-16 6-556 8-10-6Z" fill="url(#sp-hatch)" opacity="0.12" />
      <path d="M302 128l562-10 12 336-16 6-556 8-10-6Z" fill="none" stroke={ZHU} strokeWidth="1.1" opacity="0.22" />
      <path d="M316 146l530-8 10 300-14 4-522 6-8-4Z" fill="none" stroke={INK} strokeWidth="0.8" opacity="0.16" />
      {/* 空白上压的一方粗朱印 */}
      <g transform="translate(760 372) rotate(-4)">
        <path d="M-86-78l82-6 90 10-4 84-8 72-84 4-80-10 6-80Z" fill="none" stroke={ZHU} strokeWidth="4" opacity="0.5" />
        <path d="M-58-52l58-4 62 4-2 56-4 48-60 4-58-6 4-48Z" fill={ZHU} opacity="0.16" />
        <g stroke={ZHU} strokeWidth="2.4" opacity="0.55" fill="none">
          <path d="M-34-32h50v30h-50zM6-8v40M-26 20h40M-22 44h34M20-34v66" />
        </g>
        <path d="M-86-78l6 10M74-80l-8 8M-84 74l10-8M72 70l-6-8" stroke={ZHU} strokeWidth="2" opacity="0.4" />
      </g>
      {/* 垂直度量线 */}
      <g stroke={PAPER} strokeWidth="0.8" opacity="0.3">
        <path d="M150 84v432M186 84v432M222 84v432" />
        <path d="M144 96h12M144 192h12M144 300h12M144 408h12M144 504h12" />
        <path d="M180 132h12M180 240h12M180 348h12M180 456h12" />
        <path d="M216 108h12M216 216h12M216 324h12M216 480h12" />
      </g>
      <path d="M126 84h122M126 516h122" stroke={ZHU} strokeWidth="1" opacity="0.35" />
      {/* 寒窗铁格与月 */}
      <circle cx="268" cy="184" r="76" fill={PAPER} opacity="0.05" />
      <circle cx="268" cy="184" r="76" fill="none" stroke={PAPER} strokeWidth="1" opacity="0.22" />
      <rect x="104" y="46" width="352" height="300" fill="url(#sp-cage)" opacity="0.5" />
      <g stroke={INK} strokeWidth="1.4" opacity="0.4" fill="none">
        <path d="M104 46h352v300H104zM192 46v300M280 46v300M368 46v300M104 146h352M104 246h352" />
      </g>
      <path d="M456 46v300M700 612q120-16 260-6M740 634q96 10 202 2" stroke={ZHU} strokeWidth="1" opacity="0.24" fill="none" />
      {lit && (
        <g style={{ mixBlendMode: 'screen' }} opacity="0.85">
          <ellipse cx="985" cy="410" rx="128" ry="104" fill="url(#sp-warm)" />
          <path d="M985 448q14-24 4-44t2-34q16 20 8 42t-14 36Z" fill="none" stroke={GOLD} strokeWidth="1.4" opacity="0.65" />
          <path d="M966 372q-14-18-2-32" fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.35" />
        </g>
      )}
      {clean && (
        <g transform="translate(898 566) rotate(-6)" opacity="0.5">
          <circle cx="0" cy="0" r="26" fill="none" stroke={GOLD} strokeWidth="1.1" />
          <circle cx="0" cy="0" r="19" fill="none" stroke={ZHU} strokeWidth="0.8" opacity="0.7" />
          <rect x="-7" y="-7" width="14" height="14" fill="none" stroke={GOLD} strokeWidth="0.9" />
          <path d="M-26 0h-14M26 0h14" stroke={GOLD} strokeWidth="0.7" opacity="0.5" />
        </g>
      )}
    </g>
  )
}

function Cage({ done }: { done: string[] }) {
  const fled = done.includes('flashEscape')
  return (
    <g>
      {[22, 176, 330, 508, 772, 950, 1104, 1258].map((x, i) => (
        <g key={x}>
          <path
            d={`M${x} 0l14 6-4 128 10 96-8 132 12 118-6 130 14 110-26-4-10-120 6-126-10-124 8-124-6-122Z`}
            fill={INK}
            opacity={i % 2 ? 0.42 : 0.34}
          />
          <path d={`M${x + 4} 0l10 8-4 512 8 200`} fill="none" stroke={ZHU} strokeWidth="1.2" opacity="0.34" />
        </g>
      ))}
      {/* 官印巨盘 */}
      <g opacity="0.55" fill="none">
        <circle cx="640" cy="356" r="236" stroke={ZHU} strokeWidth="2.6" />
        <circle cx="640" cy="356" r="218" stroke={ZHU} strokeWidth="0.9" opacity="0.7" />
        <circle cx="640" cy="356" r="150" fill="url(#sp-hatchZ)" opacity="0.18" />
        <circle cx="640" cy="356" r="150" stroke={ZHU} strokeWidth="1.2" />
        <rect x="572" y="288" width="136" height="136" stroke={ZHU} strokeWidth="1" opacity="0.8" />
        <path d="M596 312h88v88h-88zM640 312v88M596 356h88" stroke={ZHU} strokeWidth="0.8" opacity="0.55" />
      </g>
      {/* 悬签 */}
      <g transform="translate(1016 148) rotate(3)">
        <path d="M0-112v42" stroke={INK} strokeWidth="1" opacity="0.5" />
        <path d="M-52-70h104l8 148-56 20-58-18Z" fill={PAPER} opacity="0.08" />
        <path d="M-52-70h104l8 148-56 20-58-18Z" fill="none" stroke={ZHU} strokeWidth="1.2" opacity="0.5" />
        <circle cx="0" cy="-64" r="5" fill="none" stroke={ZHU} strokeWidth="1" opacity="0.6" />
        <text x="0" y="44" textAnchor="middle" fontFamily="serif" fontSize="62" fill={ZHU} opacity="0.72">封</text>
      </g>
      <g fill="none" stroke={ZHU} strokeWidth="0.9" opacity="0.3">
        <path d="M0 92l120 22 96-34 88 42 110-20M1180 640l-96-30-88 26-102-38M868 0l-8 84 46 72-30 62M388 720l18-92-38-76 22-58" />
      </g>
      {/* 门缝一线 */}
      <rect x="634" y="54" width="12" height="620" fill="url(#sp-slit)" opacity="0.65" style={{ mixBlendMode: 'screen' }} />
      <path d="M640 54v620" stroke={PAPER} strokeWidth="1.4" opacity="0.5" />
      {fled && (
        <g fill={INK} opacity="0.45">
          <path d="M660 470l54 18-10 40-46-12Z" />
          <path d="M594 556l-42 30 22 26 38-26Z" />
          <path d="M676 286l40-10 8 32-36 12Z" />
          <path d="M600 620l-18 46 18 10 24-42Z" />
          <path d="M664 340l36 24M636 520l-40 14" stroke={ZHU} strokeWidth="1" opacity="0.5" />
        </g>
      )}
    </g>
  )
}

function Ferry({ done }: { done: string[] }) {
  const fire = done.includes('shoreFire')
  const boat = done.includes('boatApproach')
  const cols: Array<[number, string, string]> = [[942, '人息木下', ZHU], [1008, '见烟乃济', GOLD]]
  return (
    <g>
      <circle cx="300" cy="196" r="122" fill={PAPER} opacity="0.05" />
      <circle cx="300" cy="196" r="122" fill="none" stroke={PAPER} strokeWidth="1" opacity="0.2" />
      <path d="M300 74l-40 244M300 74l46 244" stroke={PAPER} strokeWidth="0.6" opacity="0.12" />
      {/* 江面等高刻线 */}
      <g fill="none" stroke={PAPER} opacity="0.16">
        {[430, 466, 500, 536, 574, 616, 660, 700].map((y, i) => (
          <path key={y} d={`M0 ${y}q160 ${i % 2 ? 12 : -10} 320 0t320 0 320 0 320 0`} strokeWidth={i % 3 === 0 ? 1.2 : 0.7} />
        ))}
      </g>
      <g fill="none" stroke={ZHU} strokeWidth="0.8" opacity="0.24">
        <path d="M60 560q180 34 360 12t400 20 380-16M0 636q220-26 440 4t380-12 460 18" />
      </g>
      <circle cx="790" cy="146" r="54" fill={ZHU} opacity="0.26" />
      <circle cx="790" cy="146" r="54" fill="none" stroke={ZHU} strokeWidth="1.2" opacity="0.45" />
      <path d="M744 128l92 36M742 162l94-32" stroke={INK} strokeWidth="0.8" opacity="0.25" />
      {/* 巨碑 */}
      <path d="M846 700l16-538 186-12 30 508 26 42H828Z" fill={INK} opacity="0.34" />
      <path d="M846 700l16-538 186-12 30 508" fill="none" stroke={ZHU} strokeWidth="1.6" opacity="0.55" />
      <path d="M874 690l12-490 152-8 24 486" fill="url(#sp-hatch)" opacity="0.35" />
      <path d="M880 662l10-430 120-6 18 428" fill="none" stroke={PAPER} strokeWidth="0.7" opacity="0.2" />
      <path d="M846 686l230-8M1040 214l-26 52 20 82-28 92 24 104-16 88" fill="none" stroke={ZHU} strokeWidth="1" opacity="0.35" />
      {cols.map(([x, s, c]) => (
        <g key={x}>
          {[...s].map((ch, i) => (
            <text key={ch + i} x={x} y={236 + i * 80} textAnchor="middle" fontFamily="serif" fontSize="54" fill={c} fillOpacity="0.6">
              {ch}
            </text>
          ))}
        </g>
      ))}
      {fire && (
        <g fill={GOLD} opacity="0.6">
          {[[196, 520, 2.6], [232, 488, 1.8], [262, 548, 2.2], [212, 566, 1.6], [284, 512, 1.4], [246, 596, 1.6]].map(([x, y, s], i) => (
            <rect key={i} x={x} y={y} width={s} height={s} opacity={0.4 + (i % 3) * 0.2} />
          ))}
          <path d="M240 610q-8-40 4-62t-2-40" fill="none" stroke={ZHU} strokeWidth="1.2" opacity="0.4" />
        </g>
      )}
      {boat && (
        <g transform="translate(556 466)" opacity="0.55">
          <path d="M-64 6q64 20 128 0l-12 12H-52Z" fill={INK} />
          <path d="M-64 6q64 20 128 0" fill="none" stroke={GOLD} strokeWidth="0.9" opacity="0.7" />
          <path d="M-14-2q10-44 34-56M20-58l-6 62" stroke={INK} strokeWidth="1.4" fill="none" />
          <path d="M8 2q8-32 26-44" fill={PAPER} opacity="0.18" />
        </g>
      )}
    </g>
  )
}

function Mystery({ done }: { done: string[] }) {
  const torn = done.includes('tear')
  const lashes = Array.from({ length: 26 }, (_, i) => {
    const a = Math.PI + (i / 25) * Math.PI
    return {
      d: `M${640 + Math.cos(a) * 236} ${288 + Math.sin(a) * 96}L${640 + Math.cos(a) * 306} ${288 + Math.sin(a) * 156}`,
      w: i % 4 === 0 ? 1.4 : 0.8,
    }
  })
  return (
    <g>
      {/* 巨目 */}
      <path d="M320 288q160-152 320-148t320 148q-160 132-320 128T320 288Z" fill={INK} opacity="0.3" />
      <path d="M320 288q160-152 320-148t320 148" fill="none" stroke={PAPER} strokeWidth="1.2" opacity="0.4" />
      <path d="M320 288q160 132 320 128t320-128" fill="none" stroke={ZHU} strokeWidth="1" opacity="0.4" />
      <g stroke={INK} strokeWidth="1" opacity="0.5">
        {lashes.map((l, i) => <path key={i} d={l.d} strokeWidth={l.w} />)}
      </g>
      <circle cx="640" cy="288" r="86" fill={ZHU} opacity="0.34" />
      <circle cx="640" cy="288" r="86" fill="url(#sp-hatchZ)" opacity="0.3" />
      <circle cx="640" cy="288" r="86" fill="none" stroke={ZHU} strokeWidth="1.6" opacity="0.7" />
      <circle cx="640" cy="288" r="34" fill={INK} opacity="0.7" />
      <circle cx="640" cy="288" r="16" fill={PAPER} opacity="0.14" />
      <path d="M568 232l-18-22M712 232l18-22" stroke={GOLD} strokeWidth="0.8" opacity="0.4" />
      {/* 暗水带 */}
      <path d="M0 486h1280v168H0Z" fill={INK} opacity="0.3" />
      <path d="M0 486h1280" stroke={ZHU} strokeWidth="1" opacity="0.4" />
      <g fill="none" stroke={PAPER} strokeWidth="0.8" opacity="0.24">
        <ellipse cx="700" cy="566" rx="240" ry="30" />
        <ellipse cx="700" cy="566" rx="176" ry="21" />
        <ellipse cx="700" cy="566" rx="112" ry="13" />
        <ellipse cx="218" cy="612" rx="150" ry="18" />
        <ellipse cx="218" cy="612" rx="92" ry="11" />
      </g>
      <g fill="none" stroke={ZHU} strokeWidth="0.7" opacity="0.22">
        <ellipse cx="1010" cy="620" rx="128" ry="16" />
        <path d="M0 542q220 22 440 4t400 16 440-10" />
      </g>
      {/* 悬简 */}
      <g transform="translate(576 151) rotate(-5)">
        <path d="M0-84v24" stroke={PAPER} strokeWidth="0.8" opacity="0.35" />
        <rect x="-44" y="-60" width="88" height="118" fill={PAPER} opacity="0.07" />
        <rect x="-44" y="-60" width="88" height="118" fill="none" stroke={PAPER} strokeWidth="0.9" opacity="0.32" />
        <path d="M-44-60l44 34 44-34" fill="none" stroke={PAPER} strokeWidth="0.7" opacity="0.25" />
        <circle cx="0" cy="14" r="11" fill={ZHU} opacity="0.62" />
        <circle cx="0" cy="14" r="11" fill="none" stroke={GOLD} strokeWidth="0.7" opacity="0.4" />
      </g>
      {torn && (
        <g fill="none" stroke={GOLD} opacity="0.5">
          <ellipse cx="700" cy="566" rx="290" ry="38" strokeWidth="1" />
          <ellipse cx="700" cy="566" rx="214" ry="27" strokeWidth="1.2" />
          <ellipse cx="700" cy="566" rx="150" ry="18" strokeWidth="0.8" opacity="0.7" />
        </g>
      )}
    </g>
  )
}

function Dawn({ done, ending }: { done: string[]; ending: Ending | null }) {
  const broken = done.includes('sealBroken')
  const abyss = ending === 'abyss'
  const shards: Array<[number, number, number, number]> = [
    [-96, -74, -26, 1], [12, -92, 14, 0.82], [98, -58, 32, 1.06],
    [-112, 16, -8, 0.9], [4, 4, 52, 1.1], [108, 34, -22, 0.76],
    [-74, 96, 18, 1.02], [26, 104, -34, 0.88], [122, 118, 40, 0.66],
  ]
  return (
    <g>
      {/* 四路物证细流 */}
      <g fill="none" stroke={ZHU} strokeWidth="0.9" opacity="0.34">
        <path d="M0 292l196 24 268 16M1280 258l-214 44-244 22M548 0l42 96 26 74M760 720l-48-84-30-70" />
      </g>
      <g fill={PAPER} opacity="0.3">
        {[[152, 308], [1126, 290], [590, 128], [706, 560]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="5" height="5" transform={`rotate(45 ${x + 2.5} ${y + 2.5})`} />
        ))}
      </g>
      {!broken ? (
        <g>
          {[324, 276, 228, 168].map((s, i) => (
            <rect key={s} x={640 - s / 2} y={338 - s / 2} width={s} height={s} fill="none" stroke={i === 0 ? ZHU : i === 2 ? GOLD : PAPER} strokeWidth={i === 0 ? 2 : 1} opacity={i === 0 ? 0.6 : 0.36} />
          ))}
          <rect x="556" y="254" width="168" height="168" fill="url(#sp-hatchZ)" opacity="0.14" />
          <path d="M566 232l56 44-28 62 62 40-26 58M714 226l-40 54 30 58-58 46 24 54M640 176v54M640 448v50M474 338h58M748 338h54" fill="none" stroke={INK} strokeWidth="1" opacity="0.35" />
          <circle cx="640" cy="338" r="26" fill="none" stroke={ZHU} strokeWidth="1.2" opacity="0.5" />
        </g>
      ) : (
        <g opacity={abyss ? 0.5 : 0.85}>
          {[324, 276].map((s) => (
            <rect key={s} x={640 - s / 2} y={338 - s / 2} width={s} height={s} fill="none" stroke={PAPER} strokeWidth="0.6" opacity="0.14" />
          ))}
          {shards.map(([dx, dy, rot, sc], i) => (
            <g key={i} transform={`translate(${640 + dx} ${338 + dy}) rotate(${rot}) scale(${sc})`}>
              <path d="M-42-34l38-10 44 14-6 38 12 26-40 12-44-8 4-34Z" fill={INK} opacity="0.34" />
              <path d="M-42-34l38-10 44 14-6 38M-34-18l30-6M-32 8l26 8M10-22l18 20M6 14l24-6" fill="none" stroke={i % 3 === 0 ? GOLD : ZHU} strokeWidth="0.9" opacity="0.5" />
            </g>
          ))}
        </g>
      )}
      {ending === 'dawn' && (
        <g style={{ mixBlendMode: 'screen' }}>
          <ellipse cx="640" cy="196" rx="430" ry="150" fill="url(#sp-warm)" opacity="0.5" />
          <path d="M0 176l124-16 108 12 134-22 120 16 128-20 152 22 140-18 148 20 126-14" fill="none" stroke={GOLD} strokeWidth="2.2" opacity="0.5" />
          <path d="M0 190l124-16 108 12 134-22 120 16 128-20 152 22" fill="none" stroke={ZHU} strokeWidth="1" opacity="0.4" />
          <g transform="translate(408 492)" opacity="0.7">
            <path d="M-52 4q52 16 104 0l-10 10H-42Z" fill={INK} />
            <path d="M-52 4q52 16 104 0" fill="none" stroke={GOLD} strokeWidth="0.9" />
            <path d="M-10-2q8-36 28-46M18-48l-6 52" stroke={INK} strokeWidth="1.2" fill="none" />
          </g>
        </g>
      )}
      {abyss && (
        <g>
          <rect x="0" y="452" width="1280" height="268" fill={INK} opacity="0.4" />
          <path d="M0 452h1280" stroke={ZHU} strokeWidth="0.9" opacity="0.35" />
          <g fill={ZHU} opacity="0.34">
            {[[252, 588], [404, 634], [828, 606], [1016, 650]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width="2" height="2" opacity={0.2 + i * 0.05} />
            ))}
          </g>
        </g>
      )}
    </g>
  )
}

export function ScenePlate({ act, done, ending }: { act: ActDef; done: string[]; ending: Ending | null }) {
  return (
    <svg
      className="scene-plate"
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0, display: 'block' }}
    >
      <Defs />
      <rect x="0" y="0" width="1280" height="720" fill="url(#sp-fiber)" opacity="0.7" />
      {act.key === 'dark' && <Dark done={done} />}
      {act.key === 'cage' && <Cage done={done} />}
      {act.key === 'ferry' && <Ferry done={done} />}
      {act.key === 'mystery' && <Mystery done={done} />}
      {act.key === 'dawn' && <Dawn done={done} ending={ending} />}
      <Ground />
      {/* 右缘朱丝 */}
      <g stroke={ZHU} opacity="0.45">
        <path d="M1236 0v720" strokeWidth="0.8" />
        <path d="M1248 0v720" strokeWidth="0.5" opacity="0.5" />
        <path d="M1230 132h12M1230 376h12M1230 604h12" strokeWidth="1" />
      </g>
    </svg>
  )
}
