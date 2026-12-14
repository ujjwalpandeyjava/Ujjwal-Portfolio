# Ujjwal Pandey — Portfolio

<p align="center">
  <img src="./public/professional-portrait.jpeg" alt="Ujjwal Pandey" width="160" />
</p>

Personal portfolio for **Ujjwal Pandey (Senior Full Stack & AI Engineer)**, built with **Next.js 16 (App Router)**, **React 19**, **Mantine 9**, **GSAP**, **tsParticles**, and **Three.js**.

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router under `src/app/`), React `19.3.1`
- **UI & Styling:** Mantine `9.9.1` (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`), Sass, PostCSS (`postcss-preset-mantine`, `postcss-simple-vars`), `react-icons`
- **3D & Motion:** GSAP (`ScrollTrigger`), Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/cannon`, `@tsparticles/react`, `@tsparticles/slim`, `vanta`, `react-vertical-timeline-component`
- **State & Utilities:** Zustand (session-persisted 2D/3D performance preferences), Nodemailer, Razorpay Checkout script

## Routes & Structure

```text
src/
├── app/
│   ├── page.jsx              # Home (Hero, About, Collaborate & Build, Proficiency, Skills, Contact)
│   ├── skills/page.jsx       # Filterable full skills directory
│   ├── journey/page.jsx      # Career & education timeline
│   ├── contact/page.jsx      # Contact page
│   ├── api/contact/route.js  # Rate-limited contact email API (Nodemailer)
│   ├── layout.jsx            # Root layout, MantineProvider, Navbar, FooterLinks
│   └── icon.png              # Site tab icon & navbar brand icon
├── components/               # Feature, 3D, navbar, and contact components
├── lib/                      # Mailer & rate-limiting helpers
├── store/                    # Zustand store (useBoundStore.js)
├── styles/                   # SCSS modules & global styles
└── utils/                    # Constants, headings, and shared asset paths
```

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables** in `.env`:

   ```env
   NEXT_PUBLIC_MY_EMAIL_ID=your-public-email@example.com
   EMAIL_USER=your-smtp-user@example.com
   EMAIL_PASS=your-smtp-app-password
   EMAIL_PORT=465
   NEXT_PUBLIC_RAZORPAY_KEY_ID_FE=your-razorpay-public-key
   ```

3. **Run the development server:**

   ```bash
   npm run dev
   # or Turbopack on port 3101:
   npm run devt
   ```

   Open [http://localhost:3000](http://localhost:3000) (or `http://localhost:3101` for `devt`).

   > To test from a mobile device on the same LAN, add your machine's LAN IP to `allowedDevOrigins` in `next.config.mjs`.

## Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `next dev` | Start development server |
| `dev:turbopack` | `next dev --turbopack` | Start development server with Turbopack |
| `devt` | `next dev --turbopack -p 3101` | Start Turbopack dev server on port `3101` |
| `build` | `next build --webpack` | Create production build using Webpack |
| `build:turbopack` | `next build` | Create production build using Turbopack |
| `start` | `next start` | Start production server |
| `start:port` | `next start -p 3101` | Start production server on port `3101` |
| `lint` | `eslint .` | Run ESLint across the repository |
