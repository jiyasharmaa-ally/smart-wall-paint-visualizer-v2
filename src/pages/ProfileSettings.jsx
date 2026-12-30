import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, LogOut, ShieldCheck, Lock } from 'lucide-react';
import { useApp, ROUTES } from '../context/AppContext.jsx';
import { AppSidebar } from '../components/AppSidebar.jsx';
import { AppTopBar } from '../components/AppTopBar.jsx';
import {
  ARCHITECTURAL_EASE,
  AtelierReveal,
  HairlineRule,
  MaskedLine,
} from '../components/MotionPrimitives.jsx';

const FINISH_OPTIONS = [
  { id: 'Matte', label: 'Matte', desc: 'Velvety, zero-glare depth' },
  { id: 'Satin', label: 'Satin', desc: 'Soft architectural sheen' },
  { id: 'Glossy', label: 'Glossy', desc: 'Reflective lacquer finish' },
];

function getRoleLabel(role) {
  if (role === 'admin') return 'Administrator';
  if (role === 'user') return 'Standard User';
  return role || '—';
}

export function ProfileSettings() {
  const {
    user,
    isAuthenticated,
    logout,
    navigate,
    activeProject,
    setActiveProject,
    designs,
    systemSettings,
  } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  useEffect(() => {
    if (!savedNotice) return undefined;
    const timer = setTimeout(() => setSavedNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [savedNotice]);

  const displayName = user?.name || '';
  const displayEmail = user?.email || '';
  const rawRole = user?.role || '';
  const roleLabel = getRoleLabel(rawRole);
  const accountId = user?.id ?? null;

  const initials = (user?.name || 'SW')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const currentFinish = activeProject?.finish || 'Matte';
  const savedDesignsCount = Array.isArray(designs) ? designs.length : 0;

  const handleFinishSelect = (finishId) => {
    if (finishId === currentFinish) return;
    setActiveProject((prev) => ({
      ...prev,
      finish: finishId,
    }));
    setSavedNotice(`Active project finish updated to ${finishId}.`);
  };

  const handleSignOut = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className="min-h-screen flex bg-light-surface">
      <AppSidebar
        activeKey="settings"
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AppTopBar
          breadcrumbs={[
            { label: 'Home', route: ROUTES.LANDING },
            { label: 'Dashboard', route: ROUTES.DASHBOARD },
            { label: 'Profile & Settings' },
          ]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 min-w-0 w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 pt-8 sm:pt-12 lg:pt-14 pb-16 lg:pb-24 flex flex-col gap-12 lg:gap-16">
          {/* Editorial Masthead */}
          <section aria-label="Account overview" className="flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-4 max-w-2xl">
                <motion.p
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.5,
                    ease: ARCHITECTURAL_EASE,
                  }}
                  className="font-mono text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant"
                >
                  Account Dossier · {roleLabel}
                </motion.p>

                <h1 className="font-display font-medium text-[clamp(2.2rem,3.8vw,3.4rem)] leading-[1.06] tracking-[-0.025em] text-light-on-surface">
                  <MaskedLine delay={0.08} duration={0.7}>
                    Profile &amp;{' '}
                    <em className="italic font-normal text-light-primary">settings.</em>
                  </MaskedLine>
                </h1>

                <AtelierReveal immediate delay={0.14} y={10}>
                  <p className="font-body font-light text-[15px] leading-[1.6] text-light-on-surface-variant max-w-xl">
                    Review your account details, manage supported workspace preferences for your
                    active room study, and inspect your current browser session.
                  </p>
                </AtelierReveal>
              </div>

              <AtelierReveal immediate delay={0.18} y={8} className="shrink-0">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2.5 rounded-[2px] border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <LogOut strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </AtelierReveal>
            </div>

            <HairlineRule delay={0.12} />
          </section>

          {/* 01 — Profile Section */}
          <section
            aria-labelledby="profile-heading"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <div className="lg:col-span-4 flex flex-col gap-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                01 / Identity
              </p>
              <h2
                id="profile-heading"
                className="font-display font-medium text-[26px] leading-[1.15] tracking-[-0.015em] text-light-on-surface"
              >
                Profile
              </h2>
              <p className="font-body font-light text-[14px] leading-[1.6] text-light-on-surface-variant max-w-xs">
                Information loaded from your authenticated account. Fields remain read-only until
                backend profile editing is available.
              </p>
            </div>

            <AtelierReveal
              immediate
              delay={0.1}
              y={14}
              className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant/65 rounded-[2px] p-6 sm:p-8 flex flex-col gap-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-light-outline-variant/45">
                {avatarFailed || !user?.avatar ? (
                  <div
                    aria-hidden="true"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-[2px] bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[24px] sm:text-[28px] font-normal shrink-0"
                  >
                    {initials}
                  </div>
                ) : (
                  <img
                    src={user?.avatar}
                    alt={displayName || 'User avatar'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-[2px] object-cover ring-1 ring-light-outline-variant/65 shrink-0"
                  />
                )}

                <div className="min-w-0 flex flex-col gap-1.5">
                  <h3 className="font-headline text-[22px] sm:text-[24px] font-normal leading-tight text-light-on-surface truncate">
                    {displayName || '—'}
                  </h3>
                  <p className="font-body text-[14px] text-light-on-surface-variant break-all">
                    {displayEmail || '—'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-light-surface-container font-mono text-[10.5px] uppercase tracking-[0.12em] text-light-on-surface">
                      <ShieldCheck strokeWidth={1.5} className="w-3 h-3 text-light-primary" aria-hidden="true" />
                      {roleLabel}
                    </span>
                    {rawRole && (
                      <span className="font-mono text-[10.5px] text-light-on-surface-variant">
                        ({rawRole})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant flex items-center justify-between gap-2">
                    <span>Full Name</span>
                    <Lock strokeWidth={1.5} className="w-3 h-3 opacity-60" aria-hidden="true" />
                  </dt>
                  <dd className="font-body text-[15px] text-light-on-surface break-words">
                    {displayName || '—'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant flex items-center justify-between gap-2">
                    <span>Email Address</span>
                    <Lock strokeWidth={1.5} className="w-3 h-3 opacity-60" aria-hidden="true" />
                  </dt>
                  <dd className="font-body text-[15px] text-light-on-surface break-all">
                    {displayEmail || '—'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant flex items-center justify-between gap-2">
                    <span>Role</span>
                    <Lock strokeWidth={1.5} className="w-3 h-3 opacity-60" aria-hidden="true" />
                  </dt>
                  <dd className="font-body text-[15px] text-light-on-surface">
                    {roleLabel}
                    {rawRole ? (
                      <span className="ml-2 font-mono text-[11px] text-light-on-surface-variant">
                        {rawRole}
                      </span>
                    ) : null}
                  </dd>
                </div>

                {accountId !== null && (
                  <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40">
                    <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                      Account ID
                    </dt>
                    <dd className="font-mono text-[12.5px] text-light-on-surface-variant break-all">
                      {String(accountId)}
                    </dd>
                  </div>
                )}
              </dl>

              <p className="font-body text-[12.5px] leading-[1.6] text-light-on-surface-variant">
                Name, email, and role cannot be edited from this page yet because no backend profile
                update endpoint is connected.
              </p>
            </AtelierReveal>
          </section>

          <HairlineRule />

          {/* 02 — Preferences Section */}
          <section
            aria-labelledby="preferences-heading"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <div className="lg:col-span-4 flex flex-col gap-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                02 / Workspace
              </p>
              <h2
                id="preferences-heading"
                className="font-display font-medium text-[26px] leading-[1.15] tracking-[-0.015em] text-light-on-surface"
              >
                Preferences
              </h2>
              <p className="font-body font-light text-[14px] leading-[1.6] text-light-on-surface-variant max-w-xs">
                Settings genuinely supported by the current frontend workspace.
              </p>
            </div>

            <AtelierReveal
              delay={0.08}
              y={14}
              className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant/65 rounded-[2px] p-6 sm:p-8 flex flex-col gap-8"
            >
              {/* Supported Functional Control: Active Project Paint Finish */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-body text-[15px] font-semibold text-light-on-surface">
                      Active Project Paint Finish
                    </h3>
                    <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                      Sets the initial finish sheen loaded by Paint Preview for{' '}
                      <span className="text-light-on-surface font-medium">
                        {activeProject?.name || 'your active project'}
                      </span>
                      . Applies to the current browser session.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-light-primary">
                    Current: {currentFinish}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Active project paint finish"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  {FINISH_OPTIONS.map((option) => {
                    const isSelected = currentFinish === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleFinishSelect(option.id)}
                        className={`text-left p-4 rounded-[2px] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                          isSelected
                            ? 'border-light-primary bg-light-surface-variant/35'
                            : 'border-light-outline-variant/65 bg-light-surface-container-low/40 hover:border-light-on-surface/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-body text-[14px] font-semibold text-light-on-surface">
                            {option.label}
                          </span>
                          {isSelected && (
                            <Check
                              strokeWidth={2}
                              className="w-3.5 h-3.5 text-light-primary shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p className="font-body text-[12px] text-light-on-surface-variant">
                          {option.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {savedNotice && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="rounded-[2px] bg-light-secondary-container text-light-on-secondary-container px-4 py-2.5 font-body text-[12.5px]"
                  >
                    {savedNotice}
                  </p>
                )}
              </div>

              <div className="h-px bg-light-outline-variant/45" />

              {/* Read-only Workspace Facts */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                <div className="flex flex-col gap-1">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Active Room Study
                  </dt>
                  <dd className="font-body text-[14px] text-light-on-surface">
                    {activeProject?.name || '—'}
                    {activeProject?.roomType ? (
                      <span className="text-light-on-surface-variant">
                        {' '}
                        · {activeProject.roomType}
                      </span>
                    ) : null}
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Selected Pigment
                  </dt>
                  <dd className="font-body text-[14px] text-light-on-surface inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-[2px] border border-black/10 shrink-0"
                      style={{
                        backgroundColor: activeProject?.selectedColour?.hex || '#A3B09A',
                      }}
                    />
                    <span>{activeProject?.selectedColour?.name || '—'}</span>
                    {activeProject?.selectedColour?.hex && (
                      <span className="font-mono text-[11px] text-light-on-surface-variant">
                        {activeProject.selectedColour.hex}
                      </span>
                    )}
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Saved Designs (Local)
                  </dt>
                  <dd className="font-body text-[14px] text-light-on-surface">
                    {savedDesignsCount} {savedDesignsCount === 1 ? 'design' : 'designs'} stored in
                    this browser
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Room Upload Limits
                  </dt>
                  <dd className="font-body text-[14px] text-light-on-surface">
                    Up to {systemSettings?.maxUploadMb ?? 10} MB ·{' '}
                    {systemSettings?.supportedFormats || 'JPG, JPEG, PNG'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Appearance Theme
                  </dt>
                  <dd className="font-body text-[14px] text-light-on-surface">
                    Light Atelier
                    <span className="block font-body text-[12.5px] text-light-on-surface-variant mt-0.5">
                      Theme switching and dark mode are not implemented across the app yet, so no
                      appearance toggle is shown here.
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-light-outline-variant/45">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.PAINT_PREVIEW)}
                  className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] text-light-primary hover:underline cursor-pointer rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span>Open Paint Preview</span>
                  <ArrowUpRight strokeWidth={1.6} className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.MY_DESIGNS)}
                  className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] text-light-on-surface-variant hover:text-light-on-surface transition-colors cursor-pointer rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span>View My Designs</span>
                  <ArrowUpRight strokeWidth={1.6} className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </AtelierReveal>
          </section>

          <HairlineRule />

          {/* 03 — Account & Security Section */}
          <section
            aria-labelledby="security-heading"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <div className="lg:col-span-4 flex flex-col gap-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                03 / Session
              </p>
              <h2
                id="security-heading"
                className="font-display font-medium text-[26px] leading-[1.15] tracking-[-0.015em] text-light-on-surface"
              >
                Account &amp; Security
              </h2>
              <p className="font-body font-light text-[14px] leading-[1.6] text-light-on-surface-variant max-w-xs">
                Live details from your current authentication state in this browser.
              </p>
            </div>

            <AtelierReveal
              delay={0.08}
              y={14}
              className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant/65 rounded-[2px] p-6 sm:p-8 flex flex-col gap-7"
            >
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Session Status
                  </dt>
                  <dd className="font-body text-[15px] text-light-on-surface">
                    {isAuthenticated ? 'Signed in (verified on startup)' : 'Signed out'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Access Level
                  </dt>
                  <dd className="font-body text-[15px] text-light-on-surface">
                    {rawRole === 'admin'
                      ? 'Standard workspace & Admin Console'
                      : 'Standard workspace'}
                  </dd>
                </div>

                <div className="flex flex-col gap-1.5 pb-3 border-b border-light-outline-variant/40 sm:col-span-2">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                    Session Verification &amp; Storage
                  </dt>
                  <dd className="font-body text-[13.5px] leading-[1.6] text-light-on-surface-variant">
                    Your sign-in token and basic profile are saved in local browser storage so your
                    session persists across page refreshes. When the app loads with a saved session,
                    your token is verified once with the server before protected pages open. If the
                    server rejects it (HTTP 401), your stored session is cleared and you are
                    redirected to sign in. If the server is temporarily unavailable or returns an
                    unexpected response, protected pages remain blocked while keeping your saved
                    session so you can retry or sign out. Continuous background checks, password
                    changes, and account deletion are not implemented yet.
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <p className="font-body text-[12.5px] text-light-on-surface-variant">
                  Signing out removes your stored session token and user data while keeping your
                  saved designs on this device.
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-[2px] bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-[12px] font-semibold uppercase tracking-[0.12em] hover:bg-light-primary-container transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  <LogOut strokeWidth={1.6} className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Log Out</span>
                </button>
              </div>
            </AtelierReveal>
          </section>
        </main>
      </div>
    </div>
  );
}

export default ProfileSettings;
