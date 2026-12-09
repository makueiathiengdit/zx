/**
 * Original vector illustrations used until approved photography is uploaded.
 * They are deliberately generic (no brands, no factory scenes).
 */

type Variant = 'devices' | 'globe' | 'packaging' | 'shipping' | 'quality' | 'city' | 'documents'

export function Illustration({ variant, className }: { variant?: string | null; className?: string }) {
  const v = (variant || 'devices') as Variant
  const Component = variants[v] ?? Devices
  return (
    <div className={className ?? 'illustration'} aria-hidden="true">
      <Component />
    </div>
  )
}

const Defs = () => (
  <defs>
    <linearGradient id="g-navy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#14365c" />
      <stop offset="1" stopColor="#0a223f" />
    </linearGradient>
    <linearGradient id="g-silver" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="1" stopColor="#c9d8e6" />
    </linearGradient>
    <linearGradient id="g-white" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfdff" />
      <stop offset="1" stopColor="#dfe9f3" />
    </linearGradient>
    <linearGradient id="g-screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#0c4f86" />
      <stop offset=".55" stopColor="#087bc4" />
      <stop offset="1" stopColor="#5ec2ff" />
    </linearGradient>
    <linearGradient id="g-blue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#2a9ae0" />
      <stop offset="1" stopColor="#0866a6" />
    </linearGradient>
    <radialGradient id="g-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor="#087bc4" stopOpacity=".55" />
      <stop offset="1" stopColor="#087bc4" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="g-floor" cx=".5" cy=".5" r=".5">
      <stop offset="0" stopColor="#000814" stopOpacity=".55" />
      <stop offset="1" stopColor="#000814" stopOpacity="0" />
    </radialGradient>
    <filter id="f-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#00060f" floodOpacity=".45" />
    </filter>
  </defs>
)

function Devices() {
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="240" rx="260" ry="210" fill="url(#g-glow)" />
      {/* orbit lines */}
      <g fill="none" stroke="#5ec2ff" strokeOpacity=".22">
        <ellipse cx="300" cy="250" rx="250" ry="120" />
        <ellipse cx="300" cy="250" rx="190" ry="200" strokeDasharray="2 7" />
      </g>
      <ellipse cx="300" cy="440" rx="240" ry="26" fill="url(#g-floor)" />

      {/* smartphone */}
      <g filter="url(#f-shadow)" transform="rotate(-8 330 220)">
        <rect x="262" y="40" width="168" height="340" rx="28" fill="#0b1f36" stroke="#3a5d82" strokeWidth="2" />
        <rect x="272" y="52" width="148" height="316" rx="20" fill="url(#g-screen)" />
        <rect x="328" y="60" width="36" height="9" rx="4.5" fill="#06182b" />
        <g fill="#fff" opacity=".95">
          <rect x="292" y="96" width="70" height="8" rx="4" />
          <rect x="292" y="112" width="46" height="6" rx="3" opacity=".6" />
        </g>
        <g fill="#fff" fillOpacity=".16">
          <rect x="292" y="142" width="108" height="66" rx="12" />
          <rect x="292" y="218" width="50" height="50" rx="12" />
          <rect x="350" y="218" width="50" height="50" rx="12" />
          <rect x="292" y="276" width="108" height="44" rx="12" />
        </g>
        <path d="M304 190c12-20 26-28 40-22s24 2 44-18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* pocket wifi router */}
      <g filter="url(#f-shadow)">
        <rect x="70" y="222" width="190" height="130" rx="30" fill="url(#g-white)" />
        <rect x="70" y="222" width="190" height="130" rx="30" fill="none" stroke="#fff" strokeOpacity=".9" />
        <rect x="96" y="246" width="86" height="54" rx="9" fill="#0b2340" />
        <g fill="#5ec2ff">
          <rect x="106" y="282" width="5" height="8" rx="1" />
          <rect x="114" y="276" width="5" height="14" rx="1" />
          <rect x="122" y="270" width="5" height="20" rx="1" />
          <rect x="130" y="264" width="5" height="26" rx="1" />
        </g>
        <text x="146" y="285" fill="#fff" fontFamily="inherit" fontSize="14" fontWeight="700">5G</text>
        <rect x="152" y="256" width="20" height="9" rx="2" fill="none" stroke="#9fd8ff" strokeWidth="1.5" />
        <rect x="154" y="258" width="12" height="5" rx="1" fill="#9fd8ff" />
        <circle cx="222" cy="272" r="13" fill="#e7eff7" stroke="#c4d4e3" />
        <circle cx="222" cy="272" r="4" fill="#087bc4" />
        <rect x="96" y="318" width="40" height="6" rx="3" fill="#c4d4e3" />
        <rect x="142" y="318" width="22" height="6" rx="3" fill="#c4d4e3" />
      </g>

      {/* earbuds case */}
      <g filter="url(#f-shadow)">
        <rect x="420" y="300" width="128" height="104" rx="44" fill="url(#g-white)" />
        <path d="M420 342h128" stroke="#c4d4e3" strokeWidth="2" />
        <circle cx="484" cy="362" r="3.5" fill="#22c58b" />
      </g>

      {/* power bank */}
      <g filter="url(#f-shadow)">
        <rect x="186" y="370" width="168" height="62" rx="16" fill="url(#g-navy)" stroke="#2f5880" />
        <g fill="#5ec2ff">
          <circle cx="306" cy="401" r="3" />
          <circle cx="318" cy="401" r="3" />
          <circle cx="330" cy="401" r="3" opacity=".35" />
        </g>
        <rect x="204" y="396" width="20" height="10" rx="3" fill="#06182b" />
      </g>

      {/* cable */}
      <path
        d="M548 210c-30 0-30 40-70 40s-46-36-82-30"
        fill="none"
        stroke="#e9f2f9"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="532" y="198" width="34" height="24" rx="6" fill="#e9f2f9" />
      <rect x="566" y="204" width="14" height="12" rx="2" fill="#b9cad9" />

      {/* signal dots */}
      <g fill="#5ec2ff">
        <circle cx="96" cy="120" r="3" />
        <circle cx="520" cy="96" r="2.5" />
        <circle cx="560" cy="300" r="2" />
        <circle cx="42" cy="380" r="2" />
      </g>
    </svg>
  )
}

