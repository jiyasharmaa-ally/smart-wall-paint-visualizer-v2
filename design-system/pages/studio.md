# Studio Workspace Design Spec — Page Overrides

> **Applies to:**
> - `src/pages/WallSelection.jsx` (`#/wall-selection`)
> - `src/pages/PaintPreview.jsx` (`#/paint-preview`)
> - `src/pages/VisualizerStudio.jsx` (`#/studio`)
>
> **Inherits from:** `design-system/MASTER.md`
>
> **Status:** Documentation baseline & accessibility/interaction requirements specification. No JSX or CSS has been modified yet.

---

## 1. Current Architecture Comparison (Inspected from Source)

| Aspect | `WallSelection.jsx` | `PaintPreview.jsx` | `VisualizerStudio.jsx` |
| :--- | :--- | :--- | :--- |
| **Desktop Grid** | `lg:grid-cols-[68px_1fr_320px]` | `lg:grid-cols-[290px_minmax(0,1fr)_320px]` | `lg:grid-cols-[72px_minmax(0,1fr)_320px]` |
| **Left Panel** | Editing tool rail (Brush, Polygon, Eraser, Undo/Redo/Clear, Zoom In/Out/Fit) | Searchable Paint Library (`PAINT_SWATCHES`, `PAINT_CATEGORIES` filter chips) | Editing tool rail (Brush, Poly, Erase, Auto, Clear) |
| **Center Canvas** | Room `<img>` + overlay `<canvas>` mask (`#B84A32`), dashed bounds, zoom (`0.75–2×`) | Room `<img>` + `.wall-mask-region` CSS multiply layers (solid/dual/pattern/sheen), split compare (`5–95%`), zoom (`0.8–1.8×`), fullscreen | Composite HTML5 `<canvas>` (`960×600`) with offscreen mask, `solid`/`limewash`/`fluted` textures, sheen gradient, split compare (`5–95%`) |
| **Right Panel** | Selection Properties (collapsible on `< lg` via `Properties` button): Brush Size, Opacity, Edge Softness, Overlay checkbox, Clear/Apply/Continue | Colour Controls: Selected vs Applied, Apply button, Opacity, Brightness, Intensity, Finish cards, Solid/Dual/Pattern options | Tabbed Inspector (`Colours`, `Patterns`, `Rooms`): Custom color picker, `STUDIO_SWATCHES` 4×2 grid, Opacity, discrete Finish Sheen slider, Paint estimate footer (`2.4 Litres · 1 Coat`) |
| **Input Events** | Mouse only (`onMouseDown` + window `mousemove`/`mouseup`) — **no touch handlers yet** | Split handle uses mouse + touch (`window` listeners); scrub `<input type="range">` | Canvas & split handle use mouse + touch (`touch-none` on `<canvas>`) |
| **Header Style** | `rounded-full` pills + semantic `gutter-*` tokens + bottom info footer | `rounded-DEFAULT` buttons + standard Tailwind spacing + bottom action bar | `rounded-DEFAULT` buttons + studio nav pill switcher (`Studio` / `Saved Designs` / `Palettes` / `Admin`) |
| **Feedback Banner** | Inline `bannerMsg` pill in progress strip + `!hasSelection` warning box | Fixed bottom-right `ToastBanner` + Download Confirmation modal | Fixed bottom-right `ToastBanner` |

---

## 2. Keyboard Accessibility Requirements

All three studio pages must be operable without a mouse:

1. **Tool Rail & Action Buttons:**
   - Every icon-only button (`Undo`, `Redo`, `Zoom In`, `Zoom Out`, `Fit to Screen`, `Brush`, `Polygon`, `Eraser`, `Clear`, `Fullscreen`) must remain a native `<button type="button">` with an explicit `aria-label`.
   - Toggleable tool buttons (`Brush`, `Polygon`, `Eraser`) must expose `aria-pressed={active}` (`WallSelection` already does this; `VisualizerStudio` should add it).
   - Visible `focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2` on every control — never suppress outline without a visible ring.
