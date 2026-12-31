"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CustomerRole } from "@prisma/client";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

const REGISTER_INTERESTS: { value: CustomerRole; label: string; detail: string }[] = [
  { value: CustomerRole.BUYER, label: "Buy digital assets", detail: "Store characters, backgrounds and bundles" },
  { value: CustomerRole.STUDENT, label: "Take a course", detail: "Veyomint Academy classes" },
  { value: CustomerRole.BOTH, label: "Both", detail: "Store and Academy with one account" },
];

function defaultCustomerRole(callbackUrl?: string): CustomerRole {
  if (callbackUrl?.startsWith("/store")) return CustomerRole.BUYER;
  if (callbackUrl?.includes("/academy")) return CustomerRole.STUDENT;
  return CustomerRole.BOTH;
}

interface AuthFormProps {
  callbackUrl?: string;
}

interface LoginFormProps extends AuthFormProps {
  initialEmail?: string;
  verified?: boolean;
}

interface VerifyEmailViewProps {
  token?: string;
  initialEmail?: string;
  sent?: boolean;
  callbackUrl?: string;
}

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none";

const ALERT_ERROR_CLASS =
  "rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-[var(--text-primary)]";

const ALERT_SUCCESS_CLASS =
  "rounded-lg border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] px-3.5 py-2.5 text-sm text-[var(--accent-creative-ink)]";

function buildLoginHref(opts: { email?: string; verified?: boolean; callbackUrl?: string }) {
  const params = new URLSearchParams();
  if (opts.verified) params.set("verified", "1");
  if (opts.email) params.set("email", opts.email);
  if (opts.callbackUrl && /^\/(?![\\/])/.test(opts.callbackUrl)) {
    params.set("callbackUrl", opts.callbackUrl);
  }
  const qs = params.toString();
  return qs ? `/login?${qs}` : "/login";
}

