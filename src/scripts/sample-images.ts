/**
 * Generic product illustrations for SAMPLE products only (800×800, studio-style).
 * Replace them with approved product photography.
 */

export type ShapeKind =
  | 'hotspot'
  | 'modem'
  | 'phone'
  | 'tablet'
  | 'cpe'
  | 'mesh'
  | 'tracker'
  | 'cable'
  | 'powerbank'
  | 'charger'
  | 'earbuds'
  | 'watch'
  | 'plug'
  | 'pos'
  | 'printer'
  | 'dock'
  | 'antenna'

const defs = `
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9f1f8"/></linearGradient>
  <linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e5f0"/></linearGradient>
  <linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3d63"/><stop offset="1" stop-color="#081c34"/></linearGradient>
  <linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c4f86"/><stop offset=".55" stop-color="#087bc4"/><stop offset="1" stop-color="#5ec2ff"/></linearGradient>
  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4b5e"/><stop offset="1" stop-color="#1b2633"/></linearGradient>
  <radialGradient id="sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0a2440" stop-opacity=".28"/><stop offset="1" stop-color="#0a2440" stop-opacity="0"/></radialGradient>
  <filter id="d" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#0a2440" flood-opacity=".18"/></filter>
</defs>`

const floor = (w = 420, y = 650) => `<ellipse cx="400" cy="${y}" rx="${w / 2}" ry="26" fill="url(#sh)"/>`

const bars = (x: number, y: number, c = '#5ec2ff') =>
  [0, 1, 2, 3].map((i) => `<rect x="${x + i * 12}" y="${y - i * 9}" width="8" height="${12 + i * 9}" rx="2" fill="${c}"/>`).join('')

