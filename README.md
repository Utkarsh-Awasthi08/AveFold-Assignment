# Utkarsh Awasthi — Profile Card

A responsive personal profile card built for the AveFold practical assignment.

## Stack

Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide, React Icons, Motion, and Sonner.

## Features

- Responsive layout for mobile and desktop, with accessible focus styles and reduced-motion support.
- Persistent light/dark mode. The first visit follows the system theme; an inline head script applies the saved theme before React loads.
- Three interactive skill buttons that reveal linked project previews.
- A concise experience highlight from the resume, plus a Node.js & Express.js skill linked to GraphRAG Mentor.
- Resume links for the internship product, project repositories and demos, GitHub, LinkedIn, LeetCode, and portfolio, with recognizable social icons.
- Reference-inspired violet, blue, and magenta light and dark themes with a green availability indicator.
- Keyboard navigation with visible focus rings; Escape closes a project preview and returns focus to its skill when needed.
- Copy Email with a clipboard fallback and toast feedback.
- Save Contact generates a vCard (`.vcf`) in the browser.
- Circular theme reveal where supported, desktop tilt and cursor trail, shared skill selection, a drawn copy checkmark, subtle border beam, and staggered entrances. Reduced-motion and touch preferences disable decorative movement.

## Local setup

```bash
npm install
npm run dev
```

Open the URL printed by Vite. For a production build:

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

Profile details and links are in [`src/data/profile.ts`](src/data/profile.ts).

## Verification

Ran `npm test`, `npm run typecheck`, and `npm run build` successfully. Component tests cover the early theme script and persistence, skill preview toggle and Escape behavior, email copy feedback, and Tab order. Browser QA checked 320px and 375px widths in light and dark mode for overflow, and confirmed keyboard focus order and reload theme persistence.
