'use client';

import { useState, type ReactNode } from 'react';

// The Stoxnow terminal's company page, redrawn as a wireframe for the landing
// page: same layout, panels and colours as the app, but every value is a grey
// bar and every chart line is invented. No market data on this public page
// until the data licence allows it.
//
// Each panel is a hotspot (HOTSPOTS): hover, tap or Tab onto it and a copy
// pops out above a dimmed page, with a short explanation beside it.

const W = 1400;
const H = 1400;

const C = {
  frame: '#111113',
  panel: '#18181b',
  line: '#2a2a2e',
  label: '#7d7d85',
  text: '#d4d4d8',
  bar: '#3a3a40',
  barHi: '#55555c',
  green: '#3ddc84',
  red: '#e5484d',
  orange: '#e8833a',
  yellow: '#f5c842',
  blue: '#4c8dff',
  cyan: '#5ad1f0',
  purple: '#a78bfa',
};

const MONO = { fontFamily: 'var(--mono)' };

// Deterministic pseudo-random walk, so the illustration is identical on every build.
function walk(seed: number, n: number, drift: number[], vol: number): number[] {
  let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296) - 0.5;
  const out: number[] = [];
  let v = 0;
  for (let i = 0; i < n; i++) {
    const d = drift[Math.min(drift.length - 1, Math.floor((i / n) * drift.length))];
    v += d + rnd() * vol;
    out.push(v);
  }
  return out;
}

