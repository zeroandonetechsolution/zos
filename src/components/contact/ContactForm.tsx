'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';

const ENQUIRY_TYPES = [
  { value: 'general', label: 'General Institutional Enquiry' },
  { value: 'product', label: 'Product Inquiry' },
  { value: 'research', label: 'Research Collaboration' },
  { value: 'business', label: 'Business Enquiry' },
  { value: 'partnership', label: 'Partnership Enquiry' },
  { value: 'careers', label: 'Careers Enquiry' },
  { value: 'media', label: 'Media & Press' },
];

const clientSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(120),
  email: z.string().email('A valid email address is required'),
  organization: z.string().max(140).optional(),
  enquiryType: z.enum([
    'general',
    'product',
    'research',
    'business',
    'partnership',
    'careers',
    'media',
  ]),
  subject: z.string().min(4, 'Subject is required').max(180),
  message: z.string().min(20, 'Message must be at least 20 characters').max(5000),
});

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export function ContactForm({
  defaultEnquiryType = 'general',
}: {
  defaultEnquiryType?: (typeof ENQUIRY_TYPES)[number]['value'];
}) {
  const [state, setState] = useState<FormState>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverMsg, setServerMsg] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('submitting');
    setErrors({});

    const form = e.currentTarget;
    const data = {
      fullName: (form.elements.namedItem('fullName') as HTMLInputElement).value,
      email: (form.elements.namedItem('email') as HTMLInputElement).value,
      organization: (form.elements.namedItem('organization') as HTMLInputElement).value,
      enquiryType: (form.elements.namedItem('enquiryType') as HTMLSelectElement).value,
      subject: (form.elements.namedItem('subject') as HTMLInputElement).value,
      message: (form.elements.namedItem('message') as HTMLTextAreaElement).value,
    };

    const parsed = clientSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0]?.toString() ?? 'general';
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      setState('idle');
      return;
    }

    try {
      const res = await fetch('/api/v1/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setState('success');
        form.reset();
      } else {
        setServerMsg(json.error || 'Your enquiry could not be submitted. Please try again.');
        setState('error');
      }
    } catch {
      setServerMsg('A network error occurred. Please check your connection and try again.');
      setState('error');
    }
  }

  if (state === 'success') {
    return (
      <div className="flex flex-col items-center rounded-lg border border-gold/30 bg-navy/60 p-8 text-center sm:p-10">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-champagne">
          <CheckCircle className="h-6 w-6" />
        </span>
        <h2 className="mt-5 font-display text-3xl font-normal text-ivory">Enquiry Received</h2>
        <div aria-hidden="true" className="mt-4 h-px w-12 bg-gold/45" />
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          Your enquiry has been securely submitted to ZERO &amp; ONE. Our institutional desk reviews all enquiries and responds within our communication cycle.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="mt-6 rounded-sm font-mono text-xs uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-md border border-gold/25 bg-midnight/75 px-4 py-3 text-sm text-ivory placeholder:text-muted/70 transition-colors focus:border-champagne focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/40 disabled:opacity-50';
  const labelClass =
    'mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-gold';
  const errorClass = 'mt-1.5 text-xs text-red-300';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
        <div>
          <label htmlFor="fullName" className={labelClass}>Full Name *</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            disabled={state === 'submitting'}
            className={inputClass}
            placeholder="Your full name"
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
          />
          {errors.fullName && (
            <p id="fullName-error" className={errorClass} role="alert">{errors.fullName}</p>
          )}
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email Address *</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={state === 'submitting'}
            className={inputClass}
            placeholder="your@organization.com"
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className={errorClass} role="alert">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
        <div>
          <label htmlFor="organization" className={labelClass}>Organization</label>
          <input
            id="organization"
            name="organization"
            type="text"
            autoComplete="organization"
            disabled={state === 'submitting'}
            className={inputClass}
            placeholder="Your institution or company"
          />
        </div>
        <div>
          <label htmlFor="enquiryType" className={labelClass}>Nature of Enquiry *</label>
          <select
            id="enquiryType"
            name="enquiryType"
            required
            disabled={state === 'submitting'}
            defaultValue={defaultEnquiryType}
            className={inputClass}
            aria-describedby={errors.enquiryType ? 'enquiryType-error' : undefined}
          >
            {ENQUIRY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {errors.enquiryType && (
            <p id="enquiryType-error" className={errorClass} role="alert">{errors.enquiryType}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="subject" className={labelClass}>Subject *</label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          disabled={state === 'submitting'}
          className={inputClass}
          placeholder="Brief subject of your enquiry"
          aria-describedby={errors.subject ? 'subject-error' : undefined}
        />
        {errors.subject && (
          <p id="subject-error" className={errorClass} role="alert">{errors.subject}</p>
        )}
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>Message *</label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          disabled={state === 'submitting'}
          className={inputClass}
          placeholder="Provide context for your enquiry..."
          aria-describedby={errors.message ? 'message-error' : undefined}
        />
        {errors.message && (
          <p id="message-error" className={errorClass} role="alert">{errors.message}</p>
        )}
      </div>

      {state === 'error' && serverMsg && (
        <div className="flex items-start gap-3 rounded-md border border-red-500/40 bg-red-900/20 p-4" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <p className="text-sm text-red-300">{serverMsg}</p>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-gold/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-muted">
          Submissions are stored securely and reviewed by our institutional desk only.
        </p>
        <button
          type="submit"
          disabled={state === 'submitting'}
          className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-medium text-midnight transition-colors hover:bg-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight disabled:opacity-60"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting…</span>
            </>
          ) : (
            <span>Submit Enquiry</span>
          )}
        </button>
      </div>
    </form>
  );
}