function Globe() {
  const nodes: [number, number][] = [
    [190, 170], [250, 120], [320, 150], [380, 210], [410, 290], [350, 340], [260, 330], [200, 260], [300, 240],
  ]
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="250" rx="250" ry="220" fill="url(#g-glow)" />
      <g fill="none" stroke="#5ec2ff" strokeOpacity=".35">
        <circle cx="300" cy="250" r="170" />
        <ellipse cx="300" cy="250" rx="170" ry="60" />
        <ellipse cx="300" cy="250" rx="170" ry="120" />
        <ellipse cx="300" cy="250" rx="60" ry="170" />
        <ellipse cx="300" cy="250" rx="120" ry="170" />
        <path d="M130 250h340M300 80v340" />
      </g>
      <g fill="none" stroke="#5ec2ff" strokeWidth="2" strokeLinecap="round">
        <path d="M300 240C340 150 450 120 520 160" strokeDasharray="4 6" />
        <path d="M300 240C240 140 130 110 70 150" strokeDasharray="4 6" />
        <path d="M300 240C380 300 470 380 540 380" strokeDasharray="4 6" />
        <path d="M300 240C220 320 140 400 60 400" strokeDasharray="4 6" />
      </g>
      <g fill="#fff">
        {nodes.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 8 ? 9 : 4} fill={i === 8 ? '#087bc4' : '#fff'} stroke={i === 8 ? '#fff' : 'none'} strokeWidth="3" />
        ))}
        {[
          [520, 160], [70, 150], [540, 380], [60, 400],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="14" fill="#087bc4" fillOpacity=".25" />
            <circle cx={x} cy={y} r="6" fill="#5ec2ff" />
          </g>
        ))}
      </g>
    </svg>
  )
}

