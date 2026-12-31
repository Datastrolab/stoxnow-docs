'use client';

import { useState, type FormEvent } from 'react';

// Beta enrolment → POST https://app.stoxnow.com/api/beta/enroll (the Stoxnow
// API, routers/beta.py), which stores the sign-up in Supabase and emails it.
// `website` is a honeypot: hidden from people, filled by bots.
const ENROLL_URL =
  process.env.NEXT_PUBLIC_ENROLL_URL ?? 'https://app.stoxnow.com/api/beta/enroll';

// Portfolio size choices: value sent to the API → label shown.
const PORTFOLIO_SIZES: [string, string][] = [
  ['0-50k', '$0 – $50K'],
  ['50k-500k', '$50K – $500K'],
  ['500k+', '> $500K'],
];

export default function BetaForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [paidPlan, setPaidPlan] = useState<boolean | null>(null);
  const [portfolio, setPortfolio] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const complete = !!(fullName.trim() && email.trim() && jobTitle.trim() && paidPlan !== null && portfolio);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!complete || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(ENROLL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(), email: email.trim(), job_title: jobTitle.trim(),
          paid_plan: paidPlan, portfolio_size: portfolio, website,
        }),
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
        <label htmlFor="beta-name">Full name</label>
        <input id="beta-name" className="input" type="text" required autoComplete="name"
          maxLength={120} value={fullName} onChange={e => setFullName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="beta-email">Email</label>
        <input id="beta-email" className="input" type="email" required autoComplete="email"
          placeholder="you@example.com" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="beta-job">Job title</label>
        <input id="beta-job" className="input" type="text" required autoComplete="organization-title"
          maxLength={120} value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
      </div>
      <fieldset className="field choice-group">
        <legend>Do you currently have a paid stock-market plan?</legend>
        <div className="choices">
          {([[true, 'Yes'], [false, 'No']] as const).map(([v, label]) => (
            <label key={label} className={`choice${paidPlan === v ? ' choice--on' : ''}`}>
              <input type="radio" name="paid_plan" required checked={paidPlan === v} onChange={() => setPaidPlan(v)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="field choice-group">
        <legend>Current portfolio size</legend>
        <div className="choices">
          {PORTFOLIO_SIZES.map(([v, label]) => (
            <label key={v} className={`choice${portfolio === v ? ' choice--on' : ''}`}>
              <input type="radio" name="portfolio_size" required checked={portfolio === v} onChange={() => setPortfolio(v)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="hp" aria-hidden="true">
        <label htmlFor="beta-website">Website</label>
        <input id="beta-website" type="text" tabIndex={-1} autoComplete="off" value={website}
          onChange={e => setWebsite(e.target.value)} />
      </div>
      {error && <p role="alert" style={{ margin: 0, fontSize: 14, color: '#ff8a80' }}>{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={sending || !complete}>
        {sending ? 'Sending…' : 'Enroll Beta Program'}
      </button>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--dim)' }}>We’ll only email you about the beta.</p>
    </form>
  );
}
