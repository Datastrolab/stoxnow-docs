'use client';

import { useState, type FormEvent } from 'react';

// Beta enrolment → POST https://app.stoxnow.com/api/beta/enroll (the Stoxnow
// API, routers/beta.py), which stores the sign-up in Supabase and emails it.
// `website` is a honeypot: hidden from people, filled by bots.
const ENROLL_URL =
  process.env.NEXT_PUBLIC_ENROLL_URL ?? 'https://app.stoxnow.com/api/beta/enroll';

export default function BetaForm() {
  const [email, setEmail] = useState('');
  const [holdings, setHoldings] = useState('');
  const [tools, setTools] = useState('');
  const [callOk, setCallOk] = useState(false);
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(ENROLL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), holdings, tools, call_ok: callOk, website }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(typeof body.detail === 'string' ? body.detail : 'Something went wrong, please try again.');
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error && err.message !== 'Failed to fetch'
        ? err.message
        : 'Could not reach the server, please try again.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="panel" style={{ background: 'var(--ink)', borderColor: 'var(--line-2)' }} role="status">
        <p className="label-sm" style={{ color: 'var(--purple-light)' }}>You’re on the list</p>
        <p style={{ margin: '16px 0 0', fontSize: 22, lineHeight: 1.4, color: 'var(--bright)' }}>
          Thank you. Invitations go out in weekly waves; we’ll email you when your place is ready.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="panel"
      style={{ position: 'relative', background: 'var(--ink)', borderColor: 'var(--line-2)', display: 'flex', flexDirection: 'column', gap: 24 }}
    >
      <div className="field">
        <label htmlFor="beta-email">Email</label>
        <input id="beta-email" className="input" type="email" required autoComplete="email"
          placeholder="you@example.com" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="beta-holdings">Which tech stocks do you hold?</label>
        <input id="beta-holdings" className="input" type="text" placeholder="e.g. NVDA, MSFT, ASML"
          maxLength={300} value={holdings} onChange={e => setHoldings(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="beta-tools">Which tools do you use today?</label>
        <input id="beta-tools" className="input" type="text" placeholder="Screeners, spreadsheets, data sites…"
          maxLength={300} value={tools} onChange={e => setTools(e.target.value)} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <input id="beta-call" type="checkbox" checked={callOk} onChange={e => setCallOk(e.target.checked)}
          style={{ width: 20, height: 20, margin: 0, accentColor: 'var(--purple)' }} />
        <label htmlFor="beta-call" style={{ fontSize: 15, color: 'var(--paper)' }}>I’m open to a 15-minute call</label>
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="beta-website">Website</label>
        <input id="beta-website" type="text" tabIndex={-1} autoComplete="off" value={website}
          onChange={e => setWebsite(e.target.value)} />
      </div>
      {error && <p role="alert" style={{ margin: 0, fontSize: 14, color: '#ff8a80' }}>{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={sending || !email.trim()}>
        {sending ? 'Sending…' : 'Enroll Beta Program'}
      </button>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--dim)' }}>We’ll only email you about the beta.</p>
    </form>
  );
}