function Packaging() {
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="250" rx="260" ry="210" fill="url(#g-glow)" opacity=".7" />
      <ellipse cx="300" cy="440" rx="230" ry="24" fill="url(#g-floor)" opacity=".6" />
      {/* retail box */}
      <g filter="url(#f-shadow)">
        <path d="M110 170 250 120l150 50v230l-150 50-140-50V170Z" fill="url(#g-white)" />
        <path d="M250 120v330l150-50V170L250 120Z" fill="#d5e2ee" />
        <path d="M110 170 250 220l150-50" fill="none" stroke="#b9cad9" strokeWidth="2" />
        <path d="M250 220v230" stroke="#b9cad9" strokeWidth="2" />
        <path d="M140 230l90 32v110l-90-32V230Z" fill="url(#g-screen)" />
        <g transform="translate(160 286) skewY(19.5)" fill="#fff">
          <rect width="36" height="22" rx="6" />
        </g>
        <g transform="translate(262 270) skewY(-18.4)" fill="#087bc4">
          <rect width="110" height="10" rx="5" />
          <rect y="22" width="70" height="7" rx="3.5" fill="#8aa6c0" />
          <rect y="38" width="90" height="7" rx="3.5" fill="#8aa6c0" />
        </g>
        <path d="M130 210l100 36" stroke="#087bc4" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* device in front */}
      <g filter="url(#f-shadow)">
        <rect x="360" y="270" width="160" height="110" rx="26" fill="url(#g-navy)" stroke="#3a5d82" />
        <rect x="382" y="290" width="70" height="44" rx="8" fill="url(#g-screen)" />
        <circle cx="486" cy="312" r="11" fill="#163a61" stroke="#3a5d82" />
        {/* One label per language; the page's lang attribute picks which one shows (see styles.css). */}
        <text className="ill-lang-en" x="382" y="362" fill="#9fd8ff" fontSize="13" fontWeight="700" letterSpacing="3">YOUR BRAND</text>
        <text className="ill-lang-zh" x="382" y="362" fill="#9fd8ff" fontSize="14" fontWeight="700" letterSpacing="4">您的品牌</text>
      </g>
      {/* colour swatches */}
      <g>
        <circle cx="430" cy="160" r="20" fill="#087bc4" />
        <circle cx="478" cy="160" r="20" fill="#ffffff" />
        <circle cx="526" cy="160" r="20" fill="#0b2340" stroke="#3a5d82" />
      </g>
    </svg>
  )
}

function Shipping() {
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="250" rx="260" ry="210" fill="url(#g-glow)" opacity=".8" />
      {/* route arc */}
      <path d="M60 330C160 120 420 80 550 170" fill="none" stroke="#5ec2ff" strokeWidth="2.5" strokeDasharray="5 8" />
      <circle cx="60" cy="330" r="8" fill="#5ec2ff" />
      <circle cx="550" cy="170" r="8" fill="#5ec2ff" />
      {/* aircraft */}
      <g transform="translate(330 104) rotate(18)" fill="#fff">
        <path d="M0 0c10-2 60-4 70 0s-10 8-20 8H-4C-10 8-10 2 0 0Z" />
        <path d="M24 2 8-30h12l30 30M24 6 10 30h12l26-24M60 0l8-16h6l-4 18" />
      </g>
      {/* containers stack */}
      <g filter="url(#f-shadow)">
        {[
          [120, 330, '#087bc4'],
          [240, 330, '#e9f2f9'],
          [360, 330, '#0f3a66'],
          [180, 270, '#d5e2ee'],
          [300, 270, '#087bc4'],
        ].map(([x, y, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width="118" height="58" rx="4" fill={c as string} />
            {Array.from({ length: 9 }).map((_, j) => (
              <rect key={j} x={(x as number) + 10 + j * 11.5} y={(y as number) + 8} width="4" height="42" rx="2" fill="#000" opacity=".12" />
            ))}
          </g>
        ))}
        {/* hull */}
        <path d="M70 388h460l-40 58H110l-40-58Z" fill="url(#g-navy)" stroke="#2f5880" />
        <path d="M70 388h460" stroke="#5ec2ff" strokeWidth="3" />
      </g>
      <path d="M40 462c20 0 20-8 40-8s20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8" fill="none" stroke="#5ec2ff" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  )
}

