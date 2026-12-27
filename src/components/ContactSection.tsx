import { useRef, useState } from 'react';
import { Check, Copy, Mail, MapPin, Send, UserCheck } from 'lucide-react';
import { CDG_CONTACT, ENQUIRY_TYPES, HUB_OPTIONS } from '../data/contact';
import { validateContactDraft } from '../utils/planner';

export function ContactSection() {
  const startedAtRef = useRef<number>(Date.now());
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contact, setContact] = useState('');
  const [organization, setOrganization] = useState('');
  const [hub, setHub] = useState<string>(HUB_OPTIONS[0]);
  const [enquiryType, setEnquiryType] = useState<string>(ENQUIRY_TYPES[0]);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [readyHandoff, setReadyHandoff] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'email' | 'msg' | null>(null);

  const composedText = [
    `Enquiry Type: ${enquiryType}`,
    `Hub: ${hub}`,
    `From: ${firstName.trim()} ${lastName.trim()}`.trim(),
    `Reply Contact: ${contact.trim()}`,
    organization.trim() ? `Institution / Org: ${organization.trim()}` : '',
    '',
    message.trim(),
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = `mailto:${CDG_CONTACT.email}?subject=${encodeURIComponent(
    `[Ctrl+Data+Grow] ${enquiryType} — ${hub}`,
  )}&body=${encodeURIComponent(composedText)}`;

  const handleCopy = async (key: 'email' | 'msg', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      // Ignore clipboard failures gracefully
    }
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const validation = validateContactDraft({
      firstName,
      lastName,
      contact,
      message,
      consent,
      companyWebsite,
    });
    if (Date.now() - startedAtRef.current < 1500) {
      validation.form = 'Please take a moment to review your message before preparing it.';
    }
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setReadyHandoff(false);
      return;
    }
    setErrors({});
    setReadyHandoff(true);
  };

  return (
    <div className="cdg-pf-contact">
      {/* Left column: verified organization facts from ctrldatagrow.in */}
      <div className="cdg-pf-contact__info">
        <p className="eyebrow">Organization contact · Gate G4</p>
        <h2 className="h2" style={{ marginTop: 10 }}>
          Let&rsquo;s build <em>something</em> for your campus
        </h2>
        <p className="lead" style={{ marginTop: 14 }}>
          Reach out for guest lectures, live architecture labs, hackathons, corporate
          sponsorships, or faculty alignment sessions.
        </p>

        <dl className="cdg-pf-facts">
          <div>
            <dt>
              <UserCheck size={16} aria-hidden="true" />
              <span>Leadership</span>
            </dt>
            <dd>
              <strong>{CDG_CONTACT.founder}</strong>
              <small>{CDG_CONTACT.founderRole}, {CDG_CONTACT.organization}</small>
            </dd>
          </div>
          <div>
            <dt>
              <Mail size={16} aria-hidden="true" />
              <span>Partnerships email</span>
            </dt>
            <dd className="cdg-pf-email-row">
              <a href={`mailto:${CDG_CONTACT.email}`}>{CDG_CONTACT.email}</a>
              <button
                type="button"
                className="cdg-mini-copy"
                onClick={() => handleCopy('email', CDG_CONTACT.email)}
                aria-label="Copy partnerships email"
              >
                {copiedKey === 'email' ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
              </button>
            </dd>
          </div>
          <div>
            <dt>
              <MapPin size={16} aria-hidden="true" />
              <span>Operational hubs</span>
            </dt>
            <dd>
              <strong>{CDG_CONTACT.hubs.join(' · ')}</strong>
              <small>Remote / pan-India sessions coordinated on request</small>
            </dd>
          </div>
        </dl>

        <p className="cdg-pf-note">{CDG_CONTACT.phoneNote}</p>
        <p className="cdg-pf-backend-note mono">
          Preview delivery mode · Full serverless + Resend implementation documented in{' '}
          <code>Contact_Backend_Plan_CDG.md</code>
        </p>
      </div>

      {/* Right column: Portfolio-style floating-label contact form */}
      <form className="cdg-pf-form" onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="cdg-ai-alert" role="alert">
            {errors.form}
          </div>
        )}

        {/* Hidden honeypot against automated bots */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="c-website">Leave this blank</label>
          <input
            id="c-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
          />
        </div>

        <div className="cdg-pf-row">
          <div className={`cdg-fl${firstName ? ' has-val' : ''}`}>
            <input
              id="c-first"
              className="cdg-contact-input"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder=" "
              required
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={errors.firstName ? 'c-first-err' : undefined}
            />
            <label htmlFor="c-first">First name *</label>
            {errors.firstName && (
              <span id="c-first-err" className="cdg-field-err" role="alert">
                {errors.firstName}
              </span>
            )}
          </div>
          <div className={`cdg-fl${lastName ? ' has-val' : ''}`}>
            <input
              id="c-last"
              className="cdg-contact-input"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder=" "
              required
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={errors.lastName ? 'c-last-err' : undefined}
            />
            <label htmlFor="c-last">Last name *</label>
            {errors.lastName && (
              <span id="c-last-err" className="cdg-field-err" role="alert">
                {errors.lastName}
              </span>
            )}
          </div>
        </div>

        <div className="cdg-pf-row">
          <div className={`cdg-fl${contact ? ' has-val' : ''}`}>
            <input
              id="c-contact"
              className="cdg-contact-input"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder=" "
              required
              aria-invalid={Boolean(errors.contact)}
              aria-describedby={errors.contact ? 'c-contact-err' : undefined}
            />
            <label htmlFor="c-contact">Email or phone *</label>
            {errors.contact && (
              <span id="c-contact-err" className="cdg-field-err" role="alert">
                {errors.contact}
              </span>
            )}
          </div>
          <div className={`cdg-fl${organization ? ' has-val' : ''}`}>
            <input
              id="c-org"
              className="cdg-contact-input"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder=" "
            />
            <label htmlFor="c-org">College / organization</label>
          </div>
        </div>

        <div className="cdg-pf-row">
          <div className="cdg-sform__field">
            <label htmlFor="c-type">Enquiry type</label>
            <select
              id="c-type"
              className="cdg-contact-input"
              value={enquiryType}
              onChange={(e) => setEnquiryType(e.target.value)}
            >
              {ENQUIRY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="cdg-sform__field">
            <label htmlFor="c-hub">Hub city</label>
            <select
              id="c-hub"
              className="cdg-contact-input"
              value={hub}
              onChange={(e) => setHub(e.target.value)}
            >
              {HUB_OPTIONS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={`cdg-fl cdg-fl--area${message ? ' has-val' : ''}`}>
          <textarea
            id="c-msg"
            className="cdg-contact-input"
            rows={4}
            maxLength={280}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder=" "
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'c-msg-err' : undefined}
          />
          <label htmlFor="c-msg">How can we collaborate? *</label>
          <div className="cdg-pf-count">
            <span>
              {errors.message && (
                <span id="c-msg-err" className="cdg-field-err" role="alert">
                  {errors.message}
                </span>
              )}
            </span>
            <small className="mono">{message.length} / 280</small>
          </div>
        </div>

        <label className="cdg-pf-consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'c-consent-err' : undefined}
          />
          <span>I agree to let Ctrl+Data+Grow reply to this enquiry.</span>
        </label>
        {errors.consent && (
          <span id="c-consent-err" className="cdg-field-err" role="alert">
            {errors.consent}
          </span>
        )}

        <div className="cdg-pf-actions">
          <button type="submit" className="btn">
            <Send size={15} />
            <span>Prepare enquiry</span>
          </button>
          <a className="btn btn--ghost" href={`mailto:${CDG_CONTACT.email}`}>
            <Mail size={15} />
            <span>Direct email</span>
          </a>
        </div>

        {readyHandoff && (
          <div className="cdg-pf-handoff" role="status" aria-live="polite">
            <strong>Your message is validated and ready to send.</strong>
            <p>
              Because the serverless email backend is intentionally documented in{' '}
              <code>Contact_Backend_Plan_CDG.md</code> rather than live yet, send it now
              using your email app or copy the formatted brief below:
            </p>
            <div className="cdg-pf-handoff__btns">
              <a className="btn" href={mailtoHref}>
                <Mail size={15} />
                <span>Open in Email App</span>
              </a>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => handleCopy('msg', composedText)}
              >
                {copiedKey === 'msg' ? <Check size={15} /> : <Copy size={15} />}
                <span>{copiedKey === 'msg' ? 'Copied brief' : 'Copy message'}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
