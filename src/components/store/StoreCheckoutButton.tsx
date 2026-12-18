'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2, Lock, Mail, ShoppingBag } from 'lucide-react';

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let razorpayScriptPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Checkout is only available in the browser.'));
  }
  if (window.Razorpay) return Promise.resolve();
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-razorpay-checkout]',
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener(
          'error',
          () => reject(new Error('Unable to load Razorpay Checkout.')),
          { once: true },
        );
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.dataset.razorpayCheckout = 'true';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Unable to load Razorpay Checkout.'));
      document.body.appendChild(script);
    }).catch((err) => {
      razorpayScriptPromise = null;
      throw err;
    });
  }
  return razorpayScriptPromise;
}

interface CheckoutResponseData {
  internalOrderId: string;
  razorpayOrderId: string;
  keyId: string;
  amount: number;
  currency: string;
  productSlug: string;
  productName: string;
  preorder: boolean;
  customer: { fullName: string; email: string };
}

interface StoreCheckoutButtonProps {
  productSlug: string;
  productName: string;
  priceLabel: string | null;
  isLoggedIn: boolean;
  owned: boolean;
  preorder: boolean;
  loginHref: string;
  className?: string;
}

const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-full border border-gold bg-gold px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-midnight transition-colors hover:border-champagne hover:bg-champagne disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight';

const secondaryLinkClass =
  'inline-flex items-center justify-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-champagne transition-colors hover:border-champagne hover:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne';

const quietLinkClass =
  'inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne';

export function StoreCheckoutButton({
  productSlug,
  productName,
  priceLabel,
  isLoggedIn,
  owned,
  preorder,
  loginHref,
  className = '',
}: StoreCheckoutButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('Starting checkout…');
  const [error, setError] = useState('');

  if (owned) {
    return (
      <Link href="/store/library" className={`${secondaryLinkClass} ${className}`}>
        <span>View in Library</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    );
  }

  if (!priceLabel) {
    return (
      <div className={`flex flex-col items-start gap-2.5 ${className}`}>
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/60">
          Price coming soon
        </span>
        <Link href="/contact" className={quietLinkClass}>
          <Mail className="h-3.5 w-3.5" />
          <span>Enquire about Individual licensing</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <Link href={loginHref} className={`${primaryButtonClass} ${className}`}>
        <Lock className="h-3.5 w-3.5" />
        <span>Sign in to purchase</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    );
  }

  async function handleCheckout() {
    setError('');
    setBusy(true);
    setBusyLabel('Starting checkout…');

    try {
      const checkoutRes = await fetch('/api/store/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productSlug }),
      });
      const checkoutJson = (await checkoutRes.json().catch(() => null)) as {
        data?: CheckoutResponseData;
        error?: { code?: string; message?: string } | string;
      } | null;

      if (!checkoutRes.ok || !checkoutJson?.data) {
        const code = typeof checkoutJson?.error === 'object' ? checkoutJson.error?.code : undefined;
        const message =
          typeof checkoutJson?.error === 'object'
            ? checkoutJson.error?.message
            : checkoutJson?.error;
        if (checkoutRes.status === 401 || code === 'UNAUTHORIZED') {
          router.push(loginHref);
          return;
        }
        if (code === 'ALREADY_OWNED') {
          router.push('/store/library');
          router.refresh();
          return;
        }
        setError(message || 'Unable to start checkout. Please try again.');
        setBusy(false);
        return;
      }

      const data = checkoutJson.data;
      await loadRazorpayScript();
      const RazorpayCtor = window.Razorpay;
      if (!RazorpayCtor) throw new Error('Razorpay Checkout is unavailable.');

      const razorpay = new RazorpayCtor({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'ZERO & ONE',
        description: `${data.productName} — Individual License${data.preorder ? ' (Pre-order)' : ''}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: data.customer.fullName,
          email: data.customer.email,
        },
        notes: {
          product: data.productName,
          license: 'individual',
        },
        theme: { color: '#c9a24a' },
        handler: async (response: RazorpaySuccessResponse) => {
          setBusy(true);
          setBusyLabel('Verifying payment…');
          try {
            const verifyRes = await fetch('/api/store/checkout/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                internalOrderId: data.internalOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyJson = (await verifyRes.json().catch(() => null)) as {
              data?: { libraryUrl?: string };
              error?: { code?: string; message?: string } | string;
            } | null;
            if (!verifyRes.ok) {
              const message =
                typeof verifyJson?.error === 'object'
                  ? verifyJson.error?.message
                  : verifyJson?.error;
              setError(
                message ||
                  'Payment verification failed. If you were charged, please contact support.',
              );
              setBusy(false);
              return;
            }
            router.push(verifyJson?.data?.libraryUrl || '/store/library?purchase=success');
            router.refresh();
          } catch {
            setError('Unable to verify payment. Please contact support.');
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
          },
        },
      });

      setBusy(false);
      razorpay.open();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start checkout. Please try again.',
      );
      setBusy(false);
    }
  }

  return (
    <div className={`flex flex-col items-start gap-2 ${className}`}>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={busy}
        className={primaryButtonClass}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : preorder ? (
          <Lock className="h-3.5 w-3.5" />
        ) : (
          <ShoppingBag className="h-3.5 w-3.5" />
        )}
        <span>
          {busy ? busyLabel : `${preorder ? 'Pre-order' : 'Buy'} — ${priceLabel}`}
        </span>
      </button>
      {error && (
        <p role="alert" className="max-w-xs text-xs leading-relaxed text-red-300">
          {error}
        </p>
      )}
      {productName && (
        <span className="sr-only">
          {preorder
            ? `Pre-order the Individual license for ${productName}`
            : `Buy the Individual license for ${productName}`}
        </span>
      )}
    </div>
  );
}
