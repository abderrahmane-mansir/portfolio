# Abderrahmane Mansir — Portfolio

Personal portfolio website built with Next.js, TypeScript, Tailwind CSS, and interactive WebGL/Canvas effects.

## Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 with light/dark theme support (`next-themes`)
- **Motion & Physics:** Motion, Lenis smooth scroll, Matter.js
- **Graphics & Shaders:** Three.js, OGL, WebGL 2 / GLSL & 2D Canvas

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run format:check` | Check Prettier formatting |

## Structure

```
app/            Routes (/, /projects, /about), layout, styles, SEO metadata
components/     UI sections, layout chrome, and interactive shader components
lib/            Site metadata, feature config, and motion helpers
public/         Static assets and web manifest
```
