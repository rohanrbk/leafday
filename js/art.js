// Illustrations (200 x 200, flat shapes) and line icons (24 x 24). Moving parts carry class names
// that css/screens.css animates.
const heart = (x, y, s, fill, cls = '') => `<g class="${cls}"><path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0 14C-16 3-15-10-6-11-2-11.500 0-8 0-6 0-8 2-11.500 6-11 15-10 16 3 0 14Z"/></g>`;
const star = (x, y, s, fill = '#fff') => `<path class="twinkle" fill="${fill}" d="M${x} ${y - s}Q${x + s * .18} ${y - s * .18} ${x + s} ${y}Q${x + s * .18} ${y + s * .18} ${x} ${y + s}Q${x - s * .18} ${y + s * .18} ${x - s} ${y}Q${x - s * .18} ${y - s * .18} ${x} ${y - s}Z"/>`;
const rupee = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-8-11H9M-8-4H9M-8-11H-3C6-11 6 3-3 3H-8L4 14" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`;
const shadow = (cx, cy, rx) => `<ellipse class="ground" cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="#1a2b28" opacity=".13"/>`;
const coin = (x, y, r) => `<circle cx="${x + r * .05}" cy="${y + r * .12}" r="${r}" fill="#d98a1e"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffbf2e"/><circle cx="${x}" cy="${y}" r="${r * .78}" fill="#ffcf52" stroke="#eba523" stroke-width="${r * .05}"/>${rupee(x, y, r / 24, '#8a4b12')}`;