const shapes: Record<ShapeKind, string> = {
  hotspot: `${floor(440)}
<g filter="url(#d)"><rect x="200" y="250" width="400" height="300" rx="70" fill="url(#w)" stroke="#fff" stroke-width="2"/>
<rect x="250" y="300" width="190" height="120" rx="16" fill="#0b2340"/>${bars(272, 390)}
<text x="335" y="378" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#fff">5G</text>
<rect x="345" y="322" width="44" height="20" rx="4" fill="none" stroke="#9fd8ff" stroke-width="3"/><rect x="349" y="326" width="28" height="12" rx="2" fill="#9fd8ff"/>
<circle cx="520" cy="360" r="30" fill="#e7eff7" stroke="#c4d4e3" stroke-width="2"/><circle cx="520" cy="360" r="9" fill="#087bc4"/>
<rect x="250" y="460" width="90" height="12" rx="6" fill="#c4d4e3"/><rect x="352" y="460" width="50" height="12" rx="6" fill="#c4d4e3"/></g>`,

  modem: `${floor(380)}
<g filter="url(#d)" transform="rotate(-18 400 400)"><rect x="250" y="320" width="300" height="120" rx="40" fill="url(#w)"/>
<rect x="550" y="345" width="80" height="70" rx="8" fill="#c9d5e1"/><rect x="560" y="360" width="60" height="40" rx="4" fill="#9fb0c2"/>
<rect x="290" y="365" width="120" height="30" rx="15" fill="url(#s)"/><circle cx="470" cy="380" r="10" fill="#22c58b"/></g>`,

  phone: `${floor(300, 680)}
<g filter="url(#d)"><rect x="290" y="110" width="220" height="460" rx="38" fill="#0b1f36" stroke="#3a5d82" stroke-width="3"/>
<rect x="304" y="124" width="192" height="432" rx="28" fill="url(#s)"/><rect x="378" y="136" width="44" height="12" rx="6" fill="#06182b"/>
<rect x="330" y="190" width="90" height="12" rx="6" fill="#fff"/><rect x="330" y="212" width="60" height="8" rx="4" fill="#fff" opacity=".6"/>
<g fill="#fff" fill-opacity=".16"><rect x="330" y="250" width="140" height="90" rx="16"/><rect x="330" y="356" width="64" height="64" rx="16"/><rect x="406" y="356" width="64" height="64" rx="16"/><rect x="330" y="436" width="140" height="60" rx="16"/></g>
<path d="M345 315c18-28 36-38 56-30s34 2 62-24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,

  tablet: `${floor(520, 640)}
<g filter="url(#d)"><rect x="140" y="190" width="520" height="380" rx="34" fill="#0b1f36" stroke="#3a5d82" stroke-width="3"/>
<rect x="160" y="210" width="480" height="340" rx="20" fill="url(#s)"/>
<g fill="#fff" fill-opacity=".16"><rect x="190" y="240" width="200" height="130" rx="16"/><rect x="410" y="240" width="200" height="60" rx="16"/><rect x="410" y="310" width="200" height="60" rx="16"/><rect x="190" y="390" width="420" height="130" rx="16"/></g>
<path d="M205 345c25-40 55-55 85-42s50 3 90-35" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`,

  cpe: `${floor(300, 690)}
<g filter="url(#d)"><rect x="300" y="150" width="200" height="500" rx="40" fill="url(#w)" stroke="#fff" stroke-width="2"/>
<g fill="#cbd9e6">${Array.from({ length: 6 }, (_, i) => `<rect x="335" y="${200 + i * 22}" width="130" height="8" rx="4"/>`).join('')}</g>
<rect x="345" y="400" width="110" height="40" rx="20" fill="url(#s)"/>
<text x="374" y="427" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#fff">5G</text>
<g fill="#087bc4"><circle cx="355" cy="500" r="6"/><circle cx="380" cy="500" r="6"/><circle cx="405" cy="500" r="6"/><circle cx="430" cy="500" r="6" opacity=".35"/></g></g>`,

  mesh: `${floor(560)}
${[220, 400, 580]
  .map(
    (x, i) => `<g filter="url(#d)"><rect x="${x - 80}" y="${290 - (i === 1 ? 40 : 0)}" width="160" height="${300 + (i === 1 ? 40 : 0)}" rx="56" fill="url(#w)" stroke="#fff" stroke-width="2"/>
<circle cx="${x}" cy="${330 - (i === 1 ? 40 : 0)}" r="8" fill="#087bc4"/><rect x="${x - 40}" y="${520}" width="80" height="8" rx="4" fill="#cbd9e6"/></g>`,
  )
  .join('')}`,

  tracker: `${floor(360)}
<g filter="url(#d)"><rect x="240" y="280" width="320" height="220" rx="36" fill="url(#n)" stroke="#2f5880" stroke-width="3"/>
<circle cx="330" cy="390" r="46" fill="none" stroke="#5ec2ff" stroke-width="6"/><path d="M330 362c-15 0-27 12-27 27 0 20 27 45 27 45s27-25 27-45c0-15-12-27-27-27Z" fill="#5ec2ff"/><circle cx="330" cy="388" r="9" fill="#0b2340"/>
<g fill="#5ec2ff"><circle cx="440" cy="345" r="8"/><circle cx="470" cy="345" r="8" opacity=".5"/><circle cx="500" cy="345" r="8" fill="#22c58b"/></g>
<rect x="420" y="420" width="100" height="14" rx="7" fill="#2f5880"/></g>
<path d="M560 450c80 0 90 120 150 120" fill="none" stroke="#1b2633" stroke-width="10" stroke-linecap="round"/>`,

  cable: `${floor(420, 660)}
<g filter="url(#d)"><path d="M240 250c-90 120 60 200 160 170s180 40 130 150" fill="none" stroke="url(#w)" stroke-width="22" stroke-linecap="round"/>
<path d="M240 250c-90 120 60 200 160 170s180 40 130 150" fill="none" stroke="#c9d8e6" stroke-width="22" stroke-linecap="round" stroke-opacity=".35"/>
<g transform="rotate(-35 245 240)"><rect x="215" y="150" width="60" height="110" rx="16" fill="url(#w)" stroke="#c9d8e6" stroke-width="2"/><rect x="228" y="110" width="34" height="48" rx="10" fill="#b9cad9"/></g>
<g transform="rotate(20 530 575)"><rect x="500" y="565" width="60" height="110" rx="16" fill="url(#w)" stroke="#c9d8e6" stroke-width="2"/><rect x="513" y="667" width="34" height="48" rx="10" fill="#b9cad9"/></g></g>`,

  powerbank: `${floor(440)}
<g filter="url(#d)"><rect x="210" y="230" width="380" height="380" rx="48" fill="url(#n)" stroke="#2f5880" stroke-width="3"/>
<rect x="250" y="270" width="300" height="300" rx="30" fill="none" stroke="#2f5880" stroke-width="2"/>
<g fill="#5ec2ff"><circle cx="350" cy="520" r="8"/><circle cx="380" cy="520" r="8"/><circle cx="410" cy="520" r="8"/><circle cx="440" cy="520" r="8" opacity=".3"/></g>
<path d="M410 330 370 410h40l-20 70 60-100h-40l20-50Z" fill="#5ec2ff"/>
<rect x="330" y="220" width="40" height="14" rx="4" fill="#06182b"/><rect x="430" y="220" width="40" height="14" rx="4" fill="#06182b"/></g>`,

  charger: `${floor(320)}
<g filter="url(#d)"><rect x="270" y="260" width="260" height="300" rx="44" fill="url(#w)" stroke="#fff" stroke-width="2"/>
<rect x="320" y="200" width="18" height="70" rx="6" fill="#b9cad9"/><rect x="462" y="200" width="18" height="70" rx="6" fill="#b9cad9"/>
<rect x="355" y="420" width="90" height="26" rx="8" fill="#0b2340"/><rect x="368" y="480" width="64" height="20" rx="6" fill="#0b2340"/>
<text x="400" y="360" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="800" fill="#087bc4">65W</text></g>`,

  earbuds: `${floor(420)}
<g filter="url(#d)"><rect x="230" y="320" width="340" height="270" rx="110" fill="url(#w)" stroke="#fff" stroke-width="2"/><path d="M232 440h336" stroke="#c4d4e3" stroke-width="3"/><circle cx="400" cy="500" r="8" fill="#22c58b"/></g>
<g filter="url(#d)"><circle cx="300" cy="230" r="55" fill="url(#w)"/><rect x="285" y="250" width="34" height="120" rx="17" fill="url(#w)" transform="rotate(12 300 250)"/><circle cx="300" cy="230" r="22" fill="#0b2340"/></g>
<g filter="url(#d)"><circle cx="500" cy="230" r="55" fill="url(#w)"/><rect x="483" y="250" width="34" height="120" rx="17" fill="url(#w)" transform="rotate(-12 500 250)"/><circle cx="500" cy="230" r="22" fill="#0b2340"/></g>`,

  watch: `${floor(300, 700)}
<rect x="330" y="90" width="140" height="190" rx="30" fill="url(#g)"/><rect x="330" y="520" width="140" height="190" rx="30" fill="url(#g)"/>
<g filter="url(#d)"><rect x="270" y="230" width="260" height="320" rx="72" fill="#0b1f36" stroke="#3a5d82" stroke-width="4"/>
<rect x="292" y="252" width="216" height="276" rx="56" fill="#061629"/>
<circle cx="400" cy="380" r="78" fill="none" stroke="#2f5880" stroke-width="12"/><path d="M400 302a78 78 0 0 1 74 101" fill="none" stroke="#5ec2ff" stroke-width="12" stroke-linecap="round"/>
<text x="400" y="392" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="#fff">72</text>
<path d="M370 440h18l8-16 10 30 8-14h16" fill="none" stroke="#ff6b7a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
<rect x="530" y="330" width="16" height="60" rx="6" fill="#3a5d82"/>`,

  plug: `${floor(360)}
<g filter="url(#d)"><rect x="240" y="230" width="320" height="320" rx="80" fill="url(#w)" stroke="#fff" stroke-width="2"/>
<circle cx="350" cy="380" r="22" fill="#c9d5e1"/><circle cx="450" cy="380" r="22" fill="#c9d5e1"/><circle cx="350" cy="380" r="9" fill="#8fa3b7"/><circle cx="450" cy="380" r="9" fill="#8fa3b7"/>
<circle cx="490" cy="290" r="14" fill="#e7eff7" stroke="#c4d4e3" stroke-width="2"/><circle cx="490" cy="290" r="5" fill="#087bc4"/>
<path d="M370 480a40 40 0 0 1 60 0M355 462a62 62 0 0 1 90 0" fill="none" stroke="#087bc4" stroke-width="6" stroke-linecap="round"/></g>`,

  pos: `${floor(300, 700)}
<g filter="url(#d)"><rect x="290" y="110" width="220" height="530" rx="36" fill="url(#g)"/>
<rect x="308" y="128" width="184" height="250" rx="14" fill="url(#s)"/>
<g fill="#fff" fill-opacity=".2"><rect x="328" y="160" width="144" height="40" rx="8"/><rect x="328" y="216" width="144" height="16" rx="8"/><rect x="328" y="244" width="100" height="16" rx="8"/></g>
<text x="400" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" font-weight="700" fill="#fff">PAY</text>
${[0, 1, 2, 3]
  .map((r) => [0, 1, 2].map((c) => `<rect x="${322 + c * 56}" y="${400 + r * 50}" width="44" height="36" rx="8" fill="#55687d"/>`).join(''))
  .join('')}
<rect x="320" y="90" width="160" height="30" rx="6" fill="#f1f5f9"/></g>`,

  printer: `${floor(460)}
<rect x="320" y="150" width="160" height="170" rx="4" fill="#fff" stroke="#d6e1eb" stroke-width="2"/>
<g fill="#c9d5e1"><rect x="345" y="180" width="110" height="8" rx="4"/><rect x="345" y="200" width="80" height="8" rx="4"/><rect x="345" y="220" width="100" height="8" rx="4"/><rect x="345" y="250" width="60" height="8" rx="4"/></g>
<g filter="url(#d)"><rect x="200" y="300" width="400" height="290" rx="50" fill="url(#g)"/><rect x="280" y="300" width="240" height="20" rx="6" fill="#121a24"/>
<circle cx="520" cy="520" r="18" fill="#3b4b5e" stroke="#5c6f84" stroke-width="3"/><circle cx="470" cy="520" r="7" fill="#22c58b"/></g>`,

  dock: `${floor(520)}
<g filter="url(#d)"><rect x="160" y="340" width="480" height="150" rx="30" fill="url(#g)"/>
${[0, 1, 2, 3, 4].map((i) => `<rect x="${200 + i * 62}" y="400" width="${i < 2 ? 42 : 30}" height="${i < 2 ? 18 : 14}" rx="${i < 2 ? 4 : 7}" fill="#0b121a"/>`).join('')}
<rect x="525" y="395" width="70" height="30" rx="4" fill="#0b121a"/></g>
<path d="M200 340c-40-60 0-140 80-150" fill="none" stroke="#3b4b5e" stroke-width="12" stroke-linecap="round"/>
<rect x="268" y="176" width="40" height="30" rx="8" fill="#3b4b5e" transform="rotate(-8 288 191)"/>`,

  antenna: `${floor(300, 700)}
<rect x="385" y="560" width="30" height="110" rx="6" fill="#8fa3b7"/>
<g filter="url(#d)"><rect x="270" y="110" width="260" height="470" rx="28" fill="url(#w)" stroke="#fff" stroke-width="2"/>
<rect x="300" y="140" width="200" height="410" rx="16" fill="none" stroke="#d6e1eb" stroke-width="3"/>
<path d="M360 300a55 55 0 0 1 80 0M335 270a90 90 0 0 1 130 0" fill="none" stroke="#087bc4" stroke-width="8" stroke-linecap="round"/><circle cx="400" cy="335" r="12" fill="#087bc4"/>
<rect x="355" y="580" width="30" height="40" rx="5" fill="#c9a24a"/><rect x="415" y="580" width="30" height="40" rx="5" fill="#c9a24a"/></g>`,
}

export function productSvg(kind: ShapeKind): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">${defs}
<rect width="800" height="800" fill="#ffffff"/>
${shapes[kind]}
<text x="770" y="770" text-anchor="end" font-family="Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2" fill="#9fb0c2">SAMPLE IMAGE</text>
</svg>`
}
