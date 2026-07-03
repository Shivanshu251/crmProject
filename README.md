# Business Flow CRM

A React + Vite CRM dashboard built with TanStack Router, Tailwind CSS, Radix UI, and modern React tooling.

## Prerequisites

- Node.js 20+ recommended
- npm, yarn, or pnpm installed

## Local Setup

1. Open a terminal in the project root:
   ```bash
   cd "c:\Users\hp\OneDrive\Desktop\Business Flow CRM"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Available Scripts

- `npm run dev` — start the development server
- `npm run build` — build the production bundle
- `npm run build:dev` — build using development mode
- `npm run preview` — locally preview the production build
- `npm run lint` — lint the project with ESLint
- `npm run format` — format files with Prettier

## Run Locally

Start the dev server:

```bash
npm run dev
```

Then open the URL shown in the terminal, typically `http://localhost:5173`.

## Project Structure

- `src/` — application source code
- `src/routes/` — route pages and route-related components
- `src/components/` — reusable UI components, including CRM-specific and design-system components
- `src/lib/` — shared utilities and state management
- `vite.config.ts` — Vite configuration
- `package.json` — scripts and dependencies

## Notes

- This project uses Vite and TypeScript with React 19.
- Tailwind CSS is integrated via `@tailwindcss/vite`.
- If you prefer a different package manager, replace `npm install` and `npm run` with your package manager's equivalent commands.
