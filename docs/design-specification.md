# Design Specification - AI Microtech Link

## 1. Direction & Rationale

**Style Identity**: **Dark Mode Premium SaaS**
This design embodies the "Strategy-Aware" nature of AI Microtech Link through a sophisticated, dark-themed aesthetic that signals high technology, reliability, and enterprise-grade power. It adapts the **Modern Minimalism (Premium)** framework into a dark mode context to match the investor pitch deck, fostering immediate trust with B2B audiences (SMEs, Agencies).

**Visual Essence**:
Deep slate backgrounds create an immersive workspace feel, while vibrant violet and blue accents guide the eye to strategic actions. The interface uses generous spacing and subtle glassmorphism to elevate content, ensuring the "AI" feels magic but controlled.

**Reference Examples**: Linear (Process), Raycast (Speed), Vercel (Developer Experience).

---

## 2. Design Tokens

### 2.1 Color System (Dark Mode First)
**Rationale**: High contrast for readability, reduced eye strain, premium "dev-tool" aesthetic.

| Token | Value | Role |
|-------|-------|------|
| **Background** | | |
| `bg-page` | `#0B1120` | Deep Slate (Main background) |
| `bg-surface` | `#1E293B` | Slate-800 (Cards, Modals, elevated surfaces) |
| `bg-surface-hover`| `#334155` | Slate-700 (Interactive states) |
| **Primary** | | |
| `primary-main` | `#6366F1` | Indigo-500 (Brand, CTAs) |
| `primary-hover` | `#4F46E5` | Indigo-600 (CTA Hover) |
| `primary-glow` | `rgba(99, 102, 241, 0.5)` | Subtle glow effects |
| **Text** | | |
| `text-primary` | `#F8FAFC` | Slate-50 (Headings, Body) |
| `text-secondary` | `#94A3B8` | Slate-400 (Subtitles, captions) |
| `text-accent` | `#818CF8` | Indigo-400 (Links, highlights) |
| **Semantic** | | |
| `success` | `#10B981` | Emerald-500 (SEO Scores, Success) |
| `border-subtle` | `#1E293B` | Card borders |
| `border-focus` | `#6366F1` | Input focus rings |

**WCAG Compliance**: White text (`#F8FAFC`) on Slate-900 background (`#0B1120`) achieves **16:1** contrast (AAA). Indigo-500 (`#6366F1`) on dark background is **4.5:1** (AA).

### 2.2 Typography (Inter)
**Family**: `Inter`, system-ui, sans-serif. Clean, legible, tech-standard.

| Role | Size | Line Height | Weight | Tracking |
|------|------|-------------|--------|----------|
| **Display (Hero)** | 72px | 1.1 | Bold (700) | -0.02em |
| **H1 (Section)** | 48px | 1.2 | Bold (700) | -0.01em |
| **H2 (Card Title)**| 24px | 1.3 | Semibold (600)| -0.01em |
| **Body Large** | 20px | 1.6 | Regular (400) | 0 |
| **Body Base** | 16px | 1.6 | Regular (400) | 0 |
| **Small/Label** | 14px | 1.5 | Medium (500) | 0.01em |

### 2.3 Spacing & Radius
**Grid**: 4pt baseline.
- **Space-xs**: 4px, **Space-sm**: 8px, **Space-md**: 16px
- **Space-lg**: 32px (Card padding), **Space-xl**: 64px (Section gap), **Space-2xl**: 128px (Hero gap)
- **Radius**: `12px` (Buttons, Inputs), `16px` (Cards), `24px` (Large containers).

---

## 3. Component Specifications

### 3.1 Primary Button (CTA)
- **Structure**: Height 56px, Padding 0 32px.
- **Style**: Solid `primary-main` background, `text-primary` (White).
- **Radius**: 12px.
- **Interaction**: Hover → `primary-hover`, Scale 1.02.
- **Shadow**: `0 0 20px primary-glow` (Soft neon glow).
- **Text**: Semibold 16px.