// SVG path of a series stretched to fill x0–x1 and yTop–yBottom.
function path(values: number[], x0: number, x1: number, yTop: number, yBottom: number): string {
  const lo = Math.min(...values), hi = Math.max(...values);
  const step = (x1 - x0) / (values.length - 1);
  const y = (v: number) => yBottom - ((v - lo) / (hi - lo)) * (yBottom - yTop);
  return values.map((v, i) => `${i ? 'L' : 'M'}${(x0 + i * step).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
}

function Bar({ x, y, w, h = 8, c = C.bar, o = 1 }: { x: number; y: number; w: number; h?: number; c?: string; o?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} opacity={o} />;
}

function Panel({ x, y, w, h, stroke = C.line, dash }: { x: number; y: number; w: number; h: number; stroke?: string; dash?: boolean }) {
  return <rect x={x} y={y} width={w} height={h} rx={8} fill={C.panel} stroke={stroke} strokeDasharray={dash ? '4 4' : undefined} />;
}

function Label({ x, y, children, anchor = 'start', c = C.label, size = 9.5 }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end'; c?: string; size?: number }) {
  return <text x={x} y={y} fill={c} fontSize={size} letterSpacing={1.2} textAnchor={anchor} style={MONO}>{children}</text>;
}

function Title({ x, y, children, anchor = 'start' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end' }) {
  return <text x={x} y={y} fill={C.text} fontSize={11} fontWeight={500} textAnchor={anchor}>{children}</text>;
}

function Gauge({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => `${cx + r * Math.cos(a)} ${cy - r * Math.sin(a)}`;
    return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
  };
  return (
    <g fill="none" strokeWidth={5}>
      <path d={arc(Math.PI, Math.PI * 0.66)} stroke={C.green} />
      <path d={arc(Math.PI * 0.66, Math.PI * 0.33)} stroke={C.yellow} />
      <path d={arc(Math.PI * 0.33, 0)} stroke={C.red} />
      <line x1={cx} y1={cy} x2={cx - r * 0.75} y2={cy - r * 0.45} stroke="#e4e4e7" strokeWidth={2} />
    </g>
  );
}

// The page's three columns, numbered like the sections under the mockup.
const TOP = 52;   // room above the frame for the zone labels
const ZONES: [string, number, number, string][] = [
  ['01 · MARKET', 4, 152, C.cyan],
  ['02 · COMPANY LOOKUP', 160, 1214, C.purple],
  ['03 · USER INPUT', 1222, 1396, C.yellow],
];

type Zone = 0 | 1 | 2;   // index into ZONES
type Hotspot = { zone: Zone; box: [number, number, number, number]; title: string; text: string };

const HOTSPOTS: Record<string, Hotspot> = {
  tension: { zone: 0, box: [6, 126, 138, 86], title: 'Valuation Tension',
    text: 'How expensive the tech market is today compared with its own ten-year trend, on a 0–100 scale. Low means cheaper than usual, high means stretched.' },
  gpgrowth: { zone: 0, box: [6, 220, 138, 94], title: 'Index TTM GP growth',
    text: 'How fast the gross profit of the whole tech index grew over the last twelve months, and whether that growth is speeding up or slowing down.' },
  volatility: { zone: 0, box: [6, 322, 138, 78], title: 'Market volatility',
    text: 'How nervous the market is right now compared with normal: calm, elevated or stressed, at a glance.' },
  updated: { zone: 0, box: [6, 408, 138, 80], title: 'Updated financials',
    text: 'Companies that published new quarterly results today. Their figures are refreshed across the terminal as soon as they land.' },
  sector: { zone: 0, box: [6, 498, 138, 262], title: 'Sector map',
    text: 'Every industry of the sector, sized by market cap and coloured by today’s move, so you see what is driving the day.' },
  header: { zone: 1, box: [185, 48, 1005, 122], title: 'Company lookup',
    text: 'Search any of the 700+ tech companies, or step to the next one by market-cap rank. Sector, industry, market, size, country and what the business does sit right under the name.' },
  kpis: { zone: 1, box: [185, 180, 1005, 84], title: 'Key figures',
    text: 'The essentials in one row: price, revenue multiple, buybacks or dilution, EBITDA margin and trading volume, next to your own outlook and price target.' },
  range: { zone: 1, box: [200, 280, 975, 66], title: 'Price range',
    text: 'Where today’s price sits between the bear case, the one-year low, the bull case and the all-time high, and where the community’s price target lands.' },
  chart: { zone: 1, box: [185, 362, 593, 398], title: 'Valuation history',
    text: 'The company’s market cap / gross profit multiple over time, against its peers, so you see whether it is priced above or below its usual range.' },
  score: { zone: 1, box: [793, 362, 395, 398], title: 'Score & big-move setup',
    text: 'Valuation against fair value, a composite score, and a checklist of the conditions that often come before a big move. The radar compares the company with its peers on growth, margins, valuation and momentum.' },
  constellation: { zone: 1, box: [185, 776, 495, 294], title: 'Constellation chart',
    text: 'Every peer placed by growth (across) and valuation (up). Above the blue fair-value line, a company is priced for more than its growth; below it, there is room to re-rate. The yellow trail is the company’s path over two years.' },
  matrix: { zone: 1, box: [695, 776, 495, 294], title: 'Scenario matrix',
    text: 'A one-year price for every mix of growth scenario (rows) and valuation multiple (columns), from bear to bull. Green cells sit above today’s price, red cells below.' },
  income: { zone: 1, box: [185, 1086, 495, 294], title: 'Income statement',
    text: 'Eight quarters of revenue and net income, with gross and EBITDA margins on top, so growth and profitability read together.' },
  balance: { zone: 1, box: [695, 1086, 495, 294], title: 'Balance sheet & cash flow',
    text: 'Cash, debt and cash flow quarter by quarter, and how many years it would take to pay the debt off.' },
  ranking: { zone: 2, box: [1228, 126, 160, 120], title: 'My ranking',
    text: 'Your price targets are scored against the Nasdaq-100 (QQQ) once they resolve. The better your calls, the higher you rank.' },
  outlook: { zone: 2, box: [1228, 254, 160, 98], title: 'Users’ outlook',
    text: 'What the community thinks of the company, from bearish to bullish, averaged across users.' },
  usertarget: { zone: 2, box: [1228, 360, 160, 88], title: 'Users’ price target',
    text: 'The community’s average one-year price target, and how far it sits from today’s price.' },
  analysts: { zone: 2, box: [1228, 456, 160, 106], title: 'Analysts’ price target',
    text: 'Wall Street analysts’ average one-year target and their range, side by side with the community’s.' },
  activity: { zone: 2, box: [1228, 570, 160, 190], title: 'Activity',
    text: 'The latest price-target changes from users and analysts, as they happen.' },
};

type HotOn = { enter: (id: string) => void; leave: (id: string) => void };

// A panel that reacts to hover (mouse), tap (touch) and focus (keyboard).
function Hot({ id, on, children }: { id: string; on: HotOn; children: ReactNode }) {
  const [x, y, w, h] = HOTSPOTS[id].box;
  return (
    <g id={`tm-${id}`} className="tm-hot" tabIndex={0} role="button" aria-label={HOTSPOTS[id].title}
      aria-describedby="tm-tip"
      onPointerEnter={e => { if (e.pointerType === 'mouse') on.enter(id); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') on.leave(id); }}
      onClick={e => { e.stopPropagation(); on.enter(id); }}
      onFocus={() => on.enter(id)}
      onBlur={() => on.leave(id)}>
      <rect x={x} y={y} width={w} height={h} fill="transparent" />
      {children}
    </g>
  );
}

const KPIS: [string, string][] = [
  ['LAST PRICE', C.red],
  ['MC / TTM REV', C.yellow],
  ['SHARES OUT Δ', C.green],
  ['EBITDA MARGIN', C.green],
  ['VOLUME', ''],
  ['MY OUTLOOK', C.green],
  ['MY PRICE TARGET (1Y)', C.green],
];

// Price range: position along the line (0–1), label, colour, label above?
const RANGE: [number, string, string, boolean][] = [
  [0.03, 'BEAR', C.red, true],
  [0.13, '1Y LOW', C.orange, false],
  [0.31, 'CURRENT', C.cyan, true],
  [0.80, 'BULL', C.green, true],
  [0.97, 'ATH', C.yellow, true],
  [0.985, 'USER PRICE TARGET', C.purple, false],
];

const RADAR: [string, string, number, number, number][] = [
  // label, colour, company, peers, index (0–1 of the radius)
  ['GP growth', C.green, 0.95, 0.7, 0.5],
  ['Gross margin', C.green, 0.8, 0.6, 0.55],
  ['FCF margin', C.green, 0.9, 0.75, 0.5],
  ['Valuation', C.red, 0.45, 0.6, 0.55],
  ['Momentum', C.red, 0.4, 0.75, 0.5],
];

// Lower half of the page: four 495 × 294 panels in the centre column.
const PW = 495, PH = 294;

function Constellation({ x, y }: { x: number; y: number }) {
  const px0 = x + 40, px1 = x + PW - 30, py0 = y + 54, py1 = y + 244;
  // Fair-value line: flat, rising, flat (fractions of the plot box).
  const fv: [number, number][] = [[0, 0.66], [0.15, 0.66], [0.62, 0.32], [1, 0.32]];
  const X = (f: number) => px0 + f * (px1 - px0), Y = (f: number) => py0 + f * (py1 - py0);
  const fvLine = fv.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b)}`).join(' ');
  const dots = walk(5, 70, [0], 1).map((_, i) => {
    const r = walk(100 + i, 2, [0], 1);
    return [X(0.05 + ((i * 37) % 89) / 100), Y(0.12 + (((i * 53) % 83) / 100) + r[1] * 0.08)];
  });
  const trail: [number, number, string?][] = [
    [0.99, 0.12, '2Y'], [0.81, 0.16], [0.81, 0.21], [0.55, 0.2], [0.55, 0.26],
    [0.62, 0.24, '6M'], [0.52, 0.18], [0.51, 0.08], [0.52, 0.11, '1Y'], [0.53, 0.07], [0.52, 0.17], [0.6, 0.28], [0.69, 0.44],
  ];
  const [ex, ey] = [X(0.69), Y(0.48)];
  return (
    <g>
      <Panel x={x} y={y} w={PW} h={PH} />
      <text x={x + PW / 2} y={y + 32} fill={C.label} fontSize={11} textAnchor="middle">Constellation Chart</text>
      <rect x={px0} y={py0} width={px1 - px0} height={py1 - py0} fill="#2a1a1d" opacity={0.7} />
      <path d={`${fvLine} L${px1} ${py1} L${px0} ${py1} Z`} fill="#1b2b20" />
      {[0.1, 0.28, 0.46, 0.64, 0.82].map(f => <line key={f} x1={X(f)} y1={py0} x2={X(f)} y2={py1} stroke="#000" opacity={0.25} />)}
      <path d={fvLine} stroke="#7cc4f5" strokeWidth={1.5} fill="none" />
      {dots.map(([a, b], i) => b < py1 && <circle key={i} cx={a} cy={b} r={1.8} fill="#6b6b73" />)}
      <text x={px0 + 4} y={py0 + 18} fill={C.red} fontSize={8.5} fontWeight={600}>ABOVE FAIR VALUE</text>
      <text x={px1 - 6} y={py1 - 18} fill={C.green} fontSize={8.5} fontWeight={600} textAnchor="end">BELOW FAIR VALUE</text>
      <text x={px0 + 4} y={py0 - 4} fill={C.label} fontSize={7.5}>MC / TTM GP</text>
      <text x={px1 - 6} y={py1 - 5} fill={C.label} fontSize={7.5} textAnchor="end">TTM GP growth →</text>
      <path d={trail.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b)}`).join(' ')} stroke={C.yellow} strokeWidth={1.2} fill="none" opacity={0.75} />
      {trail.map(([a, b, l], i) => (
        <g key={i}>
          <circle cx={X(a)} cy={Y(b)} r={l ? 3.5 : 2} fill={C.yellow} />
          {l && <text x={X(a) + 6} y={Y(b) - 4} fill={C.yellow} fontSize={8} fontWeight={600}>{l}</text>}
        </g>
      ))}
      <path d={`M${ex - 8} ${ey} H${ex + 8} M${ex} ${ey - 8} V${ey + 8}`} stroke="#fff" strokeWidth={1.5} />
    </g>
  );
}

const SCEN: [string, string][] = [
  ['Momentum', C.green], ['Fading', C.yellow], ['Stagnation', C.orange], ['Reversion', C.red], ['Downturn', C.red],
];
// Cell shade per scenario row × multiple column: 2 = strong green … -2 = strong red.
const SHADE = [
  [1, 2, 2, 2, 2],
  [0, 1, 1, 1, 2],
  [-1, -1, -1, -1, 0],
  [-1, -1, -0.5, -0.5, 2],
  [-2, -1, -1, -1, 0],
];
const SHADE_FILL: Record<string, string> = { '2': '#3f7a4c', '1': '#2f5a3a', '0': '#23302a', '-0.5': '#3a2826', '-1': '#4a2a27', '-2': '#5c2e29' };

function ScenarioMatrix({ x, y }: { x: number; y: number }) {
  const c0 = x + 165, cw = 62, rh = 34, r0 = y + 66;
  return (
    <g>
      <Panel x={x} y={y} w={PW} h={PH} />
      <Label x={x + 24} y={y + 38} size={8}>GP 1Y ↓</Label>
      <Label x={x + 24} y={y + 52} size={8}>MC/GP 1Y →</Label>
      {['Bear', 'Low', 'Median', 'High', 'Bull'].map((t, i) => (
        <g key={t}>
          <text x={c0 + i * cw + cw / 2 - 1} y={y + 38} fill={C.text} fontSize={10} fontWeight={600} textAnchor="middle" style={MONO}>{t}</text>
          <Bar x={c0 + i * cw + cw / 2 - 15} y={y + 46} w={28} h={6} c={i ? C.green : C.red} o={0.6} />
        </g>
      ))}
      {SCEN.map(([name, c], r) => {
        const yy = r0 + r * rh;
        return (
          <g key={name}>
            <circle cx={x + 28} cy={yy + rh / 2 - 2} r={3.5} fill={c} />
            <text x={x + 38} y={yy + rh / 2 + 1.5} fill={C.text} fontSize={10} style={MONO}>{name}</text>
            <Bar x={c0 - 34} y={yy + rh / 2 - 5} w={26} h={6} c={r === 4 ? C.red : C.green} o={0.6} />
            {SHADE[r].map((sh, i) => {
              const cx = c0 + i * cw;
              const picked = r === 2 && i === 2;
              return (
                <g key={i}>
                  <rect x={cx} y={yy} width={cw - 3} height={rh - 3} rx={2} fill={SHADE_FILL[String(sh)]}
                    stroke={picked ? '#fff' : 'none'} strokeWidth={1.5} />
                  <Bar x={cx + 14} y={yy + 8} w={cw - 31} h={6} c="#e4e4e7" o={0.55} />
                  <Bar x={cx + 18} y={yy + 19} w={cw - 39} h={5} c="#e4e4e7" o={0.3} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

function Axes({ x0, x1, y0, y1, right }: { x0: number; x1: number; y0: number; y1: number; right?: boolean }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <g>
      {ticks.map(f => {
        const yy = y1 - f * (y1 - y0);
        return (
          <g key={f}>
            <line x1={x0} y1={yy} x2={x1} y2={yy} stroke={C.line} strokeDasharray="3 4" />
            <Bar x={x0 - 34} y={yy - 3} w={26} h={6} />
            {right && <Bar x={x1 + 8} y={yy - 3} w={20} h={6} />}
          </g>
        );
      })}
      <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="#4a4a52" />
      <line x1={x0} y1={y1} x2={x1} y2={y1} stroke="#4a4a52" />
      {right && <line x1={x1} y1={y0} x2={x1} y2={y1} stroke="#4a4a52" />}
    </g>
  );
}

function IncomeStatement({ x, y }: { x: number; y: number }) {
  const x0 = x + 60, x1 = x + PW - 50, y0 = y + 64, y1 = y + 236;
  const slot = (x1 - x0) / 8;
  const rev = [0.33, 0.37, 0.41, 0.46, 0.53, 0.62, 0.73, 0.88];
  const ni = [0.17, 0.17, 0.2, 0.23, 0.27, 0.36, 0.44, 0.52];
  const gpm = [0.8, 0.75, 0.745, 0.748, 0.755, 0.79, 0.795, 0.795];
  const ebm = [0.7, 0.66, 0.67, 0.68, 0.71, 0.81, 0.82, 0.81];
  const line = (v: number[]) => v.map((f, i) => `${i ? 'L' : 'M'}${x0 + slot * (i + 0.5)} ${y1 - f * (y1 - y0)}`).join(' ');
  return (
    <g>
      <Panel x={x} y={y} w={PW} h={PH} />
      <text x={x + PW / 2} y={y + 36} fill={C.text} fontSize={15} fontWeight={500} textAnchor="middle">Income Statement</text>
      <Axes x0={x0} x1={x1} y0={y0} y1={y1} right />
      {rev.map((f, i) => {
        const bx = x0 + slot * i + slot * 0.12, bw = slot * 0.36;
        return (
          <g key={i}>
            <rect x={bx} y={y1 - f * (y1 - y0)} width={bw} height={f * (y1 - y0)} rx={1.5} fill={C.blue} opacity={0.85} />
            <rect x={bx + bw + 2} y={y1 - ni[i] * (y1 - y0)} width={bw} height={ni[i] * (y1 - y0)} rx={1.5} fill={C.green} opacity={0.85} />
            <Bar x={x0 + slot * (i + 0.5) - 1.5} y={y1 + 8} w={3} h={14} />
          </g>
        );
      })}
      <path d={line(ebm)} stroke={C.red} strokeWidth={1.6} fill="none" />
      <path d={line(gpm)} stroke={C.purple} strokeWidth={1.6} fill="none" />
      {[ebm, gpm].map((v, k) => v.map((f, i) => (
        <circle key={`${k}${i}`} cx={x0 + slot * (i + 0.5)} cy={y1 - f * (y1 - y0)} r={2.8} fill={k ? C.purple : C.red} />
      )))}
      {([['EBITDA Margin', C.red, 64], ['Gross Profit Margin', C.purple, 162], ['Net Income', C.green, 290], ['Revenue', C.blue, 376]] as const).map(([t, c, dx]) => (
        <g key={t}>
          <rect x={x + dx} y={y + 266} width={7} height={7} fill={c} />
          <text x={x + dx + 11} y={y + 273} fill={c} fontSize={9.5}>{t}</text>
        </g>
      ))}
    </g>
  );
}

function BalanceSheet({ x, y }: { x: number; y: number }) {
  const x0 = x + 60, x1 = x + PW - 30, y0 = y + 64, y1 = y + 256;
  const slot = (x1 - x0) / 8;
  const a = [0.21, 0.37, 0.28, 0.28, 0.26, 0.33, 0.56, 0.73];
  const b = [0.25, 0.25, 0.26, 0.26, 0.28, 0.32, 0.97, 0.95];
  const c = [0.02, 0.03, 0.04, 0.04, 0.03, 0.04, 0.06, 0.11];
  return (
    <g>
      <Panel x={x} y={y} w={PW} h={PH} />
      <text x={x + PW / 2} y={y + 36} fill={C.text} fontSize={15} fontWeight={500} textAnchor="middle">Balance Sheet &amp; Cash Flow</text>
      <Axes x0={x0} x1={x1} y0={y0} y1={y1} />
      {a.map((f, i) => {
        const bw = slot * 0.22, bx = x0 + slot * i + slot * 0.14;
        return (
          <g key={i}>
            <rect x={bx} y={y1 - f * (y1 - y0)} width={bw} height={f * (y1 - y0)} rx={1.5} fill={C.blue} opacity={0.85} />
            <rect x={bx + bw + 3} y={y1 - b[i] * (y1 - y0)} width={bw} height={b[i] * (y1 - y0)} rx={1.5} fill={C.red} opacity={0.85} />
            <rect x={bx + 2 * bw + 6} y={y1 - c[i] * (y1 - y0)} width={bw} height={c[i] * (y1 - y0)} rx={1.5} fill={C.yellow} opacity={0.85} />
            <Bar x={x0 + slot * (i + 0.5) - 1.5} y={y1 + 8} w={3} h={14} />
          </g>
        );
      })}
      <rect x={x0 + 8} y={y0 + 4} width={88} height={54} rx={4} fill={C.frame} stroke={C.line} />
      <Label x={x0 + 16} y={y0 + 18} size={7.5}>DEBT PAYOFF</Label>
      <Bar x={x0 + 16} y={y0 + 26} w={60} h={10} c={C.barHi} />
      <Bar x={x0 + 22} y={y0 + 44} w={44} h={6} c={C.green} o={0.6} />
    </g>
  );
}

export default function TerminalMockup() {
  const [active, setActive] = useState<string | null>(null);
  const on: HotOn = {
    enter: id => setActive(id),
    leave: id => setActive(a => (a === id ? null : a)),
  };
  const hs = active ? HOTSPOTS[active] : null;

  // Centre column
  const cx0 = 185, cx1 = 1190;
  const kpiW = (cx1 - cx0 - 6 * 10) / 7;
  const rx0 = 210, rx1 = 1165, ry = 316;

  // Chart
  const chartX0 = 232, chartX1 = 700;
  const red = walk(7, 240, [0.25, 0.1, -0.05, 0.15, -0.6], 4.2);
  const green = walk(21, 240, [0.05, 0.25, 0.2, 0.35, -0.5], 4.0);
  const blue = walk(42, 240, [0.05, 0.12, 0.05, -0.05, -0.25], 2.4);

  // Radar
  const radC = { x: 990, y: 652 }, radR = 62;
  const pt = (i: number, f: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / RADAR.length;
    return [radC.x + Math.cos(a) * radR * f, radC.y + Math.sin(a) * radR * f];
  };
  const poly = (k: 2 | 3 | 4) => RADAR.map((r, i) => pt(i, r[k]).join(',')).join(' ');

  return (
    <div style={{ position: 'relative' }} onClick={() => setActive(null)}>
    <svg viewBox={`0 ${-TOP} ${W} ${H + TOP}`} style={{ display: 'block', width: '100%', height: 'auto', fontFamily: 'var(--sans)' }}
      role="group" aria-label="Illustration of the STOX|NOW terminal's company page: market readings on the left, the company's key figures, price range, valuation chart and score radar in the centre, community price targets and activity on the right. Values are hidden. Select a panel for a short explanation.">
      <defs>
        <clipPath id="tm-clip"><rect width={W} height={H} rx={14} /></clipPath>
      </defs>

      <g clipPath="url(#tm-clip)">
        <rect width={W} height={H} fill={C.frame} />
        {ZONES.map(([name, x0, x1, c]) => (
          <rect key={name} x={x0} y={44} width={x1 - x0} height={H - 48} rx={10} fill={c} opacity={0.045} />
        ))}

        {/* Top bar */}
        <rect x={12} y={6} width={210} height={30} rx={15} fill={C.panel} stroke={C.line} />
        {[0, 1, 2, 3, 4].map(i => (
          <circle key={i} cx={40 + i * 40} cy={21} r={5} fill="none" stroke={i === 3 ? C.blue : i === 4 ? C.red : C.label} strokeWidth={1.5} />
        ))}
        <rect x={232} y={6} width={104} height={30} rx={15} fill={C.panel} stroke={C.line} />
        <circle cx={250} cy={21} r={6} fill="none" stroke={C.yellow} strokeWidth={1.3} />
        <path d="M248 18 L253 21 L248 24 Z" fill={C.yellow} />
        <text x={262} y={25} fill={C.yellow} fontSize={11}>Take a tour</text>
        <image href="/stoxnow-logo-white.svg" x={W / 2 - 60} y={9} width={120} height={23} />
        <rect x={1262} y={6} width={128} height={30} rx={15} fill={C.panel} stroke={C.line} />
        <circle cx={1282} cy={21} r={6} fill="none" stroke={C.label} strokeWidth={1.3} />
        <Bar x={1296} y={17} w={72} />
        <line x1={0} y1={40} x2={W} y2={40} stroke={C.line} />

        {/* Left column: market data */}
        <line x1={156} y1={40} x2={156} y2={H} stroke={C.line} />
        <Label x={12} y={76}>« COLLAPSE</Label>
        <Label x={12} y={110} c={C.text} size={10}>MARKET DATA</Label>

        <Hot id="tension" on={on}>
        <Panel x={6} y={126} w={138} h={86} />
        <Title x={75} y={146} anchor="middle">Valuation Tension</Title>
        <Gauge cx={75} cy={196} r={30} />
        <path d="M126 160 l-6 8 h4 v10 h4 v-10 h4 Z" fill={C.red} />

        </Hot>
        <Hot id="gpgrowth" on={on}>
        <Panel x={6} y={220} w={138} h={94} />
        <Title x={75} y={240} anchor="middle">Index TTM GP growth</Title>
        <rect x={52} y={250} width={46} height={20} rx={3} fill={C.green} opacity={0.85} />
        <Bar x={45} y={280} w={60} c={C.green} o={0.5} />
        <Bar x={50} y={296} w={50} />
        <path d="M126 254 l-6 8 h4 v10 h4 v-10 h4 Z" fill={C.green} />

        </Hot>
        <Hot id="volatility" on={on}>
        <Panel x={6} y={322} w={138} h={78} />
        <Title x={75} y={342} anchor="middle">Market volatility</Title>
        <rect x={52} y={352} width={46} height={20} rx={3} fill={C.orange} opacity={0.85} />
        <Bar x={50} y={382} w={50} c={C.orange} o={0.5} />
        <path d="M126 372 l-6 -8 h4 v-10 h4 v10 h4 Z" fill={C.green} />

        </Hot>
        <Hot id="updated" on={on}>
        <Panel x={6} y={408} w={138} h={80} />
        <Title x={14} y={426}>Updated Financials</Title>
        <Label x={14} y={440} size={8}>TODAY</Label>
        <rect x={14} y={448} width={122} height={32} rx={3} fill={C.cyan} opacity={0.9} />

        </Hot>
        <Hot id="sector" on={on}>
        <Panel x={6} y={498} w={138} h={262} stroke={C.red} />
        <Title x={14} y={518}>Sector</Title>
        <Label x={14} y={532} size={8}>MARKET CAP</Label>
        <Bar x={14} y={544} w={70} h={12} c={C.barHi} />
        <Bar x={14} y={564} w={56} c={C.red} o={0.55} />
        {[[14, 586, 62, 90, 0.55], [80, 586, 56, 90, 0.75], [14, 680, 50, 60, 0.4], [68, 680, 34, 30, 0.3], [106, 680, 30, 30, 0.6], [68, 714, 68, 40, 0.45]].map(([x, y, w, h, o], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={i === 3 ? C.green : C.red} opacity={o * 0.7} />
        ))}

        </Hot>
        {/* Centre: company header */}
        <Hot id="header" on={on}>
        <Bar x={cx0} y={64} w={160} c={C.blue} o={0.6} />
        <rect x={466} y={50} width={425} height={36} rx={4} fill={C.frame} stroke="#4a4a52" />
        <Bar x={480} y={64} w={200} c={C.barHi} />
        <Bar x={1030} y={64} w={160} c={C.blue} o={0.6} />

        {[['SECTOR:', 185], ['INDUSTRY:', 330], ['MARKET:', 514], ['CAP SIZE:', 656], ['COUNTRY:', 800]].map(([l, x]) => (
          <g key={l as string}>
            <Label x={x as number} y={114}>{l as string}</Label>
            <Bar x={(x as number) + (l as string).length * 7.4} y={106} w={60} c={C.barHi} />
          </g>
        ))}

        <rect x={cx0} y={130} width={cx1 - cx0} height={38} rx={6} fill={C.panel} />
        <Label x={cx0 + 14} y={153}>BUSINESS DESCRIPTION:</Label>
        <Bar x={cx0 + 162} y={145} w={640} />

        </Hot>
        <Hot id="kpis" on={on}>
        {/* KPI cards */}
        {KPIS.map(([label, c], i) => {
          const x = cx0 + i * (kpiW + 10), mid = x + kpiW / 2;
          return (
            <g key={label}>
              <Panel x={x} y={180} w={kpiW} h={84} />
              <Label x={mid} y={200} anchor="middle" size={9}>{label}</Label>
              {label === 'VOLUME' ? (
                <>
                  <Gauge cx={mid} cy={232} r={14} />
                  <Bar x={mid - 22} y={242} w={44} c={C.barHi} />
                </>
              ) : label === 'MY OUTLOOK' ? (
                <>
                  {[0, 1, 2, 3, 4].map(d => <circle key={d} cx={mid - 40 + d * 20} cy={218} r={7} fill={C.green} opacity={0.85} />)}
                  <Bar x={mid - 20} y={238} w={40} c={c} o={0.5} />
                </>
              ) : (
                <>
                  <Bar x={mid - 32} y={212} w={64} h={12} c={C.barHi} />
                  <Bar x={mid - 24} y={236} w={48} c={c} o={0.5} />
                </>
              )}
            </g>
          );
        })}

        </Hot>
        <Hot id="range" on={on}>
        {/* Price range */}
        <line x1={rx0} y1={ry} x2={rx1} y2={ry} stroke="#4a4a52" strokeWidth={1.5} />
        {RANGE.map(([f, label, c, above]) => {
          const x = rx0 + f * (rx1 - rx0);
          const current = label === 'CURRENT';
          return (
            <g key={label}>
              {current
                ? <><circle cx={x} cy={ry} r={11} fill="none" stroke={C.blue} strokeWidth={2} /><circle cx={x} cy={ry} r={6} fill={C.cyan} /></>
                : <circle cx={x} cy={ry} r={3.5} fill={c} />}
              <Label x={x} y={above ? ry - 26 : ry + 18} anchor={f > 0.95 ? 'end' : 'middle'} c={c} size={9}>{label}</Label>
              <Bar x={f > 0.95 ? x - 46 : x - 22} y={above ? ry - 20 : ry + 24} w={f > 0.95 ? 46 : 44} h={7} c={C.barHi} />
            </g>
          );
        })}

        </Hot>
        <Hot id="chart" on={on}>
        {/* Valuation chart */}
        <Panel x={cx0} y={362} w={593} h={398} />
        <Bar x={207} y={384} w={150} h={12} c={C.barHi} />
        <Bar x={365} y={386} w={44} c={C.red} o={0.55} />
        <rect x={207} y={410} width={370} height={26} rx={4} fill="#202024" />
        {['YTD', '1M', '3M', '6M', '1Y', '2Y', '3Y', '4Y', '5Y'].map((t, i) => (
          <g key={t}>
            {t === '2Y' && <rect x={207 + i * 40 + 2} y={412} width={36} height={22} rx={3} fill={C.blue} />}
            <text x={207 + i * 40 + 20} y={427} fill={t === '2Y' ? '#fff' : C.label} fontSize={10.5} textAnchor="middle">{t}</text>
          </g>
        ))}
        <text x={0} y={0} fill={C.label} fontSize={8.5} transform="translate(226 600) rotate(-90)" textAnchor="middle">MC / Gross Profit</text>
        <line x1={chartX0} y1={460} x2={chartX0} y2={740} stroke="#4a4a52" />
        {[480, 556, 632, 708].map(y => (
          <g key={y}>
            <line x1={chartX0 - 4} y1={y} x2={chartX0} y2={y} stroke="#4a4a52" />
            <line x1={chartX0} y1={y} x2={chartX1} y2={y} stroke={C.line} strokeDasharray="2 4" />
          </g>
        ))}
        <path d={path(red, chartX0, chartX1, 470, 690)} stroke={C.red} strokeWidth={1.3} fill="none" />
        <path d={path(blue, chartX0, chartX1, 580, 700)} stroke={C.blue} strokeWidth={1.3} fill="none" />
        <path d={path(green, chartX0, chartX1, 465, 670)} stroke={C.green} strokeWidth={1.3} fill="none" />
        <rect x={706} y={640} width={50} height={16} rx={3} fill={C.green} />

        </Hot>
        <Hot id="score" on={on}>
        {/* Score panel */}
        <Panel x={793} y={362} w={395} h={398} />
        {['CURRENT VALUATION', 'VS FAIR VALUE', 'COMP SCORE'].map((t, i) => {
          const x = 813 + i * 124, mid = x + 54;
          return (
            <g key={t}>
              <Panel x={x} y={382} w={108} h={80} dash />
              <Label x={mid} y={402} anchor="middle" size={7.5}>{t}</Label>
              <Bar x={mid - 24} y={414} w={48} h={13} c={i === 1 ? C.red : C.green} o={0.6} />
              <Bar x={mid - 18} y={440} w={36} h={6} />
            </g>
          );
        })}
        <Label x={990} y={494} anchor="middle" size={9.5}>BIG-MOVE SETUP</Label>
        {[[860, 506, 120], [1000, 506, 120], [860, 532, 120], [1000, 532, 120]].map(([x, y, w], i) => (
          <rect key={i} x={x} y={y} width={w} height={18} rx={9} fill="none" stroke={i === 0 ? '#4a4a52' : C.green} opacity={i === 0 ? 1 : 0.7} />
        ))}
        {[0.33, 0.66, 1].map(f => (
          <polygon key={f} points={RADAR.map((_, i) => pt(i, f).join(',')).join(' ')} fill="none" stroke={C.line} />
        ))}
        <polygon points={poly(4)} fill="none" stroke={C.yellow} strokeDasharray="3 3" opacity={0.8} />
        <polygon points={poly(3)} fill={C.purple} fillOpacity={0.18} stroke={C.purple} />
        <polygon points={poly(2)} fill={C.blue} fillOpacity={0.3} stroke={C.blue} strokeWidth={1.5} />
        {RADAR.map(([label, c], i) => {
          const [x, y] = pt(i, 1.38);
          const w = label.length * 6.2 + 16;
          return (
            <g key={label}>
              <rect x={x - w / 2} y={y - 9} width={w} height={18} rx={3} fill={C.frame} stroke={c} />
              <text x={x} y={y + 3.5} fill={c} fontSize={10} textAnchor="middle">{label}</text>
            </g>
          );
        })}

        </Hot>
        {/* Right column: user input */}
        <line x1={1218} y1={40} x2={1218} y2={H} stroke={C.line} />
        <Label x={1388} y={76} anchor="end">COLLAPSE »</Label>
        <Label x={1232} y={110} c={C.text} size={10}>USER INPUT</Label>

        <Hot id="ranking" on={on}>
        <Panel x={1228} y={126} w={160} h={120} />
        <Title x={1238} y={146}>My Ranking</Title>
        <Label x={1238} y={160} size={8}>PRICE TARGETS VS QQQ</Label>
        <Bar x={1238} y={172} w={40} h={14} c={C.barHi} />
        <Bar x={1238} y={196} w={120} h={6} />
        <Bar x={1238} y={210} w={80} h={6} />
        <Bar x={1238} y={226} w={130} h={6} c={C.red} o={0.4} />

        </Hot>
        <Hot id="outlook" on={on}>
        <Panel x={1228} y={254} w={160} h={98} />
        <Bar x={1238} y={268} w={36} h={8} c={C.barHi} />
        <Label x={1238} y={292} size={8}>USERS' OUTLOOK</Label>
        <Bar x={1238} y={302} w={70} h={14} c={C.green} o={0.6} />
        <Bar x={1238} y={324} w={80} h={6} />
        <rect x={1238} y={338} width={140} height={4} rx={2} fill={C.green} opacity={0.8} />

        </Hot>
        <Hot id="usertarget" on={on}>
        <Panel x={1228} y={360} w={160} h={88} />
        <Label x={1238} y={380} size={8}>USERS' PRICE TARGET (1Y)</Label>
        <Bar x={1238} y={392} w={70} h={14} c={C.barHi} />
        <Bar x={1238} y={414} w={100} h={7} c={C.green} o={0.5} />
        <Bar x={1238} y={430} w={40} h={6} />

        </Hot>
        <Hot id="analysts" on={on}>
        <Panel x={1228} y={456} w={160} h={106} />
        <Label x={1238} y={476} size={8}>ANALYSTS' PRICE TARGET</Label>
        <Bar x={1238} y={488} w={74} h={14} c={C.barHi} />
        <Bar x={1238} y={510} w={104} h={7} c={C.green} o={0.5} />
        <Bar x={1238} y={526} w={124} h={6} />
        <Bar x={1238} y={540} w={50} h={6} />

        </Hot>
        <Hot id="activity" on={on}>
        <Panel x={1228} y={570} w={160} h={190} />
        <Label x={1238} y={590} size={8}>ACTIVITY</Label>
        {[0, 1, 2].map(i => {
          const y = 606 + i * 48;
          return (
            <g key={i}>
              <line x1={1240} y1={y - 4} x2={1240} y2={y + 34} stroke={C.line} strokeWidth={2} />
              <Bar x={1248} y={y} w={64} h={7} c={C.barHi} />
              <Bar x={1330} y={y} w={44} h={6} />
              <Bar x={1248} y={y + 14} w={110} h={6} />
              <Bar x={1248} y={y + 26} w={74} h={6} />
            </g>
          );
        })}

        </Hot>
        <Hot id="constellation" on={on}><Constellation x={cx0} y={776} /></Hot>
        <Hot id="matrix" on={on}><ScenarioMatrix x={695} y={776} /></Hot>
        <Hot id="income" on={on}><IncomeStatement x={cx0} y={1086} /></Hot>
        <Hot id="balance" on={on}><BalanceSheet x={695} y={1086} /></Hot>
        {ZONES.map(([name, x0, x1, c]) => (
          <rect key={name} x={x0} y={44} width={x1 - x0} height={H - 48} rx={10} fill="none" stroke={c} strokeWidth={1.5} strokeDasharray="6 5" opacity={0.6} />
        ))}
      </g>
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={14} fill="none" stroke={C.line} />

      {/* Active panel: dim everything, then redraw that panel (a <use> copy) enlarged on top */}
      {hs && active && (() => {
        const [x, y, w, h] = hs.box;
        const c = ZONES[hs.zone][3];
        const scale = w > 400 ? 1.03 : w > 200 ? 1.06 : 1.12;
        // Side columns grow inward, so the copy isn't cut by the frame edge.
        const ox = hs.zone === 0 ? x - 6 : hs.zone === 2 ? x + w + 6 : x + w / 2;
        return (
          <g pointerEvents="none">
            <rect className="tm-dim" x={0} y={-TOP} width={W} height={H + TOP} fill="#000" opacity={0.55} />
            <g key={active} className="tm-pop" style={{ transformOrigin: `${ox}px ${y + h / 2}px`, ['--s' as string]: scale, filter: `drop-shadow(0 0 14px ${c}66)` }}>
              <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={12} fill={C.frame} />
              <use href={`#tm-${active}`} />
              <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={12} fill="none" stroke={c} strokeWidth={1.5} />
            </g>
          </g>
        );
      })()}

      {/* Zone labels above the frame, each over a bracket spanning its column */}
      {ZONES.map(([name, x0, x1, c]) => (
        <g key={name}>
          <text x={(x0 + x1) / 2} y={-24} fill={c} fontSize={13} fontWeight={500} letterSpacing={2} textAnchor="middle" style={MONO}>{name}</text>
          <path d={`M${x0 + 2} -6 V-12 H${x1 - 2} V-6`} fill="none" stroke={c} strokeWidth={1.5} />
        </g>
      ))}
    </svg>
    <Tip id={active} />
    </div>
  );
}

// The explanation box, in HTML so the text wraps: beside the panel (right, or
// left near the right edge), or under it for the full-width rows.
function Tip({ id }: { id: string | null }) {
  if (!id) return <div id="tm-tip" hidden />;
  const { box: [x, y, w, h], zone, title, text } = HOTSPOTS[id];
  const c = ZONES[zone][3];
  const pctX = (v: number) => `${(v / W) * 100}%`;
  const pctY = (v: number) => `${((v + TOP) / (H + TOP)) * 100}%`;
  const pos: React.CSSProperties =
    w > 900 ? { left: pctX(x + 40), top: pctY(y + h + 14) }
    : x + w < 900 ? { left: pctX(x + w + 16) }
    : { right: pctX(W - x + 16) };
  if (w <= 900) Object.assign(pos, y > 900 ? { bottom: `${((H - y - h) / (H + TOP)) * 100}%` } : { top: pctY(y) });
  return (
    <div id="tm-tip" role="tooltip" key={id} className="tm-tip" style={{ ...pos, borderColor: c }}>
      <p className="tm-tip-title" style={{ color: c }}>{title}</p>
      <p className="tm-tip-text">{text}</p>
    </div>
  );
}

