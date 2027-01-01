'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, HeartHandshake, Info, Loader2, ShieldCheck } from 'lucide-react';

const PRESET_AMOUNTS = [100, 250, 500, 1000] as const;

export function DonateExperience() {
  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(500);
  const [customAmount, setCustomAmount] = useState<string>('2500');
  const [donorName, setDonorName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const effectiveAmount =
    selectedPreset === 'custom'
      ? Number(customAmount) || 0
      : selectedPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (effectiveAmount < 1) {
      setError('Please select or enter a valid contribution amount (minimum ₹1).');
      return;
    }

    const displayName = isAnonymous
      ? 'Anonymous Supporter'
      : donorName.trim();

    if (!isAnonymous && displayName.length < 2) {
      setError('Please enter your name or choose the anonymous option.');
      return;
    }

    setSubmitting(true);
    try {
      const note = message.trim()
        ? message.trim()
        : 'Voluntary contribution intent to support ZERO & ONE technology research and development.';

      const res = await fetch('/api/v1/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: displayName,
          email: email.trim(),
          organization: isAnonymous ? 'Anonymous' : undefined,
          enquiryType: 'general',
          subject: `Contribution Intent: ₹${effectiveAmount.toLocaleString('en-IN')}`,
          message: `Voluntary Contribution Intent\nAmount: ₹${effectiveAmount.toLocaleString('en-IN')}\nAnonymous: ${isAnonymous ? 'Yes' : 'No'}\nNote: ${note}`,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Unable to record contribution intent. Please check your details.');
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Network error while contacting the ZERO & ONE institutional desk.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="editorial-surface rounded-lg p-7 sm:p-10"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-teal/50 bg-teal/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
          <CheckCircle2 className="h-4 w-4" />
          <span>Contribution Intent Recorded</span>
        </div>
        <h3 className="mt-5 font-display text-3xl font-normal leading-tight tracking-[-0.02em] text-ivory sm:text-4xl">
          Thank You for Supporting What We Build.
        </h3>
        <div aria-hidden="true" className="mt-5 h-px w-14 bg-gold/45" />
        <p className="mt-5 text-base leading-relaxed text-ivory/85">
          Your contribution intent of{' '}
          <span className="font-mono text-champagne">
            ₹{effectiveAmount.toLocaleString('en-IN')}
          </span>{' '}
          has been recorded with our institutional desk. Because our automated payment gateway integration is currently being finalized, no card or payment was charged—our team will follow up at{' '}
          <span className="text-champagne">{email}</span> once direct contribution channels are live.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage('');
          }}
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-gold/45 px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-champagne transition-colors hover:border-champagne hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          Submit Another Contribution Intent
        </button>
      </motion.div>
    );
  }

  const inputClass =
    'mt-2 w-full rounded-md border border-gold/25 bg-midnight/75 px-4 py-2.5 text-sm text-ivory placeholder:text-muted/70 transition-colors focus:border-champagne focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/40 disabled:opacity-55';
  const labelClass =
    'block font-mono text-[11px] uppercase tracking-[0.18em] text-gold';
  const presetBase =
    'rounded-md border px-3 py-3 font-mono text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight active:scale-[0.985] min-[1100px]:px-4';

  return (
    <form onSubmit={handleSubmit} className="editorial-surface space-y-6 rounded-lg p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-5">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
            Voluntary Support
          </div>
          <h2 className="mt-2 font-display text-3xl font-normal leading-tight tracking-[-0.02em] text-ivory">
            Select Contribution Amount
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
          <Info className="h-3.5 w-3.5" />
          Gateway Coming Soon
        </span>
      </div>

      {/* Preset Amounts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {PRESET_AMOUNTS.map((amt) => {
          const active = selectedPreset === amt;
          return (
            <button
              key={amt}
              type="button"
              onClick={() => setSelectedPreset(amt)}
              className={`${presetBase} ${
                active
                  ? 'border-gold bg-gold font-semibold text-midnight shadow-[0_10px_28px_rgba(198,161,91,0.2)]'
                  : 'border-gold/25 bg-midnight/70 text-ivory hover:border-champagne/70 hover:text-champagne'
              }`}
            >
              ₹{amt.toLocaleString('en-IN')}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setSelectedPreset('custom')}
          className={`col-span-2 ${presetBase} sm:col-span-1 ${
            selectedPreset === 'custom'
              ? 'border-gold bg-gold font-semibold text-midnight shadow-[0_10px_28px_rgba(198,161,91,0.2)]'
              : 'border-gold/25 bg-midnight/70 text-ivory hover:border-champagne/70 hover:text-champagne'
          }`}
        >
          Custom
        </button>
      </div>

      {selectedPreset === 'custom' && (
        <div>
          <label htmlFor="donate-custom-amount" className={labelClass}>
            Custom Amount (INR ₹)
          </label>
          <input
            id="donate-custom-amount"
            type="number"
            min={1}
            step={1}
            required
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className={`${inputClass} font-mono`}
          />
        </div>
      )}

      {/* Donor Details */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="donate-name" className={labelClass}>
            Donor Name {isAnonymous && '(Hidden)'}
          </label>
          <input
            id="donate-name"
            type="text"
            disabled={isAnonymous}
            required={!isAnonymous}
            value={isAnonymous ? 'Anonymous Supporter' : donorName}
            onChange={(e) => setDonorName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="donate-email" className={labelClass}>
            Email Address
          </label>
          <input
            id="donate-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="donate-message" className={labelClass}>
          Optional Message
        </label>
        <textarea
          id="donate-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share a note or area of ZERO & ONE engineering you are most excited about..."
          className={inputClass}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-ivory/85">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-4 w-4 rounded border-gold/40 bg-midnight accent-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        />
        <span>Keep my contribution anonymous</span>
      </label>

      {/* Honest Gateway Notice */}
      <div className="rounded-lg border border-gold/20 bg-midnight/75 p-4 text-xs leading-relaxed text-muted sm:p-5">
        <div className="flex items-center gap-2 font-mono uppercase tracking-[0.16em] text-champagne">
          <ShieldCheck className="h-4 w-4 text-teal" />
          <span>Payment Status: Gateway Integration Pending</span>
        </div>
        <p className="mt-2">
          Online card/UPI checkout is not yet enabled, and ZERO &amp; ONE does not collect or store payment card details on this website. Submitting this form records your voluntary contribution intent with our institutional desk.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-midnight shadow-lg transition-all hover:bg-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight active:scale-[0.99] disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <HeartHandshake className="h-4 w-4" />
        )}
        <span>
          Record Contribution Intent (₹{effectiveAmount.toLocaleString('en-IN')})
        </span>
      </button>
    </form>
  );
}
