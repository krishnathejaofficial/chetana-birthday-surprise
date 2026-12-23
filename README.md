# Chetana's Birthday Surprise

A mobile-first birthday website built with React, Vite and Framer Motion.

## Edit the content
Everything personal lives in `src/data/content.js`: names, dates, photo captions,
reasons, messages, the letter, its passwords, coupons and "open when" letters.
Photos are in `public/images/`, the song is in `public/music/`.

## Run locally
```bash
npm install
npm run dev      # opens on your computer and on your Wi-Fi (shown as "Network")
```

## Deploy on Vercel
1. Push this repository to GitHub.
2. On vercel.com choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically (build: `npm run build`, output: `dist`). Click **Deploy**.

Every push to `main` redeploys automatically.
