import BetaForm from './BetaForm';
import TerminalMockup from './TerminalMockup';

// stoxnow.com landing: what Stoxnow does in a few scrolls, and the beta
// enrolment form (BetaForm → app.stoxnow.com/api/beta/enroll). Every chart is
// an illustration: no market data on this public page until the data licence
// allows it.

const MATRIX = [
  ['#141416', '#18181b', '#1e1e22', '#26262b', '#303036'],
  ['#18181b', '#1e1e22', '#26262b', '#303036', '#3c3c43'],
  ['#1e1e22', '#26262b', '#303036', '#3c3c43', '#4a4a52'],
  ['#26262b', '#303036', '#3c3c43', '#4a4a52', '#5c5c66'],
  ['#303036', '#3c3c43', '#4a4a52', '#5c5c66', '#72727d'],
];

const RANKING = [
  { w: '92%', c: 'var(--purple)' },
  { w: '74%', c: 'var(--paper)' },
  { w: '61%', c: 'var(--dim)' },
  { w: '47%', c: '#4a4a52' },
];

function Rows({ items }: { items: [string, string][] }) {
  return (
    <div className="rows">
      {items.map(([t, d]) => (
        <div key={t} className="row">
          <p className="row-t">{t}</p>
          <p className="row-d">{d}</p>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Top bar */}
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--ink)', borderBottom: '1px solid var(--line)' }}>
        <div className="wrap" style={{ minHeight: 72, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 32px' }}>
          <a href="#top" aria-label="Stoxnow" style={{ display: 'block', lineHeight: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain SVG */}
            <img src="/stoxnow-logo-white.svg" alt="Stoxnow" style={{ display: 'block', height: 30, width: 'auto' }} />
          </a>
          <nav style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 32px' }}>
            <a className="navlink" href="#terminal">Platform</a>
            <a className="navlink" href="#method">Method</a>
            <a className="navlink" href="#beta">Beta</a>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <a className="btn btn-yellow btn-sm" href="https://app.stoxnow.com">Log in</a>
              <a className="btn btn-primary btn-sm" href="#beta">Enroll Beta Program</a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section id="top" className="wrap" style={{ paddingTop: 'clamp(24px, 3.6vw, 50px)', paddingBottom: 72 }}>
          <p className="label" style={{ marginBottom: 32 }}>Data intelligence applied to the stock market</p>
          <h1 style={{ margin: 0, maxWidth: 1160, fontSize: 'clamp(38px, 5.2vw, 76px)', fontWeight: 500, lineHeight: 1.05, letterSpacing: -2, color: 'var(--bright)' }}>
            Read the stock market like in a <span style={{ color: 'var(--red)' }}>pro terminal</span>, convert growth potential into investment opportunity.
          </h1>
          <p style={{ margin: '40px 0 0', maxWidth: 640, fontSize: 'clamp(17px, 1.5vw, 20px)', fontWeight: 300, lineHeight: 1.6, color: 'var(--soft)' }}>
            STOX|NOW measures 700+ listed tech companies against their peers, their own ten-year history and the calls of a scored community. All this on a single user-friendly page.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 48 }}>
            <a className="btn btn-primary" href="#beta">Enroll Beta Program</a>
            <a className="btn btn-ghost" href="#platform">How it works</a>
          </div>

          <div id="terminal" style={{ marginTop: 'clamp(64px, 8vw, 104px)', scrollMarginTop: 96 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginBottom: 20 }}>
              <p className="label-sm">The terminal · Company view</p>
              <p className="label-sm">Illustration · values hidden</p>
            </div>
            {/* Wider than a phone screen on purpose: scrolls sideways there, stays legible. */}
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: 720 }}>
                <TerminalMockup />
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'clamp(72px, 9vw, 120px)', borderTop: '1px solid var(--line)', paddingTop: 24 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginBottom: 20 }}>
              <p className="label-sm">Valuation tension · Gross profit multiple against its 10-year trend</p>
              <p className="label-sm">Illustration</p>
            </div>
            <svg viewBox="0 0 1200 280" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 'clamp(180px, 22vw, 280px)' }}
              role="img" aria-label="Illustration: a company’s valuation multiple moving around its ten-year trend band, rising well above the band at the right end, which reads as stretched.">
              <path d="M0 210 L1200 120 L1200 60 L0 150 Z" fill="#141416" />
              <path d="M0 180 L1200 90" stroke="#3a3a3f" strokeWidth="1" strokeDasharray="4 6" fill="none" />
              <path d="M0 196 C80 170 140 214 220 184 C300 154 340 200 420 166 C500 132 540 176 620 150 C700 124 760 160 840 128 C920 96 980 92 1040 62 C1100 34 1150 30 1200 22" stroke="#ededed" strokeWidth="2" fill="none" vectorEffect="non-scaling-stroke" />
              <circle cx="1194" cy="22" r="5" fill="#7c3aed" />
            </svg>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginTop: 16 }}>
              <p className="mono-sm" style={{ color: 'var(--dim)' }}>10 YEARS AGO</p>
              <p className="mono-sm" style={{ color: 'var(--dim)' }}>BAND = TREND · LINE = MULTIPLE · DOT = TODAY</p>
              <p className="mono-sm" style={{ color: 'var(--dim)' }}>TODAY</p>
            </div>
          </div>
        </section>

        {/* 01 Read the market */}
        <section id="platform" className="section">
          <div className="wrap split">
            <div>
              <p className="label" style={{ marginBottom: 24 }}>01 — Read the market</p>
              <h2 className="h2">The whole tech market, in three readings.</h2>
              <Rows items={[
                ['Valuation tension', 'Today’s market cap / gross profit against its own ten-year trend, for every industry and every ticker.'],
                ['Index TTM growth', 'How fast the tech index’s gross profit is growing, and which companies drive it.'],
                ['Volatility', 'How nervous the market is right now, at a glance.'],
              ]} />
            </div>
            <div className="panel">
              <p className="label-sm" style={{ marginBottom: 40 }}>Tension scale</p>
              <div style={{ position: 'relative', height: 4, background: 'var(--line-2)' }} role="img"
                aria-label="Tension scale from 0, low, through 50, on trend, to 100, stretched, with a marker near 86.">
                <div style={{ position: 'absolute', left: 0, top: 0, width: '25%', height: 4, background: '#6e6e73' }} />
                <div style={{ position: 'absolute', left: '75%', top: 0, width: '25%', height: 4, background: 'var(--paper)' }} />
                <div style={{ position: 'absolute', left: 'calc(86% - 1px)', top: -14, width: 2, height: 32, background: 'var(--purple-light)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
                <p className="mono-sm">0<br />LOW</p>
                <p className="mono-sm" style={{ textAlign: 'center' }}>50<br />ON TREND</p>
                <p className="mono-sm" style={{ textAlign: 'right' }}>100<br />STRETCHED</p>
              </div>
              <p className="row-d" style={{ marginTop: 48 }}>Above 75, a company is priced unusually high for its own history. Under 25, unusually low.</p>
            </div>
          </div>
        </section>

        {/* 02 Judge one company */}
        <section className="section">
          <div className="wrap split">
            <div className="panel">
              <p className="label-sm" style={{ marginBottom: 32 }}>1Y price matrix · growth × multiple</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4 }} role="img"
                aria-label="Illustration: a five-by-five grid of price scenarios, darker at low growth and low multiple, lighter toward high growth and high multiple, with one scenario outlined.">
                {MATRIX.flatMap((row, r) => row.map((bg, c) => (
                  <div key={`${r}-${c}`} style={{ aspectRatio: '1', background: bg, boxShadow: r === 2 && c === 2 ? 'inset 0 0 0 2px var(--purple-light)' : undefined }} />
                )))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
                <p className="mono-sm">GROWTH →</p>
                <p className="mono-sm">MULTIPLE ↓</p>
              </div>
            </div>
            <div>
              <p className="label" style={{ marginBottom: 24 }}>02 — Judge one company</p>
              <h2 className="h2">Verdicts, not fifty numbers.</h2>
              <Rows items={[
                ['Valuation and fair value', 'Is it priced high or low, and what would a fair price be?'],
                ['Comp Score and radar', 'How it ranks against its own industry, and where it is strong or weak.'],
                ['1Y price matrix', 'Pick a growth rate and a multiple; see where the price could land in a year.'],
              ]} />
            </div>
          </div>
        </section>

        {/* 03 Make your call */}
        <section className="section">
          <div className="wrap split">
            <div>
              <p className="label" style={{ marginBottom: 24 }}>03 — Make your call</p>
              <h2 className="h2">Your view, on the record.</h2>
              <Rows items={[
                ['Outlook and one-year target', 'Rate a company from 1 to 5 and set where you expect the price in a year.'],
                ['Community and analysts', 'Side by side, never mixed. Users appear under display names only.'],
                ['Scored against the Nasdaq-100', 'Every target is measured against QQQ, on a ranking where track record beats luck.'],
              ]} />
            </div>
            <div className="panel">
              <p className="label-sm" style={{ marginBottom: 24 }}>Your outlook</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4 }} role="img" aria-label="Outlook scale from 1, bearish, to 5, bullish, with 4 selected.">
                {[1, 2, 3, 4, 5].map(n => (
                  <p key={n} style={{
                    margin: 0, padding: '14px 0', textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 14,
                    border: `1px solid ${n === 4 ? 'var(--paper)' : 'var(--line-2)'}`,
                    background: n === 4 ? 'var(--paper)' : 'transparent',
                    color: n === 4 ? 'var(--ink)' : 'var(--soft)', fontWeight: n === 4 ? 500 : 400,
                  }}>{n}</p>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                <p className="mono-sm" style={{ color: 'var(--dim)' }}>BEARISH</p>
                <p className="mono-sm" style={{ color: 'var(--dim)' }}>BULLISH</p>
              </div>
              <p className="label-sm" style={{ margin: '40px 0 16px' }}>User ranking</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} role="img" aria-label="Illustration: a ranking of four users, each with a bar showing their score, longest at the top.">
                {RANKING.map((r, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '32px 1fr', gap: 12, alignItems: 'center' }}>
                    <p className="mono-sm" style={{ fontSize: 13 }}>{String(i + 1).padStart(2, '0')}</p>
                    <div style={{ height: 6, width: r.w, background: r.c }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Method */}
        <section id="method" className="section">
          <div className="wrap" style={{ paddingBlock: 'clamp(96px, 12vw, 168px)' }}>
            <p className="label" style={{ marginBottom: 32 }}>The method</p>
            <p style={{ margin: 0, maxWidth: 1000, fontSize: 'clamp(36px, 4.6vw, 64px)', fontWeight: 400, lineHeight: 1.1, letterSpacing: -1.5, color: 'var(--bright)' }}>
              Is this stock cheap for what it’s growing? Every part of STOX|NOW answers a piece of that question.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', marginTop: 'clamp(64px, 8vw, 112px)', borderTop: '1px solid var(--line)' }}>
              {[['700+', 'listed tech companies'], ['10 years', 'of history behind every reading'], ['Nightly', 'data refresh']].map(([v, l]) => (
                <div key={v} style={{ padding: '28px 32px 0 0' }}>
                  <p style={{ margin: 0, fontSize: 'clamp(36px, 3.6vw, 48px)', fontWeight: 300, letterSpacing: -1, color: 'var(--bright)' }}>{v}</p>
                  <p style={{ margin: '8px 0 0', fontSize: 15, color: 'var(--soft)' }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Beta enrolment */}
        <section id="beta" className="section" style={{ background: 'var(--ink-2)' }}>
          <div className="wrap split" style={{ alignItems: 'start' }}>
            <div>
              <p className="label" style={{ marginBottom: 24, color: 'var(--purple-light)' }}>Private beta · limited places</p>
              <h2 className="h2">Enroll in the beta program.</h2>
              <p style={{ margin: '24px 0 0', maxWidth: 520, fontSize: 17, fontWeight: 300, lineHeight: 1.6, color: 'var(--soft)' }}>
                We’re opening STOX|NOW to a small group of people who follow tech stocks. Invitations go out in weekly waves.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, marginTop: 48 }}>
                {[
                  ['You get', ['Free access during the beta', 'Founding-member pricing, for life', 'A direct say in the roadmap']],
                  ['Your time', ['Two 20-minute conversations: when you enroll and when the testing phase ends']],
                ].map(([title, lines]) => (
                  <div key={title as string}>
                    <p className="label-sm" style={{ marginBottom: 16 }}>{title as string}</p>
                    {(lines as string[]).map(l => (
                      <p key={l} style={{ margin: '0 0 10px', fontSize: 15, lineHeight: 1.5, color: 'var(--paper)' }}>{l}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <BetaForm />
          </div>
        </section>
      </main>

      <footer className="section">
        <div className="wrap" style={{ paddingBlock: '40px 56px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 24 }}>
          <p style={{ margin: 0, fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: 5, color: 'var(--soft)' }}>STOX|NOW</p>
          <p style={{ margin: 0, maxWidth: 620, fontSize: 13, lineHeight: 1.6, color: 'var(--dim)' }}>
            STOX|NOW describes companies; it doesn’t tell you what to buy or sell. Nothing on this site is investment advice. © {new Date().getFullYear()} STOX|NOW
          </p>
        </div>
      </footer>
    </div>
  );
}