### 3.2 Feature Card
- **Structure**: Padding 32px.
- **Background**: `bg-surface` (#1E293B) with subtle 1px border `border-subtle` (#1E293B).
- **Hover**: Background `bg-surface-hover`, Lift -4px, Border `#334155`.
- **Content**: Icon (32px, `primary-main`) + Title (H2) + Body (Secondary).
- **Note**: Cards must feel like they "float" in the dark space.

### 3.3 Pricing Tier Card
- **Structure**: Vertical stack, Padding 40px.
- **Differentiation**: "Pro" card has `border: 1px solid primary-main` and `bg-surface`. Free/Starter cards use transparent backgrounds with borders only.
- **Elements**: Price (Display 48px), List (Check icons in `success` color), CTA (Full width).

### 3.4 Navigation Bar
- **Structure**: Fixed top, Height 80px.
- **Style**: `rgba(11, 17, 32, 0.8)` backdrop blur (12px).
- **Layout**: Logo (Left), Links (Center), "Get Started" CTA (Right).
- **Border**: Bottom 1px solid `rgba(255,255,255,0.05)`.

### 3.5 Input Field (Signup)
- **Height**: 56px.
- **Background**: `#0F172A` (Darker than surface).
- **Border**: 1px solid `#334155`.
- **Text**: White. Placeholder `text-secondary`.
- **Focus**: Border `primary-main`, Ring `4px primary-glow`.

### 3.6 FAQ Accordion
- **Structure**: Item height auto, Padding 24px vertical.
- **Border**: Bottom border `1px solid #1E293B` only.
- **Interaction**: Click → Expand (ease-out 300ms). Icon rotates 180°.

---

## 4. Layout & Responsive Patterns

### 4.1 Landing Page Layout (SPA)
**Reference `content-structure-plan.md`**

**Hero Pattern (Section 1)**:
- **Layout**: Center aligned.
- **Hierarchy**: H1 (Display) → Subtext (Body Large, max-width 600px) → CTA Row → Visual.
- **Visual**: Dashboard screenshot fades into bottom with gradient mask to blend with `bg-page`.
- **Spacing**: Top padding 128px (breathing room for nav).

**Zig-Zag Feature Pattern (Section 4)**:
- **Layout**: 50/50 split. Image Left/Text Right, then alternate.
- **Desktop**: 2-col grid, gap 64px.
- **Mobile**: Stack vertically (Image top, Text bottom).
- **Visual**: Images have `box-shadow: 0 20px 40px rgba(0,0,0,0.3)`.

**Pricing Grid Pattern (Section 7)**:
- **Layout**: 3-column grid.
- **Container**: Max-width 1200px.
- **Mobile**: Single column stack with 24px gap.

### 4.2 Responsive Strategy
- **Breakpoints**: Mobile (<768px), Tablet (<1024px), Desktop (≥1024px).
- **Typography**: H1 scales down from 72px (Desktop) to 48px (Mobile). Body fixed at 16px.
- **Navigation**: Collapses to "Menu" icon (Hamburger) on Mobile.
- **Margins**: Desktop 64px outer gutter, Mobile 24px.

---

## 5. Interaction & Animation

**Standard Timing**: 250ms `ease-out`.

**Key Interactions**:
1.  **Scroll Reveal**: Sections fade in + translate Y (20px) as user scrolls. Stagger children by 100ms.
2.  **Hover States**: Buttons/Cards lift (-2px to -4px) and brighten.
3.  **Hero Entrance**:
    - Logo/Nav: Fade Down (0.5s)
    - H1: Fade Up (0.5s, delay 0.1s)
    - Sub/CTA: Fade Up (0.5s, delay 0.2s)
    - Hero Image: Scale 0.95 → 1.0 + Fade In (0.8s, delay 0.3s)

**Reduced Motion**: If `prefers-reduced-motion: reduce`, disable scroll reveals and scaling effects. Use simple opacity fades only.
