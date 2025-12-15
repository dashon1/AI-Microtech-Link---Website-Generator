# AI Microtech Link: Pitch Deck Design Specification

## 1. Direction & Rationale

**Style:** Dark Mode Professional (Material Design Inspired)
**Essence:** Authoritative, High-Tech, Trusted, Strategic.

**Rationale:**
*   **Investor Audience:** Investors expect clarity, data visibility, and a sense of "future-ready" technology. The dark theme signals "developer-grade" software power while maintaining executive polish.
*   **Product Identity:** "AI Microtech Link" is a "Strategy-Aware" tool. The design must feel calculated and precise, not whimsical or overly decorative.
*   **Visual Ergonomics:** High-contrast data visualization is critical for the financial and market growth charts ($31.5B CAGR) included in the pitch.

**Key Characteristics:**
*   **Deep Backgrounds:** #121212 (Material Dark) provides a canvas where data "pops" without eye strain.
*   **Precision Typography:** Montserrat (Headings) for confident statements; Inter (Body) for dense information readability.
*   **Restrained Accents:** Professional Blue (#8BAFD0) used *only* for key data points and calls to action—never for decoration.
*   **Structural Whitespace:** Generous negative space (min 50px margins) to prevent the "wall of text" effect common in dense pitch decks.

---

## 2. Slide Templates

**Constraint Checklist:**
*   **Viewport:** 1280×720px
*   **Max Density:** 7 lines of text per slide.
*   **Pagination Strategy:** If content exceeds 7 lines (e.g., detailed financial tables or competitive matrices), split into "Part 1: Overview" and "Part 2: Deep Dive" or sequential series.

### Template A: Title / Hero Slide
**Purpose:** Introduction ("The Ask", "The Problem") and Section Headers.
*   **Layout:** Left-aligned content (max-width 700px).
*   **Typography:** Display Title 72px (Montserrat Bold), Subtitle 32px (Inter Regular, Secondary Color).
*   **Visuals:** Subtle abstract tech pattern (opacity 5%) in the right 40% of the slide. Logo top-left (32px height).
*   **Background:** Level 0 (#121212).

### Template B: Standard Content (Problem/Solution)
**Purpose:** Narrative slides, bullet points, core concepts.
*   **Layout:** Two-column grid (40/60 split).
    *   Left: Headline (54px) + Intro paragraph (24px).
    *   Right: Bullet points (max 5) with custom icon bullets (Blue #8BAFD0).
*   **Typography:** Body 24px, Line-height 1.6.
*   **Styling:** Right column has a subtle background (Level 1 #1E1E1E) with 12px radius for focus.

### Template C: Data & Market Opportunity
**Purpose:** Market size ($31.5B), CAGR (25.8%), Financial Projections.
*   **Layout:** 
    *   Headline (48px) top-left.
    *   Chart Area: Centralized, occupying 60% of slide height.
*   **Data Vis:**
    *   **Big Numbers:** 96px Bold (White) with 24px Label (Blue).
    *   **Charts:** Bars/Lines use Accent Sequence (#8BAFD0, #5374AC, #E89856).
    *   **Grid:** Minimal horizontal lines (#2D2D2D).
*   **Note:** If presenting a full P&L table, split into "Revenue/COGS" and "OpEx/EBITDA" slides.

### Template D: Competitive Matrix (Comparison)
**Purpose:** "Ease of Use vs. Strategy" Matrix, Competitor Feature Table.
*   **Layout:**
    *   **Matrix:** 2x2 grid centered. X/Y axes lines 2px (#3D3D3D). Quadrant labels 20px (Bold).
    *   **Table:** Max 5 rows per slide. Row height 60px. Alternating row colors (#121212 / #1E1E1E).
*   **Highlighting:** "AI Microtech Link" row/quadrant highlighted with Blue border (2px solid #8BAFD0) and slightly lighter background (#2D2D2D).
*   **Pagination:** If comparing >5 competitors, use multiple slides.

### Template E: Quote / Impact Statement
**Purpose:** "Strategy-Aware AI", Customer Testimonials.
*   **Layout:** Centered content.
*   **Typography:** Quote text 48px (Italic, Light Grey). Source/Author 24px (Bold, Blue).
*   **Visual:** Large opening quote mark (120px, opacity 10%) behind text.

### Template F: Split Visual (Product Demo)
**Purpose:** Showcasing the AI interface, UI mockups, "Before/After".
*   **Layout:** 50/50 vertical split.
    *   Left: Text description (Title 48px, Body 24px).
    *   Right: Full-height image container with "device frame" styling (Border 1px #3D3D3D, Shadow Level 2).
*   **Visual:** Screenshot must have high contrast.

### Template G: Closing / Contact
**Purpose:** "The Ask", Team info, Contact details.
*   **Layout:** Centered content.
*   **Elements:** 
    *   Headline "The Ask" or "Join Us" (64px).
    *   Call to Action Button style (Solid Blue #8BAFD0, Text Black, Radius 4px).
    *   Contact block (3 lines: Name, Email placeholder, Website placeholder).
*   **Visual:** Subtle gradient glow at bottom (0% visual weight, just atmosphere).

### Template H: Roadmap / Timeline (Custom)
**Purpose:** Go-to-Market Strategy, Product Rollout.
*   **Layout:** Horizontal timeline.
*   **Visual Pattern:** 
    *   Central line (2px, #3D3D3D).
    *   Nodes (16px circle, Blue #8BAFD0).
    *   Labels (Year/Phase) above line (24px Bold).
    *   Details below line (20px Grey).
*   **Limit:** Max 4 milestones per slide.

---

## 3. Visual Guidelines

### Images & Mockups
*   **Style:** Clean, high-fidelity UI screenshots of the platform.
*   **Treatment:** All screenshots must have a 1px border (#3D3D3D) and "Large" shadow (0 8px 24px rgba(0,0,0,0.5)) to lift them off the dark background.
*   **Sourcing:** Abstract "network/node" backgrounds for title slides; "code/interface" imagery for product slides.
*   **Restrictions:** NO stock photos of people shaking hands. Use abstract shapes or product UI only.

### Icons
*   **Set:** Lucide or Heroicons (Outline style).
*   **Size:** 32px standard, 64px for feature highlights.
*   **Color:** Accent Blue (#8BAFD0).
*   **Stroke:** 2px.

### Charts & Data
*   **Colors:** Strictly adhere to the token palette.
    *   Series 1: #8BAFD0 (Blue)
    *   Series 2: #5374AC (Deep Blue)
    *   Series 3: #E89856 (Muted Orange) for "Competitor" or "Contrast" data.
*   **Labels:** All chart text must be ≥18px. Axis lines #2D2D2D.

### Animation (Motion Design)
*   **Entrance:** Content elements `fade-up` (20px distance, 400ms duration).
*   **Sequence:** Title → Subtitle → Body/Chart. Stagger delay 100ms.
*   **Chart Build:** Bars grow from bottom. Lines draw left-to-right.
*   **reduced-motion:** If user preference is set, use simple fade-in only.

### Master Elements
*   **Logo:** Top-left corner, 32px height, monochrome white or accent blue.
*   **Page Number:** Bottom-right, 16px, color #666666.
*   **Footer:** Minimal copyright/confidential text bottom-center, 14px, #333333.

---

## 4. Implementation Restrictions

**CRITICAL INSTRUCTIONS FOR BUILD AGENT:**

1.  **NO Emojis:** Do not use emojis ❌. Use SVG icons for all visual indicators.
2.  **Content Sanitization:**
    *   Do NOT use real personal names (except "John Doe" or generic roles).
    *   Do NOT use real emails/phones. Use `contact@aimicrotech.link`.
    *   Do NOT use specific dates unless historical. Future dates should be "Q1 202X".
3.  **Density Management:**
    *   If a slide topic (e.g., "Competitive Analysis") has >7 lines of text/table rows, **automatically generate a second slide** (e.g., "Competitive Analysis - Cont.").
    *   Ensure minimum font size 24px for body text.
4.  **Token Enforcement:**
    *   Hardcode nothing. Use `var(--text-primary)`, `var(--bg-primary)`, etc. from `design-tokens.json`.

---
