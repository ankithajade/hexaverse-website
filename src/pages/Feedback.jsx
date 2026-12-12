import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, LayoutGroup } from 'motion/react';
import { FiSend } from 'react-icons/fi';
import { events, eventStatus, site } from '../lib/content';
import { submitForm, recordRating, isEmail, looksLikeSpam, formsConfigured } from '../lib/forms';
import { supabaseConfigured } from '../lib/supabase-lazy';
import { hasRated, markRated, invalidateRatings } from '../lib/ratings';
import { formatDateRange } from '../lib/format';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import { Field, Honeypot, FormNotice } from '../components/Field';
import { StarInput } from '../components/Stars';

const MAX = 1500;
const RECOMMEND = [
  { v: 'yes', label: 'Yes, definitely' },
  { v: 'maybe', label: 'Maybe' },
  { v: 'no', label: 'Not really' },
];

function EventFeedback({ initialEvent }) {
  // Only events that have started can be rated.
  const rateable = useMemo(() => events.filter((e) => eventStatus(e) !== 'upcoming'), []);
  const [v, setV] = useState({
    event: rateable.some((e) => e.slug === initialEvent) ? initialEvent : '',
    overall: 0, content: 0, organisation: 0, recommend: '', liked: '', improve: '', name: '', email: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [hp, setHp] = useState('');
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  const formRef = useRef(null);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const selected = rateable.find((e) => e.slug === v.event);
  const already = v.event && hasRated(v.event);

  const validate = () => {
    const e = {};
    if (!v.event) e.event = 'Pick the event you attended.';
    if (!v.overall) e.overall = 'Give an overall rating from 1 to 5 stars.';
    if (v.email && !isEmail(v.email)) e.email = 'That email doesn’t look right.';
    if (v.liked.length > MAX || v.improve.length > MAX) e.improve = `Keep each answer under ${MAX} characters.`;
    return e;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"], .has-error input')?.focus());
      return;
    }
    if (looksLikeSpam({ honeypot: hp, startedAt: startedAt.current, text: `${v.liked} ${v.improve}` })) { setStatus('success'); return; }
    if (!formsConfigured && !supabaseConfigured) {
      setStatus('error');
      setError(`The feedback form isn't connected yet. You can email your feedback to ${site.email}.`);
      return;
    }
    setStatus('sending');
    const results = await Promise.allSettled([
      recordRating({
        event_slug: v.event,
        overall: v.overall,
        content: v.content || null,
        organisation: v.organisation || null,
        recommend: v.recommend || null,
        comment: [v.liked && `Liked: ${v.liked}`, v.improve && `Improve: ${v.improve}`].filter(Boolean).join('\n') || null,
      }),
      formsConfigured
        ? submitForm('Event feedback', {
          event: selected?.title, eventSlug: v.event, overall: v.overall, content: v.content || '', organisation: v.organisation || '',
          recommend: v.recommend, liked: v.liked.trim(), improve: v.improve.trim(), name: v.name.trim(), email: v.email.trim(),
        })
        : Promise.resolve(false),
    ]);
    const stored = results.some((r) => r.status === 'fulfilled' && r.value);
    if (stored) {
      markRated(v.event);
      invalidateRatings();
      setStatus('success');
    } else {
      setStatus('error');
      setError(`Something went wrong sending your feedback. Try again in a minute, or email ${site.email}.`);
    }
  };

  if (status === 'success') {
    return (
      <FormNotice
        status="success"
        successTitle="Feedback received."
        successText={selected ? <>Thank you. It&apos;ll help shape what we run next. <Link className="link" to={`/events/${selected.slug}#rating`}>See {selected.title}&apos;s rating</Link>.</> : 'Thank you. It will help shape what we run next.'}
        onReset={() => { setStatus('idle'); setV((s) => ({ ...s, event: '', overall: 0, content: 0, organisation: 0, recommend: '', liked: '', improve: '' })); startedAt.current = Date.now(); }}
      />
    );
  }

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
      <Field label="Which event did you attend?" required error={errors.event}>
        {(p) => (
          <select {...p} className="select" value={v.event} onChange={(e) => { set('event', e.target.value); setErrors((x) => ({ ...x, event: undefined })); }}>
            <option value="">Choose an event…</option>
            {rateable.map((e) => <option key={e.slug} value={e.slug}>{e.title} · {formatDateRange(e.start, e.end, e)}</option>)}
          </select>
        )}
      </Field>
      {already && <p className="form-hint-box mono">You&apos;ve already rated this event on this device. You can send another response if someone else is using it.</p>}

      <div className="rating-inputs">
        <StarInput name="overall" label="Overall" required value={v.overall} onChange={(n) => { set('overall', n); setErrors((x) => ({ ...x, overall: undefined })); }} error={errors.overall} />
        <StarInput name="content" label="Content & learning" value={v.content} onChange={(n) => set('content', n)} />
        <StarInput name="organisation" label="Organisation" value={v.organisation} onChange={(n) => set('organisation', n)} />
      </div>

      <fieldset className="radio-pills">
        <legend className="field__label">Would you recommend it to a friend?</legend>
        <div className="cluster">
          {RECOMMEND.map((r) => (
            <label key={r.v} className={`pill${v.recommend === r.v ? ' is-on' : ''}`}>
              <input type="radio" name="recommend" value={r.v} checked={v.recommend === r.v} onChange={() => set('recommend', r.v)} className="sr-only" />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="What did you like?" optional count={v.liked.length} max={MAX}>
        {(p) => <textarea {...p} className="textarea" rows={3} value={v.liked} onChange={(e) => set('liked', e.target.value)} />}
      </Field>
      <Field label="What should we improve?" optional count={v.improve.length} max={MAX} error={errors.improve}>
        {(p) => <textarea {...p} className="textarea" rows={3} value={v.improve} onChange={(e) => set('improve', e.target.value)} />}
      </Field>
      <div className="form__row">
        <Field label="Name" optional>{(p) => <input {...p} className="input" autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} />}</Field>
        <Field label="Email" optional hint="Only if you'd like a reply." error={errors.email}>{(p) => <input {...p} className="input" type="email" inputMode="email" autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} />}</Field>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      {status === 'error' && <FormNotice status="error" error={error} />}
      <div className="form__foot">
        <p className="form__note">Ratings are shown publicly only as an average on the event page. Comments stay with the club team.</p>
        <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
          {status === 'sending' ? <><span className="spinner" aria-hidden="true" /> Sending…</> : <>Submit feedback <FiSend aria-hidden="true" /></>}
        </button>
      </div>
    </form>
  );
}

const CATEGORIES = ['Event idea', 'Workshop topic', 'Club & community', 'This website', 'Something else'];

function Suggestions() {
  const [v, setV] = useState({ category: CATEGORIES[0], idea: '', name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [hp, setHp] = useState('');
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (v.idea.trim().length < 10) errs.idea = 'Tell us a little more (at least 10 characters).';
    if (v.idea.length > MAX) errs.idea = `Keep it under ${MAX} characters.`;
    if (v.email && !isEmail(v.email)) errs.email = 'That email doesn’t look right.';
    setErrors(errs);
    if (Object.keys(errs).length) { document.getElementById('idea-field')?.focus(); return; }
    if (looksLikeSpam({ honeypot: hp, startedAt: startedAt.current, text: v.idea })) { setStatus('success'); return; }
    setStatus('sending');
    try {
      await submitForm('Suggestion', { subject: v.category, category: v.category, idea: v.idea.trim(), name: v.name.trim(), email: v.email.trim() });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err.code === 'not-configured' ? `The suggestions box isn't connected yet. Email your idea to ${site.email}.` : 'Check your connection and try again.');
    }
  };

  if (status === 'success') {
    return <FormNotice status="success" successTitle="Idea dropped in the box." successText="Thanks! The club team reads every suggestion." onReset={() => { setStatus('idle'); setV({ category: CATEGORIES[0], idea: '', name: '', email: '' }); startedAt.current = Date.now(); }} />;
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <fieldset className="radio-pills">
        <legend className="field__label">It&apos;s about…</legend>
        <div className="cluster">
          {CATEGORIES.map((c) => (
            <label key={c} className={`pill${v.category === c ? ' is-on' : ''}`}>
              <input type="radio" name="category" value={c} checked={v.category === c} onChange={set('category')} className="sr-only" />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Your idea" required error={errors.idea} count={v.idea.length} max={MAX}>
        {(p) => <textarea {...p} id="idea-field" className="textarea" rows={5} value={v.idea} onChange={set('idea')} placeholder="A workshop on…, a hackathon theme…, a speaker we should invite…" />}
      </Field>
      <div className="form__row">
        <Field label="Name" optional hint="Leave blank to stay anonymous.">{(p) => <input {...p} className="input" autoComplete="name" value={v.name} onChange={set('name')} />}</Field>
        <Field label="Email" optional error={errors.email}>{(p) => <input {...p} className="input" type="email" inputMode="email" autoComplete="email" value={v.email} onChange={set('email')} />}</Field>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      {status === 'error' && <FormNotice status="error" error={error} />}
      <div className="form__foot">
        <p className="form__note">Anonymous is fine. We never publish suggestions with names attached.</p>
        <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
          {status === 'sending' ? <><span className="spinner" aria-hidden="true" /> Sending…</> : <>Drop it in <FiSend aria-hidden="true" /></>}
        </button>
      </div>
    </form>
  );
}

export default function Feedback() {
  useSeo(metaFor.feedback());
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'suggest' ? 'suggest' : 'event';
  const select = (t) => setParams(t === 'event' ? (params.get('event') ? { event: params.get('event') } : {}) : { tab: 'suggest' }, { replace: true, preventScrollReset: true });

  return (
    <>
      <PageHeader path="feedback" title="Tell us how we did." lead="Rate an event you attended, or drop an idea in the suggestions box. It directly shapes what we run next." />
      <section className="section section--tight">
        <div className="container container--mid">
          <LayoutGroup id="fb-tabs">
            <div className="tabs fb-tabs" role="tablist" aria-label="Feedback type">
              {[['event', 'Rate an event'], ['suggest', 'Suggestions box']].map(([id, label]) => (
                <button key={id} id={`fb-${id}`} type="button" role="tab" className="tab" aria-selected={tab === id} aria-controls="fb-panel" tabIndex={tab === id ? 0 : -1}
                  onClick={() => select(id)}
                  onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tab === 'event' ? 'suggest' : 'event'; select(n); requestAnimationFrame(() => document.getElementById(`fb-${n}`)?.focus()); } }}
                >
                  {tab === id && <motion.span layoutId="fb-bg" className="tab__bg" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <div id="fb-panel" role="tabpanel" aria-labelledby={`fb-${tab}`} className="fb-panel">
            {tab === 'event' ? <EventFeedback key={params.get('event') || 'none'} initialEvent={params.get('event')} /> : <Suggestions />}
          </div>
        </div>
      </section>
    </>
  );
}