function Quality() {
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="250" rx="260" ry="210" fill="url(#g-glow)" opacity=".8" />
      {/* checklist clipboard */}
      <g filter="url(#f-shadow)">
        <rect x="120" y="90" width="250" height="330" rx="22" fill="url(#g-white)" />
        <rect x="190" y="72" width="110" height="38" rx="12" fill="url(#g-navy)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(150 ${150 + i * 52})`}>
            <rect width="30" height="30" rx="8" fill={i < 4 ? '#087bc4' : '#dfe9f3'} />
            {i < 4 && <path d="m8 15 5 5 10-10" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x="46" y="6" width={140 - i * 12} height="8" rx="4" fill="#9fb4c8" />
            <rect x="46" y="20" width={90 - i * 6} height="6" rx="3" fill="#c9d8e6" />
          </g>
        ))}
      </g>
      {/* shield */}
      <g filter="url(#f-shadow)" transform="translate(340 190)">
        <path d="M90 0 0 34v66c0 58 38 104 90 122 52-18 90-64 90-122V34L90 0Z" fill="url(#g-blue)" />
        <path d="M90 22 22 48v52c0 46 29 82 68 97 39-15 68-51 68-97V48L90 22Z" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
        <path d="m56 108 24 24 46-50" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

function City() {
  const buildings = [
    [40, 260, 60], [104, 200, 50], [158, 150, 64], [226, 230, 44], [274, 110, 72], [350, 180, 54], [408, 240, 46], [458, 160, 62], [524, 220, 44],
  ]
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="230" rx="270" ry="220" fill="url(#g-glow)" opacity=".8" />
      <circle cx="460" cy="110" r="40" fill="#5ec2ff" fillOpacity=".25" />
      {buildings.map(([x, top, w], i) => (
        <g key={i}>
          <rect x={x} y={top} width={w} height={420 - top} rx="3" fill={i % 2 ? '#123a63' : '#0d2c4d'} stroke="#2f5880" />
          {Array.from({ length: Math.floor((420 - top - 20) / 22) }).map((_, r) =>
            Array.from({ length: Math.floor((w - 12) / 14) }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 8 + c * 14}
                y={top + 12 + r * 22}
                width="7"
                height="10"
                rx="1"
                fill="#5ec2ff"
                opacity={(r * 7 + c * 3 + i) % 5 === 0 ? 0.85 : 0.18}
              />
            )),
          )}
        </g>
      ))}
      {/* canal & bridge — a gentle nod to Suzhou */}
      <rect x="0" y="420" width="600" height="80" fill="#0a223f" />
      <path d="M150 420c40-56 140-56 180 0" fill="none" stroke="#c9d8e6" strokeWidth="6" />
      <path d="M150 420h180" stroke="#c9d8e6" strokeWidth="4" />
      <path d="M150 420c40 56 140 56 180 0" fill="none" stroke="#c9d8e6" strokeOpacity=".25" strokeWidth="6" />
      <path d="M20 456h120M380 450h180M60 478h80M420 476h120" stroke="#5ec2ff" strokeOpacity=".4" strokeWidth="2" />
    </svg>
  )
}

function Documents() {
  return (
    <svg viewBox="0 0 600 500" role="presentation">
      <Defs />
      <ellipse cx="300" cy="250" rx="260" ry="210" fill="url(#g-glow)" opacity=".8" />
      {[
        [170, 110, -8],
        [230, 90, 4],
      ].map(([x, y, r], i) => (
        <g key={i} filter="url(#f-shadow)" transform={`rotate(${r} ${x + 110} ${y + 150})`}>
          <rect x={x} y={y} width="220" height="300" rx="14" fill={i ? 'url(#g-white)' : '#c9d8e6'} />
          {i === 1 && (
            <g>
              <rect x={x + 26} y={y + 34} width="110" height="12" rx="6" fill="#087bc4" />
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <rect key={k} x={x + 26} y={y + 72 + k * 24} width={168 - (k % 3) * 30} height="8" rx="4" fill="#9fb4c8" />
              ))}
              <circle cx={x + 166} cy={y + 248} r="28" fill="none" stroke="#087bc4" strokeWidth="4" />
              <path d={`m${x + 152} ${y + 248} 10 10 18-20`} stroke="#087bc4" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      ))}
      <g filter="url(#f-shadow)" transform="translate(400 300)">
        <circle r="56" fill="url(#g-blue)" />
        <circle r="22" cx="-6" cy="-6" fill="none" stroke="#fff" strokeWidth="7" />
        <path d="m10 10 18 18" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      </g>
    </svg>
  )
}

const variants: Record<Variant, () => React.ReactElement> = {
  devices: Devices,
  globe: Globe,
  packaging: Packaging,
  shipping: Shipping,
  quality: Quality,
  city: City,
  documents: Documents,
}