export function LoginForm({ callbackUrl, initialEmail = "", verified = false }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResendMessage(null);
    setNeedsVerification(false);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, callbackUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to sign in.");
        if (json?.error?.details?.reason === "EMAIL_NOT_VERIFIED") {
          setNeedsVerification(true);
        }
        return;
      }
      router.push(json.data.redirectTo ?? "/academy/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) return;
    setResending(true);
    setResendMessage(null);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, callbackUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to resend verification email.");
        return;
      }
      setResendMessage(json.data.message);
    } catch {
      setError("Network error while resending verification email.");
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {verified && !error && (
        <div role="status" className={ALERT_SUCCESS_CLASS}>
          Your email has been verified. Sign in with your password to continue.
        </div>
      )}

      {resendMessage && (
        <div role="status" className={ALERT_SUCCESS_CLASS}>
          {resendMessage}
        </div>
      )}

      {error && (
        <div role="alert" className={ALERT_ERROR_CLASS}>
          <p>{error}</p>
          {needsVerification && (
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="mt-2 inline-flex items-center rounded-md border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-tech-ink)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
            >
              {resending ? "Sending verification email..." : "Resend verification email"}
            </button>
          )}
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-[var(--text-secondary)]">
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT_CLASS}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="block text-sm font-medium text-[var(--text-secondary)]">
            Password
          </label>
          <Link
            href={callbackUrl ? `/forgot-password?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/forgot-password"}
            className="text-xs font-medium text-[var(--accent-tech-ink)] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT_CLASS}
          placeholder="••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Signing in..." : "Sign In"}
      </button>

      <div className="relative py-2">
        <span className="block text-center text-xs text-[var(--text-muted)]">or</span>
      </div>
      <GoogleSignInButton callbackUrl={callbackUrl} />

      <p className="text-center text-sm text-[var(--text-muted)]">
        {callbackUrl?.startsWith("/store") ? "New to Veyomint Store?" : "New to Veyomint?"}{" "}
        <Link
          href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"}
          className="font-medium text-[var(--accent-creative-ink)] hover:underline"
        >
          {callbackUrl?.startsWith("/store") ? "Create a Store account" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

const OPTIONAL_APPLY_OPTIONS = [
  { value: "SELLER", label: "Seller / Creator" },
  { value: "SCRIPT_WRITER", label: "Story Writer" },
  { value: "VOICE_ARTIST", label: "Voice Artist" },
] as const;

export function RegisterForm({ callbackUrl }: AuthFormProps) {
  const router = useRouter();
  const [customerRole, setCustomerRole] = useState(() => defaultCustomerRole(callbackUrl));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [optionalApplies, setOptionalApplies] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleApply(value: string) {
    setOptionalApplies((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          customerRole,
          ...(optionalApplies.length ? { optionalApplies } : {}),
          ...(callbackUrl ? { callbackUrl } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to create account.");
        return;
      }
      const params = new URLSearchParams({
        sent: "1",
        email: json.data?.user?.email ?? email,
      });
      if (callbackUrl && /^\/(?![\\/])/.test(callbackUrl)) {
        params.set("callbackUrl", callbackUrl);
      }
      router.push(`/verify-email?${params.toString()}`);
      router.refresh();
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className={ALERT_ERROR_CLASS}>
          {error}
        </div>
      )}

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-[var(--text-secondary)]">What would you like to do?</legend>
        {REGISTER_INTERESTS.map((opt) => {
          const active = customerRole === opt.value;
          return (
            <label
              key={opt.value}
              className={`flex cursor-pointer gap-3 rounded-lg border px-3 py-3 transition-colors ${
                active
                  ? "border-[var(--accent-creative)] bg-[var(--accent-creative-bg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              }`}
            >
              <input
                type="radio"
                name="customerRole"
                required
                className="mt-0.5 h-4 w-4 accent-[var(--accent-creative)]"
                checked={active}
                onChange={() => setCustomerRole(opt.value)}
              />
              <span>
                <span className="block text-sm font-medium text-[var(--text-primary)]">{opt.label}</span>
                <span className="block text-sm text-[var(--text-muted)]">{opt.detail}</span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <fieldset className="space-y-2 rounded-lg border border-[var(--border-subtle)] p-3">
        <legend className="text-sm font-medium text-[var(--text-secondary)]">
          Also apply as (optional, pending approval)
        </legend>
        {OPTIONAL_APPLY_OPTIONS.map((opt) => (
          <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={optionalApplies.includes(opt.value)}
              onChange={() => toggleApply(opt.value)}
              className="h-4 w-4 accent-[var(--accent-creative)]"
            />
            {opt.label}
          </label>
        ))}
      </fieldset>

      <div>
        <label htmlFor="register-name" className="block text-sm font-medium text-[var(--text-secondary)]">
          Full name
        </label>
        <input
          id="register-name"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={INPUT_CLASS}
          placeholder="Your full name"
        />
      </div>

      <div>
        <label htmlFor="register-email" className="block text-sm font-medium text-[var(--text-secondary)]">
          Email address
        </label>
        <input
          id="register-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT_CLASS}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="register-phone" className="block text-sm font-medium text-[var(--text-secondary)]">
          WhatsApp / Phone <span className="text-xs text-[var(--text-muted)]">(Optional)</span>
        </label>
        <input
          id="register-phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={INPUT_CLASS}
          placeholder="+91 98765 43210"
        />
      </div>

      <div>
        <label htmlFor="register-password" className="block text-sm font-medium text-[var(--text-secondary)]">
          Password <span className="text-xs text-[var(--text-muted)]">(min 8 characters)</span>
        </label>
        <input
          id="register-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT_CLASS}
          placeholder="••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Creating account..." : "Create Account"}
      </button>

      <div className="relative py-2">
        <span className="block text-center text-xs text-[var(--text-muted)]">or</span>
      </div>
      <GoogleSignInButton callbackUrl={callbackUrl} customerRole={customerRole} />

      <p className="text-center text-sm text-[var(--text-muted)]">
        Already registered?{" "}
        <Link
          href={callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"}
          className="font-medium text-[var(--accent-tech-ink)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function VerifyEmailView({
  token = "",
  initialEmail = "",
  sent = false,
  callbackUrl,
}: VerifyEmailViewProps) {
  const attemptedTokenRef = useRef<string | null>(null);
  const [verifying, setVerifying] = useState(Boolean(token));
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [resendEmail, setResendEmail] = useState(initialEmail);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token || attemptedTokenRef.current === token) {
      return;
    }
    attemptedTokenRef.current = token;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.ok) {
          setVerifyError(json?.error?.message ?? "Verification link is invalid or has expired.");
        } else {
          setVerifiedEmail(json.data?.email ?? "");
        }
      } catch {
        if (!cancelled) {
          setVerifyError("Network error while verifying your email. Please refresh and retry.");
        }
      } finally {
        if (!cancelled) {
          setVerifying(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function onResendSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResendError(null);
    setResendStatus(null);
    setResending(true);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail, callbackUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setResendError(json?.error?.message ?? "Unable to send verification link.");
        return;
      }
      setResendStatus(json.data.message);
    } catch {
      setResendError("Network error while sending verification link.");
    } finally {
      setResending(false);
    }
  }

  if (token && verifying) {
    return (
      <div role="status" className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--text-secondary)]">
        Verifying your email address...
      </div>
    );
  }

  if (verifiedEmail !== null) {
    const loginHref = buildLoginHref({
      email: verifiedEmail || initialEmail,
      verified: true,
      callbackUrl,
    });

    return (
      <div className="space-y-5">
        <div role="status" className={ALERT_SUCCESS_CLASS}>
          Your email address {verifiedEmail ? `(${verifiedEmail}) ` : ""}is now verified.
        </div>
        <Link
          href={loginHref}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
        >
          Continue to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {verifyError && (
        <div role="alert" className={ALERT_ERROR_CLASS}>
          {verifyError}
        </div>
      )}

      {sent && !verifyError && (
        <div role="status" className={ALERT_SUCCESS_CLASS}>
          We sent a verification link to{" "}
          <span className="font-semibold">{initialEmail || "your email address"}</span>. Click the
          link in your inbox, then sign in below.
        </div>
      )}

      {resendStatus && (
        <div role="status" className={ALERT_SUCCESS_CLASS}>
          {resendStatus}
        </div>
      )}

      {resendError && (
        <div role="alert" className={ALERT_ERROR_CLASS}>
          {resendError}
        </div>
      )}

      <form onSubmit={onResendSubmit} className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <p className="text-xs text-[var(--text-muted)]">
          Didn&apos;t receive the email or did your link expire? Enter your registered email to send a new verification link.
        </p>
        <div>
          <label htmlFor="resend-verify-email" className="block text-sm font-medium text-[var(--text-secondary)]">
            Email address
          </label>
          <input
            id="resend-verify-email"
            type="email"
            required
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
            className={INPUT_CLASS}
            placeholder="you@example.com"
          />
        </div>
        <button
          type="submit"
          disabled={resending}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-[var(--border-medium)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
        >
          {resending ? "Sending verification email..." : "Resend Verification Email"}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--text-muted)]">
        Already verified?{" "}
        <Link
          href={buildLoginHref({ email: resendEmail || initialEmail, callbackUrl })}
          className="font-medium text-[var(--accent-tech-ink)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to process request.");
        return;
      }
      setStatusMessage(json.data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className={ALERT_ERROR_CLASS}>
          {error}
        </div>
      )}
      {statusMessage && (
        <div role="status" className={ALERT_SUCCESS_CLASS}>
          {statusMessage}
        </div>
      )}
      <div>
        <label htmlFor="forgot-email" className="block text-sm font-medium text-[var(--text-secondary)]">
          Email address
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT_CLASS}
          placeholder="you@example.com"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Sending reset link..." : "Send Reset Link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to reset password.");
        return;
      }
      router.push("/login?reset=1");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className={ALERT_ERROR_CLASS}>
          {error}
        </div>
      )}
      <div>
        <label htmlFor="reset-password" className="block text-sm font-medium text-[var(--text-secondary)]">
          New password
        </label>
        <input
          id="reset-password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT_CLASS}
          placeholder="••••••••"
        />
      </div>
      <button
        type="submit"
        disabled={submitting || !token}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)] transition hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Updating password..." : "Update Password"}
      </button>
      {!token && (
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <Link href="/forgot-password" className="font-medium text-[var(--accent-tech-ink)] hover:underline">
            Request a new reset link
          </Link>
          <Link href="/login" className="text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline">
            Back to Sign In
          </Link>
        </div>
      )}
    </form>
  );
}
