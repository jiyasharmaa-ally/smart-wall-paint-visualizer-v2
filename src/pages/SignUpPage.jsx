import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { registerUser } from '../services/authService.js';
import { IMAGES } from '../data/mockData.js';
import { ARCHITECTURAL_EASE, AtelierReveal, MaskedLine } from '../components/MotionPrimitives.jsx';

export function SignUpPage() {
  const { navigate } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || success) return;

    const nextErrors = {
      name: name.trim().length < 2,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
      password: password.length < 8,
      confirm: confirm.length === 0 || confirm !== password,
      terms: !terms,
    };
    setErrors(nextErrors);
    setApiError('');

    const isValid = !Object.values(nextErrors).some(Boolean);
    if (!isValid) {
      setSuccess(false);
      return;
    }

    setIsSubmitting(true);
    setSuccess(false);

    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(true);
      redirectTimerRef.current = setTimeout(() => {
        navigate(ROUTES.LOGIN);
      }, 1200);
    } catch (err) {
      if (err?.status === 409) {
        setApiError(
          err.message && err.message.trim()
            ? err.message.trim()
            : 'An account with this email is already registered. Please sign in instead.'
        );
      } else if (err?.message && err.message.trim()) {
        setApiError(err.message.trim());
      } else {
        setApiError('Unable to create your account right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[58%_42%] bg-light-surface">
      {/* Left Luminous Editorial Photograph */}
      <aside className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-screen overflow-hidden bg-light-surface-container-high flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        <motion.img
          initial={{ scale: 1.05, opacity: 0.9 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: ARCHITECTURAL_EASE }}
          src={IMAGES.bedroomCalm}
          alt="Serene bedroom painted in warm alabaster linen with soft morning daylight"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#1C1C19]/42 via-transparent to-[#1C1C19]/72 pointer-events-none"
        />

        <button
          type="button"
          onClick={() => navigate(ROUTES.LANDING)}
          className="relative z-10 inline-flex items-center gap-3 text-left self-start cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCF9F4]"
        >
          <span aria-hidden="true" className="w-2.5 h-2.5 bg-[#FCF9F4] inline-block" />
          <span className="font-headline text-[19px] text-[#FCF9F4] tracking-[-0.01em]">
            Smart Wall
          </span>
        </button>

        <div className="relative z-10 max-w-lg flex flex-col gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FCF9F4]/80">
            Plate V — Warm Linen Bedroom
          </p>
          <h1 className="font-display font-medium text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.12] tracking-[-0.02em] text-[#FCF9F4]">
            Begin a space that feels <em className="italic font-normal">quietly yours.</em>
          </h1>
          <p className="font-body font-light text-[14px] sm:text-[15px] leading-[1.6] text-[#FCF9F4]/88 max-w-md hidden sm:block">
            Build your private archive of room previews, undertone comparisons, and decorator-ready
            specifications.
          </p>
        </div>
      </aside>

      {/* Right Warm-Ivory Editorial Registration Form */}
      <main className="bg-light-surface flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-8 sm:py-10">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(ROUTES.LANDING)}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant hover:text-light-on-surface transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </button>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant">
            New Account
          </span>
        </div>

        <div className="w-full max-w-sm mx-auto py-8 flex flex-col gap-7">
          <header className="flex flex-col gap-2">
            <h2 className="font-display font-medium text-[clamp(1.9rem,2.8vw,2.4rem)] leading-[1.08] tracking-[-0.02em] text-light-on-surface">
              <MaskedLine>Create account</MaskedLine>
            </h2>
            <AtelierReveal immediate delay={0.12} y={10}>
              <p className="font-body font-light text-[14px] text-light-on-surface-variant">
                Open your personal atelier in under a minute.
              </p>
            </AtelierReveal>
          </header>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {/* Full Name */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-name"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'signup-name-error' : undefined}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Elena Vance"
                className={`w-full bg-transparent border-b py-2 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant/45 transition-colors focus:outline-none ${
                  errors.name
                    ? 'border-light-error focus:border-light-error'
                    : 'border-light-outline-variant focus:border-light-primary'
                }`}
              />
              {errors.name && (
                <p id="signup-name-error" role="alert" className="font-body text-[12px] text-light-error">
                  Please enter your full name.
                </p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-email"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant"
              >
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'signup-email-error' : undefined}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@atelierstudio.com"
                className={`w-full bg-transparent border-b py-2 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant/45 transition-colors focus:outline-none ${
                  errors.email
                    ? 'border-light-error focus:border-light-error'
                    : 'border-light-outline-variant focus:border-light-primary'
                }`}
              />
              {errors.email && (
                <p id="signup-email-error" role="alert" className="font-body text-[12px] text-light-error">
                  Please enter a valid email address.
                </p>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-password"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="signup-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'signup-password-error' : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={`w-full bg-transparent border-b pr-10 py-2 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant/45 transition-colors focus:outline-none ${
                    errors.password
                      ? 'border-light-error focus:border-light-error'
                      : 'border-light-outline-variant focus:border-light-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((prev) => !prev)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-0 w-9 h-9 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {showPw ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="signup-password-error" role="alert" className="font-body text-[12px] text-light-error">
                  Password must be at least 8 characters.
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-confirm"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant"
              >
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(errors.confirm)}
                  aria-describedby={errors.confirm ? 'signup-confirm-error' : undefined}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter your password"
                  className={`w-full bg-transparent border-b pr-10 py-2 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant/45 transition-colors focus:outline-none ${
                    errors.confirm
                      ? 'border-light-error focus:border-light-error'
                      : 'border-light-outline-variant focus:border-light-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-0 w-9 h-9 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirm && (
                <p id="signup-confirm-error" role="alert" className="font-body text-[12px] text-light-error">
                  Passwords do not match.
                </p>
              )}
            </div>

            {/* Terms */}
            <div className="flex flex-col gap-1.5 pt-1">
              <label className="inline-flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={terms}
                  aria-invalid={Boolean(errors.terms)}
                  aria-describedby={errors.terms ? 'signup-terms-error' : undefined}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded-[2px] border-light-outline-variant accent-light-primary cursor-pointer"
                />
                <span className="font-body text-[12px] leading-[1.55] text-light-on-surface-variant">
                  I agree to the{' '}
                  <span className="text-light-on-surface underline decoration-light-outline-variant underline-offset-2">
                    Terms and Conditions
                  </span>{' '}
                  and{' '}
                  <span className="text-light-on-surface underline decoration-light-outline-variant underline-offset-2">
                    Privacy Policy
                  </span>
                  .
                </span>
              </label>
              {errors.terms && (
                <p id="signup-terms-error" role="alert" className="font-body text-[12px] text-light-error">
                  Please accept the Terms and Conditions to continue.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || success}
              aria-busy={isSubmitting}
              className="group w-full inline-flex items-center justify-between rounded-[2px] bg-light-primary text-light-on-primary px-6 py-3.5 font-label text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed mt-1"
            >
              <span>{isSubmitting ? 'Creating Account…' : 'Create Account'}</span>
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              )}
            </button>

            {apiError && (
              <p
                role="alert"
                aria-live="assertive"
                className="rounded-[2px] bg-light-error-container text-light-on-error-container px-4 py-3 font-body text-[13px]"
              >
                {apiError}
              </p>
            )}

            {success && (
              <p
                role="status"
                aria-live="polite"
                className="rounded-[2px] bg-light-secondary-container text-light-on-secondary-container px-4 py-3 font-body text-[13px]"
              >
                Account created successfully. Please sign in.
              </p>
            )}
          </form>

          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-light-outline-variant/65" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-light-on-surface-variant">
              Or
            </span>
            <div className="flex-1 h-px bg-light-outline-variant/65" />
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled
              aria-disabled="true"
              aria-describedby="signup-google-unavailable"
              className="w-full inline-flex items-center justify-center gap-3 rounded-[2px] bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant/75 px-6 py-3 font-label text-[12px] font-semibold uppercase tracking-[0.12em] opacity-60 cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
            <p
              id="signup-google-unavailable"
              className="font-body text-[11px] text-light-on-surface-variant text-center"
            >
              Google sign-up is not available yet.
            </p>
          </div>
        </div>

        <p className="font-body text-[13px] text-light-on-surface-variant text-center">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOGIN)}
            className="font-semibold text-light-primary hover:underline cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            Sign in
          </button>
        </p>
      </main>
    </div>
  );
}
