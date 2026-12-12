import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiCopy, FiCheck, FiNavigation, FiArrowUpRight, FiSend } from 'react-icons/fi';
import { site, team } from '../lib/content';
import { submitForm, isEmail, looksLikeSpam, formsConfigured } from '../lib/forms';
import { metaFor } from '../lib/meta-runtime';
import { useSeo } from '../lib/seo';
import PageHeader from '../components/PageHeader';
import ScrollReveal from '../components/ScrollReveal';
import { SocialIcon } from '../components/SocialIcon';
import { Field, Honeypot, FormNotice } from '../components/Field';
import SbgMark from '../components/SbgMark';

const TOPICS = ['General question', 'Collaboration', 'Sponsorship', 'Request a workshop or talk', 'Report a website issue', 'Something else'];
const MAX = 2000;
const EMPTY = { name: '', email: '', topic: TOPICS[0], message: '' };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Tell us your name.';
  if (!v.email.trim()) e.email = 'We need an email to reply to.';
  else if (!isEmail(v.email)) e.email = 'That email doesn’t look right. Check for typos.';
  if (v.message.trim().length < 15) e.message = 'A little more detail, please (at least 15 characters).';
  else if (v.message.length > MAX) e.message = `Keep it under ${MAX} characters.`;
  return e;
}

function CopyEmail() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={done ? 'Email address copied' : 'Copy email address'}
      onClick={async () => {
        try { await navigator.clipboard.writeText(site.email); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* clipboard blocked */ }
      }}
    >
      {done ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
    </button>
  );
}

function MapEmbed() {
  const [show, setShow] = useState(false);
  const src = `https://www.google.com/maps?q=${encodeURIComponent(site.college.mapQuery)}&output=embed`;
  return (
    <div className="map">
      {show ? (
        <iframe title={`Map showing ${site.college.name}`} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <div className="map__facade grid-paper">
          <span className="map__pin" aria-hidden="true"><FiMapPin /></span>
          <p className="mono muted">{site.college.name}</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShow(true)}>Show interactive map</button>
          <p className="map__note">Loads Google Maps</p>
        </div>
      )}
    </div>
  );
}

export default function Contact() {
  useSeo(metaFor.contact());
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [hp, setHp] = useState('');
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  const formRef = useRef(null);
  const lead = team.faculty.find((f) => f.isLead);

  const set = (k) => (e) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k) => () => { setTouched((t) => ({ ...t, [k]: true })); setErrors(validate(values)); };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errs).length) {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    if (looksLikeSpam({ honeypot: hp, startedAt: startedAt.current, text: values.message })) {
      // Pretend it worked; don't tell bots what tripped them.
      setStatus('success');
      return;
    }
    setStatus('sending');
    try {
      await submitForm('Contact', { name: values.name.trim(), email: values.email.trim(), subject: values.topic, topic: values.topic, message: values.message.trim() });
      setStatus('success');
      setValues(EMPTY);
      setTouched({});
    } catch (err) {
      setStatus('error');
      setError(err.code === 'not-configured'
        ? `Our contact form isn't connected yet. Please email us at ${site.email}.`
        : `Check your connection and try again, or email us at ${site.email}.`);
    }
  };

  const socials = site.socials.filter((s) => s.url);

  return (
    <>
      <PageHeader path="contact" title="Say hello." lead="Questions, collaborations, sponsorships, workshop requests or a broken link. We read everything." />
      <section className="section section--tight">
        <div className="container contact">
          <div className="contact__info">
            <ScrollReveal className="contact-card">
              <FiMail className="contact-card__icon" aria-hidden="true" />
              <div className="contact-card__body">
                <p className="contact-card__label mono">club email</p>
                <a href={`mailto:${site.email}`} className="contact-card__value">{site.email}</a>
              </div>
              <CopyEmail />
            </ScrollReveal>

            {lead && (
              <ScrollReveal className="contact-card">
                <SbgMark size={22} className="contact-card__icon" />
                <div className="contact-card__body">
                  <p className="contact-card__label mono">faculty contact</p>
                  <p className="contact-card__value">{lead.name}</p>
                  <p className="muted contact-card__sub">{lead.role}, AWS SBG DBIT</p>
                  {lead.email ? <a href={`mailto:${lead.email}`} className="link">{lead.email}</a> : <p className="muted contact-card__sub">Reach via the club email, marked “Attn: Faculty Lead”.</p>}
                </div>
              </ScrollReveal>
            )}

            {socials.length > 0 && (
              <ScrollReveal className="contact-socials">
                {socials.map((s) => (
                  <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className="social-row">
                    <SocialIcon platform={s.platform} />
                    <span>{s.label}</span>
                    <span className="mono muted">{s.handle}</span>
                    <FiArrowUpRight aria-hidden="true" />
                  </a>
                ))}
              </ScrollReveal>
            )}

            <ScrollReveal className="contact-address">
              <p className="contact-card__label mono">visit</p>
              <address>
                <strong>{site.college.name}</strong>
                {site.college.addressLines.map((l) => <span key={l}>{l}</span>)}
              </address>
              <MapEmbed />
              <a href={site.college.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                <FiNavigation aria-hidden="true" /> Get directions
              </a>
            </ScrollReveal>
          </div>

          <ScrollReveal className="contact__form">
            <h2 className="contact__form-title">Send us a message</h2>
            {status === 'success' ? (
              <FormNotice status="success" successTitle="Message sent." successText="Thanks for reaching out. We'll reply to the email address you gave us." onReset={() => { setStatus('idle'); startedAt.current = Date.now(); }} />
            ) : (
              <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
                <div className="form__row">
                  <Field label="Name" required error={touched.name && errors.name}>
                    {(p) => <input {...p} className="input" autoComplete="name" value={values.name} onChange={set('name')} onBlur={blur('name')} />}
                  </Field>
                  <Field label="Email" required error={touched.email && errors.email}>
                    {(p) => <input {...p} className="input" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set('email')} onBlur={blur('email')} />}
                  </Field>
                </div>
                <Field label="What's it about?">
                  {(p) => (
                    <select {...p} className="select" value={values.topic} onChange={set('topic')}>
                      {TOPICS.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  )}
                </Field>
                <Field label="Message" required error={touched.message && errors.message} count={values.message.length} max={MAX}>
                  {(p) => <textarea {...p} className="textarea" rows={6} value={values.message} onChange={set('message')} onBlur={blur('message')} placeholder="Tell us what you have in mind…" />}
                </Field>
                <Honeypot value={hp} onChange={setHp} />
                {status === 'error' && <FormNotice status="error" error={error} />}
                <div className="form__foot">
                  <p className="form__note">
                    We only use your details to reply. See our <Link to="/privacy" className="link">privacy note</Link>.
                    {!formsConfigured && import.meta.env.DEV && <strong> (Dev: set forms.endpoint in content/site.json)</strong>}
                  </p>
                  <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
                    {status === 'sending' ? <><span className="spinner" aria-hidden="true" /> Sending…</> : <>Send message <FiSend aria-hidden="true" /></>}
                  </button>
                </div>
              </form>
            )}
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