const ART = {
  mug: `${shadow(98, 182, 70)}${star(20, 72, 13)}${star(170, 40, 9)}
    <path class="steam" d="M66 40q-7-9 0-18t0-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <g class="tilt"><g transform="rotate(9 96 110)">
      <path d="M138 78a35 35 0 1 1-6 66" fill="none" stroke="#7a3e1c" stroke-width="17" transform="translate(-2 6)"/>
      <path d="M138 78a35 35 0 1 1-6 66" fill="none" stroke="#ffeccb" stroke-width="17"/>
      <path d="M36 62H148V126q0 46-46 46H82q-46 0-46-46Z" fill="#e25b17"/>
      <path d="M36 62H143V122q0 44-44 44H82q-46 0-46-44Z" fill="#ff7c26"/>
      <path d="M49 88v36q0 17 12 26" fill="none" stroke="#ffa565" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="92" cy="62" rx="56" ry="20" fill="#ffeccb"/><ellipse cx="92" cy="63" rx="46" ry="14" fill="#5b2c17"/>
      ${heart(94, 62, .95, '#ffdcae', 'latte')}${heart(92, 116, 1.75, '#ffeccb')}
    </g></g>`,
  car: `${shadow(100, 158, 78)}<g class="drive">
      <path d="M46 92 62 52q4-10 15-10h50q9 0 14 8l25 42Z" fill="#1c56b0"/>
      <path d="M62 90 73 58q1-4 6-4h17v36ZM105 54h20q4 0 6 4l18 32h-44Z" fill="#dcebff"/>
      <path d="M20 102q0-15 16-16h118q28 2 30 24v20q0 10-10 10H30q-10 0-10-10Z" fill="#5c9df5"/>
      <path d="M20 120h164v10q0 10-10 10H30q-10 0-10-10Z" fill="#3a7de0"/>
      <rect x="168" y="100" width="14" height="13" rx="6" fill="#ffe9b0"/><rect x="22" y="100" width="10" height="13" rx="5" fill="#ff8a5c"/>
      <path d="M100 98v32M112 102h12" stroke="#2a66c4" stroke-width="4" stroke-linecap="round"/>
      ${[58, 146].map(x => `<g class="wheel"><circle cx="${x}" cy="140" r="21" fill="#16283a"/><circle cx="${x}" cy="140" r="10" fill="#dcebff"/><path d="M${x} 132v16M${x - 8} 140h16" stroke="#7d93ab" stroke-width="3"/></g>`).join('')}</g>`,
  bag: `${shadow(110, 180, 62)}<g class="tilt"><g transform="rotate(-7 100 110)">
      <path d="M76 74V46q0-26 24-26t24 26v22" fill="none" stroke="#1d3a3c" stroke-width="9" stroke-linecap="round"/>
      <path d="M132 66 166 82 176 158 138 178Z" fill="#c94c14"/><path d="M132 66 150 74 158 166 138 178Z" fill="#e46a29"/>
      <path d="M32 68 132 66 140 176 30 178Z" fill="#ffb3b6"/><path d="M32 68 132 66 133 78 32 80Z" fill="#ffc6c7"/>
      <path d="M54 88V56q0-30 28-30t28 30v30" fill="none" stroke="#12292b" stroke-width="10" stroke-linecap="round"/>
      <circle cx="66" cy="114" r="5" fill="#7d2f3c"/><circle cx="102" cy="113" r="5" fill="#7d2f3c"/>
      <path class="smile" d="M62 128q22 24 44-1" fill="none" stroke="#7d2f3c" stroke-width="6" stroke-linecap="round"/></g></g>`,
  vinyl: `${shadow(100, 182, 62)}<g class="spin"><circle cx="94" cy="96" r="76" fill="#16211f"/>
      <circle cx="94" cy="96" r="62" fill="none" stroke="#33413e" stroke-width="3"/><circle cx="94" cy="96" r="50" fill="none" stroke="#33413e" stroke-width="3"/>
      <path d="M94 26a70 70 0 0 1 58 31L118 80a29 29 0 0 0-24-13Z" fill="#4c5b57" opacity=".6"/><path d="M94 166a70 70 0 0 1-58-31l34-23a29 29 0 0 0 24 13Z" fill="#4c5b57" opacity=".6"/>
      <circle cx="94" cy="96" r="28" fill="#a9d873"/><path d="M80 90q14-8 28 0" stroke="#5f9440" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="94" cy="96" r="6" fill="#16211f"/></g>
      <g class="note"><path d="M132 158V104l42-10v52" fill="none" stroke="#e2621b" stroke-width="11" stroke-linejoin="round"/><path d="M132 106l42-10v14l-42 10Z" fill="#ff8a33"/><ellipse cx="121" cy="160" rx="17" ry="13" fill="#ff8a33"/><ellipse cx="163" cy="148" rx="17" ry="13" fill="#ff8a33"/></g>`,
  house: `${shadow(100, 176, 76)}<path d="M132 46h20v36h-20Z" fill="#b5502f"/><path class="puff" d="M142 34q-6-8 0-14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M36 88h128v80q0 6-6 6H42q-6 0-6-6Z" fill="#fff0d6"/><path d="M36 88h128v14H36Z" fill="#ecd3ab"/>
      <path d="M100 26 184 92q4 10-8 10H24q-12 0-8-10Z" fill="#0f6a57"/><path d="M100 26 184 92q4 10-8 10h-20L88 36Z" fill="#0b5143"/>
      <path d="M82 174v-40q0-18 18-18t18 18v40Z" fill="#ff7c26"/><circle cx="110" cy="148" r="4" fill="#fff0d6"/>
      <rect x="48" y="118" width="24" height="26" rx="4" fill="#7fb6fa"/><rect x="128" y="118" width="24" height="26" rx="4" fill="#7fb6fa"/><path d="M60 118v26M48 131h24M140 118v26M128 131h24" stroke="#fff0d6" stroke-width="4"/>`,
  bulb: `${shadow(100, 186, 42)}${star(28, 54, 12)}${star(172, 76, 10)}<g class="tilt"><path class="glow" d="M100 18a56 56 0 0 0-34 100q8 7 8 18h52q0-11 8-18a56 56 0 0 0-34-100Z" fill="#ffc93c"/>
      <path d="M100 18a56 56 0 0 1 34 100q-8 7-8 18h-18q24-60-8-118Z" fill="#f5ae22"/><path d="M82 74l18 14 18-14M100 88v48" stroke="#8a4b12" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 60q5-16 20-22" stroke="#fff2bf" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M74 138h52v12H74ZM78 154h44v12H78Z" fill="#5a4b8f"/><path d="M86 170h28q-3 12-14 12t-14-12Z" fill="#3b3069"/></g>`,
  heart: `${shadow(100, 184, 50)}<g class="beat"><path d="M100 172C18 116 20 40 66 34c20-2 34 14 34 26 0-12 14-28 34-26 46 6 48 82-34 138Z" fill="#c23f32"/><path d="M96 164C20 112 22 42 66 36c20-2 32 14 32 26 0-12 14-26 32-25 40 6 42 76-34 127Z" fill="#f0604d"/><path d="M42 80q0-24 20-28" stroke="#ffab9c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M98 74v44M76 96h44" stroke="#fff2e2" stroke-width="16" stroke-linecap="round"/></g>`,
  coins: `${shadow(98, 178, 74)}${[[74, 158], [70, 138], [76, 118]].map(([x, y]) => `<path d="M${x - 50} ${y - 8}v14a50 15 0 0 0 100 0v-14Z" fill="#d98a1e"/><ellipse cx="${x}" cy="${y - 8}" rx="50" ry="15" fill="#ffbf2e"/><ellipse cx="${x}" cy="${y - 8}" rx="37" ry="9" fill="#ffd566"/>`).join('')}<g class="hop">${coin(136, 82, 46)}</g>`,
  briefcase: `${shadow(100, 176, 76)}<g class="tilt"><g transform="rotate(-6 100 110)"><path d="M70 66V46q0-12 12-12h36q12 0 12 12v20" fill="none" stroke="#24452a" stroke-width="12"/>
      <rect x="22" y="66" width="160" height="106" rx="16" fill="#3e7a35"/><rect x="18" y="62" width="160" height="104" rx="16" fill="#6fae52"/><path d="M18 78q0-16 16-16h128q16 0 16 16v28q-80 26-160 0Z" fill="#85c264"/><rect x="84" y="102" width="28" height="26" rx="6" fill="#ffcf52"/><path d="M98 110v8" stroke="#8a4b12" stroke-width="5" stroke-linecap="round"/></g></g>`,
  gift: `${shadow(100, 180, 66)}<g class="tilt"><path d="M36 90h128v78q0 8-8 8H44q-8 0-8-8Z" fill="#ff7c26"/><path d="M88 90h24v86H88Z" fill="#ffeccb"/><rect x="26" y="66" width="148" height="32" rx="8" fill="#ff9147"/><path d="M88 66h24v32H88Z" fill="#fff6e4"/><path d="M100 64Q60 66 58 44t22-16q16 6 20 36Q104 34 120 28q24-6 22 16t-42 20Z" fill="none" stroke="#0f6a57" stroke-width="11" stroke-linejoin="round"/></g>`,
  camera: `<g class="float"><g transform="rotate(-11 100 104)">
      <path d="M22 62h166q10 0 10 12v78q0 14-14 14H34q-14 0-14-14Z" fill="#101d1e" transform="translate(-3 7)"/><rect x="32" y="42" width="30" height="16" rx="5" fill="#1b2d2f"/>
      <path d="M10 68q0-14 14-14h34l14-22q4-6 11-6h38q7 0 11 6l14 22h30q14 0 14 14v84H10Z" fill="#fff2de"/>
      <path d="M10 88h180v62q0 14-14 14H24q-14 0-14-14Z" fill="#2c4144"/><path d="M10 88h180v10H10Z" fill="#223538"/>
      <rect x="20" y="98" width="30" height="54" rx="8" fill="#0f1f21"/><rect x="86" y="30" width="32" height="15" rx="4" fill="#1b2d2f"/><circle cx="168" cy="70" r="8" fill="#ff7436"/>
      <circle cx="105" cy="104" r="52" fill="#16282b"/><circle cx="102" cy="102" r="50" fill="#c3ced2"/><circle cx="102" cy="102" r="41" fill="#111c29"/><circle cx="102" cy="102" r="31" fill="#0a1220"/><circle cx="102" cy="100" r="22" fill="#2a5c8f"/><circle cx="91" cy="91" r="10" fill="#8dc2ff"/><circle cx="118" cy="114" r="4.500" fill="#fff"/>
      <g class="iris">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 102 102)" d="M102 102 62 94A41 41 0 0 1 88 63.500Z" fill="${a % 120 ? '#31474f' : '#243840'}"/>`).join('')}</g>
      <g class="flash"><path d="M168 4l7 34 30-18-19 30 34 7-34 7 19 30-30-19-7 34-7-34-30 19 19-30-34-7 34-7-19-30 30 18Z" transform="translate(14 14) scale(.9)" fill="#fff8d8" stroke="#ffcf52" stroke-width="4"/></g></g></g>`,
  wallet: `${shadow(116, 178, 74)}${star(28, 28, 14)}${star(182, 50, 9)}<g transform="rotate(-7 110 120)">
      <g class="card2"><rect x="60" y="14" width="106" height="74" rx="8" fill="#6c97f5" transform="rotate(-19 113 51)"/><path d="M52 62 158 26l6 17L58 80Z" fill="#142c66"/></g>
      <g class="card1"><rect x="48" y="50" width="130" height="80" rx="9" fill="#ffeccb"/><circle cx="142" cy="68" r="9" fill="#ff7436"/><circle cx="154" cy="68" r="9" fill="#ffb02e" opacity=".9"/></g>
      <rect x="34" y="82" width="160" height="102" rx="17" fill="#083f37"/><rect x="28" y="78" width="160" height="101" rx="17" fill="#0a6a58"/>
      <rect x="38" y="88" width="140" height="81" rx="10" fill="none" stroke="#7fc3a6" stroke-width="2.500" stroke-dasharray="8 6"/>
      <path d="M140 110h52q8 0 8 8v18q0 8-8 8h-52a17 17 0 0 1 0-34Z" fill="#0a5145" transform="translate(0 4)"/><path d="M140 108h52q8 0 8 8v18q0 8-8 8h-52a17 17 0 0 1 0-34Z" fill="#4eaf8d"/><circle cx="143" cy="125" r="7.500" fill="#fff2de"/></g>
      <g class="hop">${coin(44, 76, 34)}</g>`,
  basket: `${shadow(100, 176, 66)}${star(26, 48, 11)}<g class="tilt"><path d="M82 78q-14-46 12-60 10 26 2 60Z" fill="#4e9a52"/><circle cx="124" cy="62" r="24" fill="#ff6f55"/><path d="M124 40q2-12 12-16" stroke="#2f6b3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M52 76q-8-30 16-40 14 18 8 42Z" fill="#7cc06a"/><path d="M28 76h144l-15 82q-2 12-14 12H57q-12 0-14-12Z" fill="#c9843a"/><path d="M22 70h156q7 0 7 8t-7 8H22q-7 0-7-8t7-8Z" fill="#e5a251"/><path d="M62 98l6 58M100 98v58M138 98l-6 58M38 122h124" stroke="#a96a28" stroke-width="6" stroke-linecap="round"/></g>`,
  pump: `${shadow(94, 182, 62)}${star(172, 34, 10)}<path d="M132 88h14q12 0 12 12v38q0 12 10 12t10-12V78l-22-24" fill="none" stroke="#31474f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M150 46l14 14-8 14-14-12Z" fill="#31474f"/><rect x="42" y="26" width="92" height="150" rx="14" fill="#c93f2a"/><rect x="38" y="24" width="90" height="150" rx="14" fill="#f06a4c"/><rect x="52" y="40" width="62" height="46" rx="8" fill="#fff2de"/><path d="M62 72l14-18 12 12 14-16" fill="none" stroke="#3a7de0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path class="beat" d="M83 102q18 22 18 34a18 18 0 0 1-36 0q0-12 18-34Z" fill="#ffd36a"/><rect x="28" y="168" width="110" height="12" rx="6" fill="#31474f"/>`,
  pin: `<ellipse cx="100" cy="172" rx="58" ry="14" fill="#7cc06a"/><ellipse cx="100" cy="168" rx="58" ry="13" fill="#a5d98a"/>${star(30, 60, 11)}${star(172, 44, 9)}<g class="hop"><path d="M104 168Q46 112 46 74a56 56 0 0 1 114 0q0 38-56 94Z" fill="#c33d7a"/><path d="M98 166Q42 110 42 72a56 56 0 0 1 112 0q0 38-56 94Z" fill="#ee6fa3"/><circle cx="98" cy="72" r="27" fill="#fff2de"/>${heart(98, 72, 1.1, '#ee6fa3')}</g>`,
  scissors: `${shadow(100, 182, 52)}${star(30, 40, 11)}<g class="tilt"><path d="M58 20q10-4 14 6l56 102-18 12Z" fill="#c4d4da"/><path d="M142 20q-10-4-14 6L72 128l18 12Z" fill="#e6eff2"/><circle cx="100" cy="96" r="7" fill="#31474f"/><circle cx="66" cy="148" r="23" fill="none" stroke="#1f8a90" stroke-width="13"/><circle cx="134" cy="148" r="23" fill="none" stroke="#43b7bb" stroke-width="13"/></g>`,
  book: `${shadow(100, 176, 68)}${star(28, 40, 11)}<rect x="36" y="128" width="128" height="40" rx="8" fill="#3d4fb0"/><path d="M48 136h116v24H48q-8-12 0-24Z" fill="#fff2de"/><rect x="44" y="92" width="122" height="38" rx="8" fill="#e8784c"/><path d="M54 99h112v23H54q-7-11 0-23Z" fill="#fff8ea"/><g class="hop" style="--b:-4px"><path d="M100 28l74 30-74 30-74-30Z" fill="#26356f"/><path d="M62 72v22q38 20 76 0V72l-38 16Z" fill="#3d4fb0"/><path d="M164 62v32" stroke="#ffbf2e" stroke-width="6" stroke-linecap="round"/><circle cx="164" cy="98" r="8" fill="#ffbf2e"/></g>`,
  chart: `${shadow(100, 180, 70)}${star(34, 40, 11)}<rect x="34" y="122" width="34" height="54" rx="9" fill="#a5dc6d"/><rect x="82" y="94" width="34" height="82" rx="9" fill="#4eaf8d"/><rect x="130" y="62" width="34" height="114" rx="9" fill="#0a6a58"/><path d="M36 96l42-30 26 14 50-46" fill="none" stroke="#ff7c26" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 30h24v24" fill="none" stroke="#ff7c26" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  card: `${shadow(104, 172, 72)}${star(26, 38, 12)}${star(178, 34, 9)}<g class="tilt"><g transform="rotate(-9 100 104)"><rect x="42" y="42" width="136" height="90" rx="14" fill="#ffbf2e"/><rect x="22" y="66" width="146" height="96" rx="14" fill="#173f78"/><rect x="18" y="62" width="146" height="96" rx="14" fill="#4285e0"/><path d="M18 84h146v20H18Z" fill="#142c66"/><rect x="32" y="118" width="54" height="10" rx="5" fill="#dcebff"/><rect x="32" y="136" width="34" height="8" rx="4" fill="#a3cbfb"/><circle cx="130" cy="132" r="13" fill="#ff7436"/><circle cx="144" cy="132" r="13" fill="#ffd36a" opacity=".9"/></g></g>`,
  shield: `${shadow(100, 184, 50)}${star(30, 44, 11)}${star(174, 60, 9)}<path d="M104 18l66 22v48q0 62-66 92Q38 150 38 88V40Z" fill="#a63b27"/><path d="M98 16l64 22v48q0 62-64 90Q34 148 34 86V38Z" fill="#f06a4c"/><path d="M98 34l48 16v38q0 46-48 68Z" fill="#ff9273"/><path d="M68 94l22 22 40-44" fill="none" stroke="#fff2de" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`,
  label: `${shadow(104, 178, 58)}${star(168, 42, 11)}<g class="tilt"><path d="M34 40q0-12 12-12h52l74 76q8 8 0 16l-48 48q-8 8-16 0L34 94Z" fill="#0c7a60"/><path d="M28 36q0-12 12-12h52l74 76q8 8 0 16l-48 48q-8 8-16 0L28 90Z" fill="#3fb592"/><circle cx="60" cy="56" r="12" fill="#fff2de"/>${heart(100, 100, 1.5, '#fff2de')}</g>`,
  coin: coin(100, 96, 88),
  receipt: `${shadow(100, 186, 56)}<path d="M44 22h112v150l-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10Z" fill="#fff2de"/><path d="M64 56h72M64 82h72M64 108h40" stroke="#ffb070" stroke-width="10" stroke-linecap="round"/><path d="M118 108h18" stroke="#0f6a57" stroke-width="10" stroke-linecap="round"/>`,
  person: `<rect width="200" height="200" fill="#8fbcf2"/><path d="M20 200q6-52 80-52t80 52Z" fill="#e2883a"/><path d="M82 118h36v36q-18 14-36 0Z" fill="#a9673f"/><path d="M50 92q-6-60 50-60t50 60q8 34-14 40H64Q42 126 50 92Z" fill="#241a1c"/><ellipse cx="100" cy="94" rx="33" ry="38" fill="#c47e52"/><path d="M66 90q4-34 38-34 28 2 31 32-28-2-38-18-8 16-31 20Z" fill="#241a1c"/><circle cx="88" cy="98" r="3.500" fill="#241a1c"/><circle cx="112" cy="98" r="3.500" fill="#241a1c"/><path d="M88 113q12 10 24 0" stroke="#fff" stroke-width="4.500" fill="none" stroke-linecap="round"/>`,
};
export const art = (name, cls = '') => `<svg class="art art-${name} ${cls}" viewBox="0 0 200 200" aria-hidden="true">${ART[name] || ART.coins}</svg>`;
export const tile = (look, cls = '') => `<span class="tile ${cls}" style="background:${look.tint}">${art(look.art)}</span>`;

const ICON = {
  home: '<path d="M4 10.500 12 4l8 6.500V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19Z"/><path d="M9.500 20v-5a2.500 2.500 0 0 1 5 0v5"/>',
  bars: '<rect x="3" y="13" width="4.500" height="7" rx="1.600"/><rect x="9.700" y="4" width="4.500" height="16" rx="1.600"/><rect x="16.500" y="9" width="4.500" height="11" rx="1.600"/>',
  receipt: '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3h11A1.500 1.500 0 0 1 19 4.500V21l-2.300-1.600L14.300 21 12 19.400 9.700 21l-2.400-1.600L5 21Z"/><path d="M9 8h6M9 12h4"/>',
  target: '<path d="M20.500 11A8.500 8.500 0 1 1 13 3.600"/><path d="M16.200 12A4.200 4.200 0 1 1 12 7.800"/><path d="m12 12 5-5m0 0V4l3-1.500V6h3L20.500 8.500H17"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10ZM10 20a2.200 2.200 0 0 0 4 0"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M4 4l16 16M9.500 5.900A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6 7.600A16 16 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 4-.9M10 10a3 3 0 0 0 4 4"/>',
  sort: '<path d="M4 7h16M7 12h10M10 17h4"/>', down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  up: '<path d="M6 18 18 6M8 6h10v10"/>', in: '<path d="M18 6 6 18M16 18H6V8"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.600"/>',
  pencil: '<path d="m4 20 1-4.500L16.500 4a2 2 0 0 1 3 0l.5.500a2 2 0 0 1 0 3L8.500 19Z"/><path d="m14.500 6 3.500 3.500"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8"/>', save: '<path d="M12 4v11m0 0 4.500-4.500M12 15l-4.500-4.500M4 19.500h16"/>',
  wallet: '<rect x="3.500" y="8" width="17" height="12" rx="2"/><path d="M9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8M3.500 13H10m4 0h6.500M10 11.500h4v3h-4Z"/>', back: '<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 5 5"/>',
};
export const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
export const logo = `<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#0d3626"/><path d="M19 31C9 27 6 19 7 11c9 1 14 8 12 20Z" fill="#dff3b4"/><path d="M20 31c-1-10 3-18 13-20 1 11-4 18-13 20Z" fill="#a5dc6d"/><path d="M12 17q6 6 8 14 3-8 8-14" fill="none" stroke="#0d3626" stroke-width="1.800" stroke-linecap="round"/></svg>`;