2. **Inspector Tabs (`VisualizerStudio`):**
   - Tab bar (`Colours`, `Patterns`, `Rooms`) should use `role="tablist"`, `role="tab"`, `aria-selected={active}`, and `role="tabpanel"` on the content region, with Left/Right arrow navigation.
3. **Before/After Split Dividers (`PaintPreview`, `VisualizerStudio`):**
   - Both already declare `role="slider"`, `tabIndex={0}`, `aria-valuemin={5}`, `aria-valuemax={95}`, and `aria-valuenow`.
   - **Required addition:** Handle `onKeyDown` on the slider element:
     - `ArrowLeft` / `ArrowDown` → move `-2%` (`Shift` for `-10%`)
     - `ArrowRight` / `ArrowUp` → move `+2%` (`Shift` for `+10%`)
     - `Home` → `5%`, `End` → `95%`
     - Always call `e.preventDefault()` for handled arrow/Home/End keys so the page does not scroll.
4. **Download Modal (`PaintPreview`):**
   - Add `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to the modal heading.
   - Support closing via `Escape` key and return focus to the `Download Preview` trigger button on close.
5. **Recommended Optional Keyboard Shortcuts (when focus is not inside an `<input>`, `<textarea>`, or `<select>`):**
   - `Ctrl/Cmd + Z` → Undo; `Ctrl/Cmd + Shift + Z` or `Ctrl/Cmd + Y` → Redo.
   - `B` → Brush, `P` → Polygon, `E` → Eraser.
   - `Enter` → Complete/Fill Polygon when `polyPoints.length >= 3`; `Escape` → Cancel in-progress polygon vertices.
   - `+` / `-` / `0` → Zoom In / Zoom Out / Reset Zoom.

---

## 3. Slider Specifications & Accessibility

Applies to every `<input type="range">` across all three screens:

| Screen | Slider | Min / Max / Step | Current Readout Format | Requirements |
| :--- | :--- | :--- | :--- | :--- |
| `WallSelection` | Brush Size | `8–64` / `1` | `{brushSize}px` | Wrapped in `<label>` with `tabular-nums` readout; use `accent-light-primary`. |
| `WallSelection` | Selection Opacity | `15–85` / `1` | `{opacity}%` | Wrapped in `<label>` with `tabular-nums` readout; announce meaningful label. |
| `WallSelection` | Edge Softness | `0–10` / `1` | `{softness}px` | Currently visual-only state; when wired or retained, indicate effect clearly. |
| `PaintPreview` | Split Scrub Range | `5–95` / `1` | `Painted ({100 - split}%)` | Add `aria-label="Before and after split position"` and replace raw `accent-[#98331D]` with `accent-light-primary`. |
| `PaintPreview` | Paint Opacity | `0–100` / `1` | `{opacity}%` | Associate explicit `<label htmlFor>` + `aria-valuetext={`${opacity} percent`}`. |
| `PaintPreview` | Wall Brightness | `-30–+30` / `1` | `{brightness > 0 ? '+' : ''}{brightness}%` | Associate explicit `<label htmlFor>` + double-check `0%` neutral midpoint clarity. |
| `PaintPreview` | Colour Intensity | `20–120` / `1` | `{intensity}%` | Associate explicit `<label htmlFor>`. |
| `PaintPreview` | Pattern Scale | `15–100` / `1` | `{patternScale}%` | Associate explicit `<label htmlFor>`. |
| `VisualizerStudio` | Brush Size | `8–80` / `1` | `{brushSize}px` | Associate explicit `<label htmlFor>`, keep thumb comfortable to drag on touch screens. |
| `VisualizerStudio` | Paint Opacity | `10–100` / `1` | `{opacity}%` | Associate explicit `<label htmlFor>` + `accent-light-primary`. |
| `VisualizerStudio` | Finish Sheen | `0–3` / `1` | `Matte / Eggshell / Satin / Gloss` | Include `aria-valuetext={SHEEN_LEVELS[sheenIndex]}` so screen readers read the sheen name instead of `0–3`. |

**General Slider Rules:**
- Every slider must use a semantic `<label htmlFor>` (or wrapping `<label>`) so clicking the label focuses the slider.
- Pair dynamic readouts with `font-mono tabular-nums` so adjacent layout never shifts while dragging.
- Replace raw `accent-[#98331D]` with `accent-light-primary`.
- Provide visible `focus-visible:ring-2 focus-visible:ring-light-primary` around range thumbs/tracks.

---

## 4. Swatches, Category Chips & Finish Selectors

1. **Color-Only State Prevention:**
   - Every selected/applied swatch must show a **non-color indicator** in addition to border color: e.g., checkmark icon (`Check`) and/or `aria-pressed={active}` (`PaintPreview` shows `Check` only on applied; ensure pending selection also has a distinct double-ring + `aria-pressed`, and `VisualizerStudio` custom `<input type="color">` gets an explicit `aria-label="Choose custom paint colour"`).
2. **Accessible Swatch Contrast for Checkmarks:**
   - In `VisualizerStudio`, the white checkmark (`text-white drop-shadow`) on light shades such as `Warm Alabaster (#E5DDD0)` or `Blush Plaster (#D9A79C)` has weak contrast. Switch the checkmark icon color dynamically based on perceived luminance (dark `#1C1C19` on light swatches, `#FFFFFF` on dark swatches), or render a crisp white circular badge behind a dark/primary check (as `PaintPreview` does).
3. **Accessible Labels & Truncation:**
   - Include full shade name + hex in `aria-label` (e.g., `aria-label="Apply Sage Mist (#A3B09A)"`).
   - Dual-tone icon-only swatches in `PaintPreview` currently rely on `title={ds.name}`; add `aria-label` and `aria-pressed`.
   - Keep `PAINT_CATEGORIES` filter chips non-wrapping (`whitespace-nowrap`) with `aria-pressed={active}` and clean horizontal or multi-row wrap with `gap-2` (`8px`).
4. **Live Filter Count (`PaintPreview`):**
   - When searching/filtering paint shades, announce count changes via `aria-live="polite"` (e.g., `"4 shades shown"`), keeping the count badge container width stable so the heading doesn't shift.
5. **Finish & Design Mode Cards:**
   - Expose `aria-pressed={active}` (or radio-group semantics `role="radiogroup"` / `role="radio"` / `aria-checked`) on Finish cards (`Matte`, `Satin`, `Glossy`), Design Mode toggles (`Solid`, `Dual Tone`, `Pattern`), and View Mode toggles (`Original`, `Painted`, `Split Compare`).

---

## 5. Canvas & Touch Behavior

1. **Touch Support Parity:**
   - `VisualizerStudio` already wires `onMouse*` and `onTouch*` with `touch-none` on `<canvas>`.
   - **Gap in `WallSelection`:** Currently uses `onMouseDown` and window `mousemove`/`mouseup` only. When migrating to polish, unify on **Pointer Events** (`onPointerDown`, `onPointerMove`, `onPointerUp`, `setPointerCapture`) with `touch-none` on the active `<canvas>` element so mouse, touch, and stylus work consistently without duplicate event bugs.
2. **Preventing Scroll Conflicts:**
   - Keep `touch-none` strictly on the interactive `<canvas>` surface and the draggable Before/After split handle (`cursor-ew-resize`).
   - Do **not** apply `touch-none` to surrounding scroll containers, inspector panels, or page bodies so mobile users can still scroll vertically past the canvas.
3. **Zoom & Viewport Integrity:**
   - Apply zoom transforms (`scale(${zoom})`) inside `overflow-hidden` viewports with explicit `aspect-video` (`WallSelection`) or stable min/max heights (`PaintPreview`, `VisualizerStudio`) to eliminate Cumulative Layout Shift (`CLS < 0.1`).
   - Note current `WallSelection` caveat: resizing the window while `canvas.width !== w` re-runs `seedMainWall()`, discarding user edits on resize — preserve the existing mask image when resizing in future functional passes.
4. **Floating Bottom Controls (`VisualizerStudio`):**
   - On narrow viewports (`375px`), ensure the floating pill (`bottom-3 left-1/2 -translate-x-1/2`) stays clear of the primary wall area or wraps gracefully without clipping sliders or `Fill Polygon` / `Cancel` actions.
5. **Non-Mouse Canvas Accessibility:**
   - Provide a clear hint/fallback button alongside freehand painting: `Auto` / `Reset Selection` (`WallSelection`, `VisualizerStudio`) and `Restore Wall` when mask is cleared, so users unable to perform precise dragging still complete the workflow.

---

## 6. Responsive Layout Rules

| Breakpoint | `WallSelection` | `PaintPreview` | `VisualizerStudio` |
| :--- | :--- | :--- | :--- |
| **`375px` (Mobile)** | Single column: compact wrapped header, horizontal scrolling tool rail (`overflow-x-auto`), canvas, `Properties` toggle reveals panel below canvas | Single column: Paint Library (scrollable max height), canvas, Colour Controls; wrap canvas toolbar cleanly without clipping | Single column: horizontal tool bar, canvas (with wrapped floating bar), tabbed inspector below canvas |
| **`768px` (Tablet)** | Header shows `Reset Selection` / `Save Progress`; properties still toggled cleanly; ensure `>= 8px` gap between wrapped toolbar buttons | Keep 1-column stack or ensure swatches remain legible; `aspect` height `min-h-[380px]` | Keep `Before / After` + `Upload Room` visible without wrapping overflow |
| **`1024px` (`lg` Desktop)** | 3-column grid `68px \| 1fr \| 320px`; Properties always visible | 3-column grid `290px \| 1fr \| 320px`; side panels sticky (`lg:sticky lg:top-20`) | 3-column grid `72px \| 1fr \| 320px`; right inspector internally scrollable |
| **`1440px` (Wide)** | Canvas constrained to `max-w-4xl` centered in workspace | Workspace constrained to `max-w-[1600px]`; side panels maintain comfortable reading width | Workspace constrained to `max-w-[1600px]`; canvas fills center column via `object-contain` |

**Touch Target Rule:** Keep icon rail buttons at `w-11 h-11` (`44×44px`, as already done in `WallSelection`) or larger (`w-14 h-14` in `VisualizerStudio`). Increase compact `w-8 h-8` header icon buttons to comfortable padding on touch viewports with at least `8px` (`gap-2`) separation.

---

## 7. Loading, Empty & Image Error States

1. **Image Loading (`WallSelection`, `PaintPreview`, `VisualizerStudio`):**
   - Keep `bg-light-surface-container-high` / `bg-light-surface-container-highest` placeholder backgrounds inside fixed-ratio frames so images never collapse to `0px` height while loading.
   - In `VisualizerStudio`, consider showing a subtle centered loading indicator inside the canvas container while `img.onload` initializes (especially for large uploaded photos or room preset switches) with `aria-busy="true"`.
2. **Invalid / Unreadable Room Image or Upload:**
   - In `VisualizerStudio` `handleUploadFile`, currently any selected file triggers `FileReader` without size/type error feedback (unlike `UploadRoom.jsx`). Add matching type (`JPG/JPEG/PNG`) and max-size (`systemSettings.maxUploadMb`) validation with a clear inline error toast/alert.
   - If a canvas `Image` fails to load, display a friendly recovery state (`Try Sample Room` / `Retry`) rather than leaving a blank gray canvas.
3. **Empty Wall Mask (`WallSelection`, `VisualizerStudio`):**
   - `WallSelection` already renders an empty-selection warning banner with `Restore Wall`. Add `role="alert"` so screen readers announce it immediately when the mask is cleared.
   - When `polyPoints.length > 0` and `< 3`, show clear helper feedback explaining how many more points are required to fill/complete the polygon.
4. **Empty Search Results (`PaintPreview`):**
   - Already renders `"No paint colours match ..."` — pair with a `"Clear search"` button and `"Reset category"` convenience action.

---

## 8. Error & Status Feedback Rules

- **Status Confirmations (`ToastBanner`, `bannerMsg`):**
  - Use `role="status"` and `aria-live="polite"` (built into `ToastBanner`; add to `WallSelection`'s `bannerMsg` pill).
  - Auto-dismiss after ~`3000–3200ms`, always keeping a manual dismiss button (`onDismiss`) accessible by keyboard (`PaintPreview` and `VisualizerStudio` already pass `onDismiss`).
  - Avoid blocking `window.alert` / `window.confirm` / `window.open` anywhere.
- **Destructive / Reset Actions:**
  - `Clear` / `Reset Changes` should push onto the Undo history stack first (already implemented in `VisualizerStudio`, `PaintPreview`, and `WallSelection`) so users can recover immediately with `Undo` — and announce the action via status banner.
- **Export / Download (`PaintPreview`):**
  - Clearly label simulated/client-side export progress inside the Download modal (`Loading → Ready / Success`) and announce completion via `ToastBanner`.
- **Disabled States:**
  - Disabled `Undo` / `Redo` buttons must show `disabled:opacity-35 disabled:cursor-not-allowed` (align `WallSelection` `Undo`/`Redo` buttons, which currently omit `disabled` attributes when at history bounds).

---

## 9. Studio Pre-Delivery Checklist

### Accessibility
- [ ] All brush/polygon/eraser/undo/redo/zoom/fullscreen buttons are native `<button>` elements with explicit `aria-label` and visible `focus-visible` rings.
- [ ] Tool toggles use `aria-pressed`; view/design/finish toggles use `aria-pressed` or radio semantics; inspector tabs use `tablist`/`tab`/`tabpanel`.
- [ ] Both Before/After split sliders handle keyboard arrows (`ArrowLeft`/`ArrowRight`/`Home`/`End`, `Shift` step) and prevent page scrolling.
- [ ] All `<input type="range">` controls have semantic `<label>` / `aria-label`, `tabular-nums` readouts, and `aria-valuetext` for discrete options (Finish Sheen).
- [ ] Selected swatches have non-color indicators with dynamic high-contrast checkmarks (readable on light shades like Warm Alabaster and Blush Plaster).
- [ ] Download modal supports `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `Escape` close with focus restoration.
- [ ] Empty-selection warning uses `role="alert"`; status/filter count updates use `role="status"` / `aria-live="polite"`.

### Canvas & Touch
- [ ] `WallSelection` and `VisualizerStudio` canvases both support mouse, touch, and stylus smoothly (`touch-none` on `<canvas>` only).
- [ ] Split divider dragging works smoothly with both pointer and touch without shifting surrounding layouts.
- [ ] Auto/Reset/Restore Wall fallbacks remain accessible for non-pointer users.
- [ ] Resizing the browser preserves the painted mask cleanly where practical (no silent mask wipe).

### Responsive & Visual Consistency
- [ ] Studio workspaces tested at `375px`, `768px`, `1024px`, and `1440px` with zero horizontal page overflow.
- [ ] Floating bottom toolbar in `VisualizerStudio` does not clip or overlap key controls on `375px`.
- [ ] Raw `accent-[#98331D]` replaced with semantic `accent-light-primary` (during future polish pass).
- [ ] Button corner radii and spacing harmonized consistently across the 3-step studio flow (during future polish pass).
- [ ] All icons from `lucide-react` (no emoji icons); `cursor-pointer` on all interactive controls.

### Performance, Loading & Feedback
- [ ] Fixed aspect-ratio / min-height canvas containers prevent CLS `< 0.1`.
- [ ] `Undo`/`Redo` buttons visibly disable at stack boundaries (`historyIndex === 0` / stack end).
- [ ] `VisualizerStudio` upload validates file type and max size and shows clear inline error feedback on invalid files.
- [ ] Motion respects `prefers-reduced-motion: reduce`; canvas overlays animate `opacity`/`transform` rather than layout size.
- [ ] Pure JavaScript/JSX verified via `npm run lint` and `npm run build` after any future implementation pass.
