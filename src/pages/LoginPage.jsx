import { useState } from 'react';
import { PaintRoller, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { IMAGES } from '../data/mockData.js';

export function LoginPage() {
  const { navigate, setUser } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: false, password: false });
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const passwordValid = password.length >= 6;
    setErrors({ email: !emailValid, password: !passwordValid });

    if (emailValid && passwordValid) {
      setSuccess(true);
      setUser((prev) => ({
        ...prev,
        email: email.trim(),
      }));
      setTimeout(() => navigate(ROUTES.DASHBOARD), 700);
    } else {
      setSuccess(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[45%_55%]">
      {/* Left Section (45%): Editorial Room Photography */}
      <aside className="relative min-h-[300px] lg:min-h-screen overflow-hidden bg-dark-surface flex flex-col justify-between p-gutter-lg sm:p-gutter-xl">
        <img
          src={IMAGES.sageLiving}
          alt="Modern living room with sage green painted walls and natural daylight"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/75 to-dark-surface/75" />

        <button
          type="button"
          onClick={() => navigate(ROUTES.LANDING)}
          className="relative z-10 flex items-center gap-gutter-sm text-left"
        >
          <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
            <PaintRoller className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-title-lg text-dark-on-background">
            Smart Wall Paint Visualizer
          </span>
        </button>

        <div className="relative z-10 flex flex-col gap-gutter-md max-w-md pt-gutter-xl">
          <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg text-dark-on-background text-balance">
            Welcome Back to Your Creative Space.
          </h1>
          <p className="font-body text-body-lg text-dark-on-surface text-pretty">
            Continue exploring colours and transforming your room into something beautiful.
          </p>
          <p className="font-label text-label-md text-dark-primary pt-gutter-xs">
            Imagine It. Paint It. See It.
          </p>
        </div>
      </aside>

      {/* Right Section (55%): Login Form */}
      <main className="bg-light-surface flex flex-col justify-center px-gutter-md sm:px-gutter-xl py-gutter-xl">
        <div className="w-full max-w-md mx-auto flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Welcome Back
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Log in to continue your design journey.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="login-email" className="font-label text-label-md text-light-on-surface">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail
                  className="w-5 h-5 text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@atelierstudio.com"
                  className={`w-full rounded-md border bg-light-surface-container-lowest pl-11 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 shadow-sm transition-colors duration-state-change focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 ${
                    errors.email ? 'border-light-error' : 'border-light-outline-variant'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="font-body text-body-sm text-light-error">
                  Please enter a valid email address.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="login-password"
                className="font-label text-label-md text-light-on-surface"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock
                  className="w-5 h-5 text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full rounded-md border bg-light-surface-container-lowest pl-11 pr-11 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 shadow-sm transition-colors duration-state-change focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 ${
                    errors.password ? 'border-light-error' : 'border-light-outline-variant'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-gutter-sm w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="font-body text-body-sm text-light-error">
                  Password must be at least 6 characters.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Remember Me
                </span>
              </label>
              <button
                type="button"
                onClick={() => setEmail('elena@atelierstudio.com')}
                className="font-label text-label-md text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 mt-gutter-xs"
            >
              Login
            </button>

            {success && (
              <p className="rounded-md bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-sm font-body text-body-sm text-center">
                Welcome back! Redirecting to your Visualizer Studio...
              </p>
            )}
          </form>

          <div className="flex items-center gap-gutter-md">
            <div className="flex-1 h-px bg-light-outline-variant" />
            <span className="font-label text-label-sm text-light-on-surface-variant">OR</span>
            <div className="flex-1 h-px bg-light-outline-variant" />
          </div>

          <button
            type="button"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-lg py-gutter-md font-label text-label-lg shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

          <p className="font-body text-body-md text-light-on-surface-variant text-center">
            Don&apos;t have an account?
            <button
              type="button"
              onClick={() => navigate(ROUTES.SIGNUP)}
              className="font-label text-label-lg text-light-primary hover:underline ml-gutter-xs"
            >
              Create one.
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
