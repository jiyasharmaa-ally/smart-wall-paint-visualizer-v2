# Smart Wall Paint Visualizer — Master Design System

> **Source of truth** documenting the existing warm-editorial design system in `index.html`, `src/index.css`, `src/components/`, and `src/data/mockData.js`, paired with adapted principles from [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
>
> **Stack:** React 19 · Vite 8 · JavaScript (ES6+) / JSX · Tailwind CSS v4 (CSS-first `@theme`) · `lucide-react` · React Context API.
>
> **Status:** Documentation baseline only. Existing token values reflect the current codebase verbatim.

---

## 1. Visual Identity & Style Direction

- **Aesthetic Family (UI UX Pro Max taxonomy):** Soft UI Evolution + Minimalism & Warm Editorial Craft.
- **Core Principle:** Quiet, warm-ivory architectural surfaces frame room photography and paint swatches so that user-selected wall colors remain the visual focal point.
- **Anti-Patterns to Avoid:**
  - Competing neon accents, purple/pink AI-style gradients, or heavy drop shadows.
  - Emojis as UI icons (use `lucide-react` SVGs exclusively).
  - Hardcoded hex values in new components where a semantic `@theme` token already exists (note existing exceptions listed in Section 9).
  - Color-only status communication (always pair color with an icon, checkmark, or text label).
  - Decorative blur-heavy overlays inside high-density studio/admin panels.

---

## 2. Color Tokens (Verbatim from `src/index.css`)

Defined inside Tailwind CSS v4 `@theme` in `src/index.css` (zero `tailwind.config.js`).

### Brand & Semantic Accents

| Token | Hex | Utility Examples | Usage |
| :--- | :--- | :--- | :--- |
| `--color-accent` | `#B84A32` | `bg-accent`, `text-accent` | Primary terracotta brand accent |
| `--color-success` | `#2E6B4E` | `text-success`, `bg-success` | Completed workflow steps, positive trend states |
| `--color-warning` | `#A36414` | `text-warning`, `bg-warning` | Caution states and non-blocking warnings |

### Light Palette (Active Application Theme)

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-light-primary` | `#98331D` | Primary actions, active step/tool highlight, focus rings |
| `--color-light-on-primary` | `#FFFFFF` | Text/icons placed on `light-primary` |
| `--color-light-primary-container` | `#B84A32` | Hover state for primary buttons, text selection highlight |
| `--color-light-on-primary-container` | `#FFECE9` | Text/icons on `light-primary-container` |
| `--color-light-secondary` | `#4E6358` | Sage secondary accent, completed states, saved/uploads comparison |
| `--color-light-on-secondary` | `#FFFFFF` | Text/icons on `light-secondary` |
| `--color-light-secondary-container` | `#D1E8DA` | Toast banners, active/ready status chips, Apply Selection CTA |
| `--color-light-on-secondary-container` | `#21342B` | Text/icons on `light-secondary-container` |
| `--color-light-tertiary` | `#005E69` | Reserved deep teal tertiary accent |
| `--color-light-on-tertiary` | `#FFFFFF` | Text/icons on `light-tertiary` |
| `--color-light-tertiary-container` | `#007986` | Tertiary container |
| `--color-light-on-tertiary-container` | `#D0F8FF` | Text/icons on `light-tertiary-container` |
| `--color-light-error` | `#BA1A1A` | Destructive buttons (Delete, Logout hover) |
| `--color-light-on-error` | `#FFFFFF` | Text/icons on `light-error` |
| `--color-light-error-container` | `#FFDAD6` | Error/empty-selection alert banners, destructive hover fill |
| `--color-light-on-error-container` | `#93000A` | Text/icons on `light-error-container` |
| `--color-light-background` | `#FCF9F4` | Page background canvas |
| `--color-light-on-background` | `#1C1C19` | Primary text on `light-background` |
| `--color-light-surface` | `#FCF9F4` | `body` background surface (`index.html`) |
| `--color-light-surface-dim` | `#DCDAD5` | Dimmed surface |
| `--color-light-surface-bright` | `#FCF9F4` | Bright surface |
| `--color-light-surface-container-lowest` | `#FFFFFF` | Cards, headers, sidebars, inspector panels, modals |
| `--color-light-surface-container-low` | `#F6F3EE` | Inputs, subtle tool strips, info cards, hover fills |
| `--color-light-surface-container` | `#F0EDE9` | Workspace gutters, inactive chips, segmented control tracks |
| `--color-light-surface-container-high` | `#EBE8E3` | Canvas framing backdrops, image loading skeletons |
| `--color-light-surface-container-highest` | `#E5E2DD` | Slider tracks, high-contrast neutral container |
| `--color-light-on-surface` | `#1C1C19` | Primary headings and body copy |
| `--color-light-surface-variant` | `#FBDCD5` | Active sidebar navigation pill, selected finish/option tint |
| `--color-light-on-surface-variant` | `#57423D` | Secondary labels, helper copy, inactive nav icons |
| `--color-light-outline` | `#8B716C` | Strong outline |
| `--color-light-outline-variant` | `#DEC0B9` | Hairline borders across cards, inputs, headers, dividers |
| `--color-light-inverse-surface` | `#31302D` | Inverse toast/tooltip surface |
| `--color-light-inverse-on-surface` | `#F3F0EB` | Text on inverse surface |
| `--color-light-inverse-primary` | `#FFB4A4` | Accent on inverse surface |

### Dark Palette Tokens (Defined in `src/index.css`, Not Currently Active)

`src/index.css` declares `@custom-variant dark (&:where(.dark, .dark *));` and a complete dark token set (`--color-dark-primary: #FFB4A4`, `--color-dark-background: #131411`, `--color-dark-surface: #131411`, `--color-dark-surface-container-lowest: #0E0E0C`, `--color-dark-surface-container-low: #1C1C19`, `--color-dark-surface-container: #20201D`, `--color-dark-surface-container-high: #2A2A27`, `--color-dark-surface-container-highest: #353532`, `--color-dark-on-surface: #E5E2DD`, `--color-dark-on-surface-variant: #DEC0B9`, `--color-dark-outline: #A68B85`, `--color-dark-outline-variant: #57423D`, `--color-dark-secondary: #B5CCBF`, `--color-dark-secondary-container: #394D43`, `--color-dark-error: #FFB4AB`, `--color-dark-error-container: #93000A`, etc.).
*Note:* Currently only `bg-dark-surface/60` is used as a mobile drawer backdrop in `AppSidebar.jsx`. Full dark-mode toggling is not yet wired.

---

## 3. Typography (Verbatim from `index.html` & `src/index.css`)

### Font Families & Loaded Weights (`index.html`)

| Token | Font Stack | Google Fonts Weights Loaded | Intended Role |
| :--- | :--- | :--- | :--- |
| `--font-display` | `"Playfair Display", Georgia, serif` | `600` | Hero titles, section display headings |
| `--font-headline` | `"Playfair Display", Georgia, serif` | `600` | Brand wordmark, page/panel/modal headlines |
| `--font-title` | `"Raleway", system-ui, sans-serif` | `400`, `600` | Card titles, sub-headings, toolbar project title |
| `--font-body` | `"Raleway", system-ui, sans-serif` | `400`, `600` | Body prose, helper notes, table copy (`body` default) |
| `--font-label` | `"Raleway", system-ui, sans-serif` | `400`, `600` | Buttons, nav links, chips, breadcrumbs, form labels |
| `--font-mono` | `"Red Hat Mono", ui-monospace, monospace` | `500` | Hex codes, RGB values, zoom %, dimensions, slider readouts |

### Type Scale (`src/index.css`)

| Token | Size | Line Height | Letter Spacing | Weight |
| :--- | ---: | ---: | ---: | ---: |
| `--text-display-lg` | `48px` | `56px` | `-0.5px` | `600` |
| `--text-display-lg-mobile` | `32px` | `40px` | `-0.25px` | `600` |
| `--text-headline-lg` | `36px` | `44px` | `-0.25px` | `600` |
| `--text-headline-lg-mobile` | `28px` | `36px` | `0px` | `600` |
| `--text-headline-md` | `24px` | `32px` | `0px` | `600` |
| `--text-headline-sm` | `20px` | `28px` | `0px` | `600` |
| `--text-title-lg` | `18px` | `26px` | `0px` | `600` |
| `--text-title-md` | `15px` | `22px` | `0.1px` | `600` |
| `--text-body-lg` | `16px` | `24px` | `0px` | `400` |
| `--text-body-md` | `14px` | `20px` | `0.1px` | `400` |
| `--text-body-sm` | `12px` | `18px` | `0.15px` | `400` |
| `--text-label-lg` | `14px` | `20px` | `0.1px` | `600` |
| `--text-label-md` | `12px` | `16px` | `0.2px` | `600` |
| `--text-label-sm` | `12px` | `14px` | `0.3px` | `600` |
| `--text-mono-sm` | `12px` | `16px` | `0px` | `500` |

**Body Readability & Typographic Rules:**
- Pair numeric readouts (`px`, `%`, counts, zoom) with `font-mono tabular-nums` to avoid jitter while dragging sliders.
- Minimum readable body text size is `12px` (`text-body-sm`). Avoid introducing `10px`–`11px` text for primary descriptions or instructions (reserve compact labels for non-critical metadata like hex codes or short tool captions, and plan to bring low-legibility labels toward `12px`).
- Never load font weights beyond what `index.html` requests (`Playfair Display: 600`, `Raleway: 400/600`, `Red Hat Mono: 500`) without updating `index.html`.

---

## 4. Spacing, Radii & Motion Tokens (Verbatim from `src/index.css`)

### Spacing Scale

| Token | Value | Role |
| :--- | ---: | :--- |
| `--spacing-gutter-xs` | `4px` | Tight icon/label gaps, compact toolbar padding |
| `--spacing-gutter-sm` | `8px` | Adjacent button spacing (meets touch spacing guidance), form label-to-input gap |
| `--spacing-gutter-md` | `16px` | Standard card/panel padding, nav item gaps |
| `--spacing-gutter-lg` | `24px` | Panel/section internal padding, desktop header horizontal padding |
| `--spacing-gutter-xl` | `32px` | Major layout separations |
| `--spacing-section` | `48px` | Vertical rhythm between landing/dashboard sections |
| `--spacing-page-margin` | `24px` | Standard page margin |

### Border Radii

| Token | Value | Existing Usage |
| :--- | ---: | :--- |
| `--radius-sm` | `4px` | Swatch chips, filter tags, small badges, menu items |
| `--radius-DEFAULT` | `8px` | Form inputs, action buttons in studio/admin/gallery views |
| `--radius-md` | `12px` | Preview cards, alert boxes, option cards |
| `--radius-lg` | `16px` | Main workspace cards, modals, image viewports |
| `--radius-xl` | `24px` | Large editorial hero/showcase containers |
| `--radius-full` | `9999px` | Sidebar nav items, top-bar icon buttons, search input, pill CTAs in `WallSelection` & shared shell |

### Transitions & Custom Utility Classes

| Token / Rule | Definition | Role |
| :--- | :--- | :--- |
| `--transition-duration-state-change` | `100ms` | Button/tool active toggles, canvas zoom transform |
| `--transition-duration-surface-enter` | `220ms` | Drawers, panels, modals entering |
| `--transition-duration-surface-exit` | `150ms` | Drawers, panels, modals exiting |
| `--ease-state-change` | `ease-out` | Micro-interaction easing |
| `--ease-surface-enter` | `cubic-bezier(0.2, 0, 0, 1)` | Decelerated surface entrance |
| `--ease-surface-exit` | `cubic-bezier(0.3, 0, 1, 1)` | Accelerated surface exit |
| `html` | `scroll-behavior: smooth;` | Anchor link scrolling |
| `.wall-mask-region` | `clip-path: polygon(30.5% 5.5%, 73% 5.5%, 73% 55%, 30.5% 55%);` | Default masked wall overlay region used in `PaintPreview`, `MyDesigns` |
| `.studio-canvas-cursor-brush` | `cursor: crosshair;` | Brush/eraser canvas cursor in `VisualizerStudio` |
| `.studio-canvas-cursor-poly` | `cursor: cell;` | Polygon vertex placement cursor in `VisualizerStudio` |

---

## 5. Visual Hierarchy & Layout Architecture

The app has **three distinct shell patterns** across its 10 hash-routed screens (`src/context/AppContext.jsx`):

1. **Public / Editorial Shell** (`LandingPage`, `LoginPage`, `SignUpPage`)
   - Spacious warm-ivory flow with `Playfair Display` headlines, editorial photography, single-axis sticky nav, and split-panel auth screens.
2. **App Shell (Sidebar + Sticky Top Bar)** (`UserDashboard`, `UploadRoom`, `MyDesigns`, `AdminDashboard`)
   - Left fixed sidebar (`lg:w-64`, `bg-light-surface-container-lowest`, `border-r border-light-outline-variant`) converting to a slide-in drawer on `< lg` viewports.
   - Sticky top bar (`AppTopBar`) with mobile menu trigger, breadcrumb trail, optional search field, notifications icon button, and profile dropdown menu.
   - Content constrained cleanly inside max-width containers (`max-w-7xl` on `MyDesigns` and `AdminDashboard`).
3. **3-Column Studio Workspace** (`WallSelection`, `PaintPreview`, `VisualizerStudio`)
   - Dedicated full-height editor chrome with compact sticky top bar, left tool rail or paint library, central visual canvas, and right inspector/properties panel. See `design-system/pages/studio.md` for full specifications.

---

## 6. Shared Component Patterns (Actual Exports)

| Component | Path | Export | Props | Visual Pattern |
| :--- | :--- | :--- | :--- | :--- |
| `AppSidebar` | `src/components/AppSidebar.jsx` | Named (`export function AppSidebar`) | `activeKey`, `mobileOpen`, `onCloseMobile`, `onFavouritesClick`, `onHelpClick`, `onSettingsClick` | `lg:w-64` desktop rail + mobile drawer with `bg-dark-surface/60` scrim; active link uses `rounded-full bg-light-surface-variant text-light-on-surface-variant` with `text-light-primary` icon; `aria-current="page"` on active route. |
| `AppTopBar` | `src/components/AppTopBar.jsx` | Named (`export function AppTopBar`) | `breadcrumbs`, `onOpenMobileMenu`, `searchValue`, `onSearchChange`, `searchPlaceholder` | Sticky white bar (`border-b border-light-outline-variant`), mobile hamburger (`w-10 h-10 rounded-full`), breadcrumb `<nav aria-label="Breadcrumb">`, rounded-full search input, notification bell with terracotta dot, profile dropdown with outside-click close. |
| `ToastBanner` | `src/components/ToastBanner.jsx` | Named (`export function ToastBanner`) | `message`, `onDismiss` | `role="status"` rounded-lg banner (`bg-light-secondary-container text-light-on-secondary-container`), `CheckCircle2` icon + dismiss `X` button (`aria-label="Dismiss message"`). |

### Button & Control Patterns

- **Primary CTA:** `bg-light-primary text-light-on-primary`, hover `bg-light-primary-container` or `hover:opacity-90`, `shadow-sm`, `font-semibold`.
- **Secondary / Outline:** `bg-light-surface-container-low` (or `lowest`) + `border border-light-outline-variant`, hover `bg-light-surface-container`.
- **Tonal Action:** `bg-light-secondary-container text-light-on-secondary-container` (e.g., `Apply Selection` in `WallSelection`).
- **Destructive:** `text-light-error` with `hover:bg-light-error-container hover:text-light-on-error-container`, or solid `bg-light-error text-white` in delete confirmation modals.
- **Icon-Only Buttons:** Explicit `aria-label`, uniform square/circle sizing (`w-8 h-8` to `w-11 h-11`), paired `lucide-react` icon (`aria-hidden="true"`).

---

## 7. Media & Asset Standards

All bundled room imagery lives locally under `/src/assets/images/` (copied to `dist/src/assets/images/` on build by `copy-unbundled-src-assets` in `vite.config.js`) and is referenced through `IMAGES` in `src/data/mockData.js`:

- `IMAGES.heroRoom` / `IMAGES.livingWarm` → `/src/assets/images/hero_living_room_1798468577436.jpg`
- `IMAGES.sageLiving` → `/src/assets/images/sage_living_room_1798468577415.jpg`
- `IMAGES.terracottaAccent` → `/src/assets/images/terracotta_lounge_1798468577736.jpg`
- `IMAGES.bedroomCalm` → `/src/assets/images/calm_linen_bedroom_1798468578424.jpg`
- `IMAGES.slateStudy` → `/src/assets/images/slate_study_room_1798468578052.jpg`
- `IMAGES.diningNordic` → `/src/assets/images/nordic_dining_room_1798468581175.jpg`
- `IMAGES.avatarDesigner` → Inline SVG data URI (`EV` monogram in `#98331D` & `#FCF9F4`).

Never re-introduce session-gated external hotlinks (`lh3.googleusercontent.com/aida/...`). `AppContext.jsx` also sanitizes any cached `smartwall_designs` entry in `localStorage` containing `googleusercontent.com` back to local assets.

---

## 8. Adapted UI UX Pro Max Principles (Priority-Ordered)

| Priority | Category | Rule for Smart Wall Paint Visualizer |
| :---: | :--- | :--- |
| **1 (Critical)** | Accessibility | Visible `focus-visible` ring on every button, link, swatch, slider, checkbox, and modal control. `>= 4.5:1` contrast for normal text on light surfaces. Never use bare `outline-none` without a replacement ring. |
| **2 (Critical)** | Touch & Interaction | Use comfortable tap targets (aim for `44×44px` on mobile primary actions; `>= 8px` / `gap-2` between adjacent targets). Support tap/click for all primary interactions (never hover-only). Prevent 0ms abrupt state disappearance where subtle feedback helps. |
| **3 (High)** | Performance | Reserve explicit media dimensions (`aspect-video`, fixed card heights) to prevent CLS `< 0.1`. Avoid animating layout properties (`width`/`height`); prefer `transform` and `opacity`. |
| **4 (High)** | Style Consistency | Stay within the warm-editorial token system. Use `lucide-react` SVGs exclusively (no emojis). Pair color states with icons/text. |
| **5 (High)** | Layout & Responsive | Mobile-first grids, no horizontal page overflow, test `375px`, `768px`, `1024px`, and `1440px`. |
| **6 (Medium)** | Typography & Color | Keep body readability `>= 12px`, `line-height` ~`1.5`, semantic tokens instead of raw hex, `tabular-nums` for changing numeric readouts. |
| **7 (Medium)** | Motion | Respect `@media (prefers-reduced-motion: reduce)`. Match timing to the `--transition-duration-*` tokens. |
| **8 (Medium)** | Forms & Feedback | Visible labels on all inputs, inline field errors connected via `aria-describedby`, `role="alert"` for errors and `role="status"`/`aria-live="polite"` for confirmations. |
| **9 (High)** | Navigation | Predictable back controls, `aria-current="page"` on active sidebar links, hash-routed deep links (`#/<route>`). |
| **10 (Low)** | Charts & Data | Legends + accessible contrast + text values alongside SVG charts (`AdminDashboard`). |

---

## 9. Known Consistency Notes (Baseline Observations — Not Yet Changed)

Documented strictly from current code inspection for future optional cleanup:

1. **Button Radius Drift:** `WallSelection`, `AppSidebar`, and `AppTopBar` use `rounded-full` pills, whereas `PaintPreview`, `VisualizerStudio`, `MyDesigns`, and `AdminDashboard` mix `rounded-DEFAULT`, `rounded-md`, and `rounded-sm` buttons.
2. **Spacing & Text Token Drift:** `WallSelection` and shared components use semantic tokens (`bg-light-surface`, `px-gutter-md`, `font-label text-label-md`), while `PaintPreview`, `VisualizerStudio`, `MyDesigns`, and `AdminDashboard` primarily use standard Tailwind utilities (`p-4`, `text-xs`, `text-[11px]`).
3. **Raw Hex in Range Sliders:** `PaintPreview` and `VisualizerStudio` use `accent-[#98331D]` instead of `accent-light-primary` (already used in `WallSelection`).
4. **Reduced Motion:** `src/index.css` does not yet include a global `@media (prefers-reduced-motion: reduce)` rule, and `html { scroll-behavior: smooth; }` applies unconditionally.
5. **Focus Rings & `cursor-pointer`:** Some `AppSidebar` / `AppTopBar` / `WallSelection` buttons omit explicit `focus-visible:ring-2 focus-visible:ring-light-primary` or `cursor-pointer` utilities.
6. **Sub-12px Labels:** Several compact badges, tool captions, and swatch hex labels in `PaintPreview`, `VisualizerStudio`, `MyDesigns`, and `AdminDashboard` use `text-[10px]` or `text-[11px]`.
7. **Component Exports:** First 6 pages (`LandingPage`, `LoginPage`, `SignUpPage`, `UserDashboard`, `UploadRoom`, `WallSelection`) use named exports; newer 4 pages (`PaintPreview`, `VisualizerStudio`, `MyDesigns`, `AdminDashboard`) use default exports.

---

## 10. Master Pre-Delivery Checklist

### Accessibility
- [ ] Every interactive element (button, link, input, slider, swatch, modal close) has a visible `focus-visible` indicator.
- [ ] Normal body text meets `>= 4.5:1` contrast against its surface (`light-on-surface` `#1C1C19` and `light-on-surface-variant` `#57423D` on `#FCF9F4`/`#FFFFFF`).
- [ ] No control communicates meaning by color alone (active swatches, filters, statuses, and errors also display checkmarks, icons, or text).
- [ ] Icon-only buttons include clear `aria-label` values; decorative icons use `aria-hidden="true"`.
- [ ] Form errors are displayed inline near fields with `aria-describedby`, and status/error banners announce via `role="status"` or `role="alert"`.
- [ ] Modals close on `Escape`, trap focus appropriately, and return focus to the triggering control.

### Responsiveness & Touch
- [ ] Zero horizontal page overflow at `375px`, `768px`, `1024px`, and `1440px`.
- [ ] Primary mobile touch targets are comfortably sized (`~44×44px`) with `>= 8px` (`gap-2`) separation.
- [ ] Primary actions do not rely on hover alone.
- [ ] Sidebar collapses cleanly into the mobile drawer below `lg` (`1024px`).

### Visual Consistency
- [ ] Warm-editorial light palette preserved (`#FCF9F4`, `#FFFFFF`, `#98331D`, `#B84A32`, `#4E6358`, `#DEC0B9`).
- [ ] Typography adheres strictly to `Playfair Display`, `Raleway`, and `Red Hat Mono` weights loaded in `index.html`.
- [ ] All icons come from `lucide-react` (no emoji icons).
- [ ] All interactive buttons/swatches/sliders display `cursor-pointer`.
- [ ] All local images load from `/src/assets/images/` or inline SVG data URIs (no expired external hotlinks).

### Performance & Code Hygiene
- [ ] Media containers reserve aspect ratio or fixed height (`CLS < 0.1`).
- [ ] Transitions respect `prefers-reduced-motion: reduce` and animate `transform`/`opacity` rather than `width`/`height`.
- [ ] Pure JavaScript/JSX codebase verified via `npm run lint` (`scripts/lint.mjs`) and `npm run build` with zero `.ts`/`.tsx` files in `src/`.
- [ ] No unnecessary dependencies added to `package.json`.
