# Design System — Skill Track

## Visual World

**Precision Computational Notebook** — a calm, high-contrast Light and Dark studio workspace built for daily AI engineering study and mentor review.

## Color Tokens

### Light Mode (`:root`)
- **Canvas:** `#F5F7FA` (`--bg-canvas`)
- **Surface:** `#FFFFFF` (`--bg-surface`)
- **Subtle / Recessed:** `#EEF1F6` (`--bg-subtle`), `#F0F3F8` (`--bg-rail`)
- **Muted:** `#E2E8F0` (`--bg-muted`)
- **Text Primary:** `#0F172A` (`--text-primary`)
- **Text Secondary:** `#475569` (`--text-secondary`)
- **Text Muted:** `#64748B` (`--text-muted`)
- **Borders:** `#E2E8F0` (`--border-subtle`), `#CBD5E1` (`--border-strong`)
- **Primary Accent (Cobalt):** `#1D4ED8` (`--accent-primary`), hover `#1E40AF`, soft `#EFF6FF`
- **Semantic States:**
  - Success (Emerald): `#059669` / soft `#ECFDF5` / border `#A7F3D0`
  - Warning (Amber): `#D97706` / soft `#FFFBEB` / border `#FDE68A`
  - Danger (Crimson): `#DC2626` / soft `#FEF2F2` / border `#FECACA`

### Dark Mode (`.dark`)
- **Canvas:** `#0B0F17` (`--bg-canvas`)
- **Surface:** `#111827` (`--bg-surface`)
- **Subtle / Recessed:** `#182234` (`--bg-subtle`), `#0E1420` (`--bg-rail`)
- **Muted:** `#1E293B` (`--bg-muted`)
- **Text Primary:** `#F8FAFC` (`--text-primary`)
- **Text Secondary:** `#94A3B8` (`--text-secondary`)
- **Text Muted:** `#64748B` (`--text-muted`)
- **Borders:** `#1E293B` (`--border-subtle`), `#334155` (`--border-strong`)
- **Primary Accent (Cobalt):** `#3B82F6` (`--accent-primary`), hover `#60A5FA`, soft `rgba(59, 130, 246, 0.14)`
- **Semantic States:**
  - Success (Emerald): `#10B981` / soft `rgba(16, 185, 129, 0.14)`
  - Warning (Amber): `#F59E0B` / soft `rgba(245, 158, 11, 0.14)`
  - Danger (Crimson): `#EF4444` / soft `rgba(239, 68, 68, 0.14)`

## Typography

- **UI & Headings:** `Manrope` (`--font-sans`), loaded via `next/font/google`.
- **Tabular Data, Dates & Code:** `JetBrains Mono` (`--font-mono`), paired with `.tabular-nums`.

## Layout & Signature Move

- **Shell:** Fixed collapsible left icon-rail (`72px` collapsed, `236px` expanded on hover/focus), sticky translucent top header with sync status and Light/Dark theme toggle, and snap-scrolling mobile bottom navigation.
- **Signature Move:** The **84-Day Cadence Matrix** (`components/dashboard/cadence-matrix.tsx`) — a 12-week × 7-day interactive grid showing completed days in emerald, the active day in cobalt, and remaining days in hairline cells.
