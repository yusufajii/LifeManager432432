# LifeManagerV01

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-wfaekwfm)

## Deploy (Vercel)

This project uses **Vite + React**, so deploy it as a Vite static app:

1. Import this repository to Vercel.
2. Use these build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
3. Deploy.

You can also deploy with Vercel CLI:

```bash
npm install
npm run build
npx vercel --prod
```

## Why it doesn't render in v0

`v0` is focused on generating and previewing UI code (mostly Next.js patterns), not rendering a full existing Vite app repository directly.  
For this repository, use Vercel deployment (or another static host) to run the app.
