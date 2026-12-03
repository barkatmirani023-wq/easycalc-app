# EasyCalc App — Deploy the Web Version on Vercel (Free • Long Term)

## Hosting choice

**Vercel free Hobby — the long term host for the EasyCalc app web version**

Why Vercel wins for this project:

- The EasyCalc website already lives on Vercel free Hobby at https://easycalc-six.vercel.app/ in the EasyCalc team • with GitHub auto deploy working
- Free SSL • free subdomain • and a new production deploy on every push to `main` — no new account • no new billing • no new workflow to learn
- Same GitHub account (barkatmirani023-wq) and same Vercel team as the website • so website and app stay in one place for the long term
- Expo web export is a static folder (`dist`) • and Vercel serves static folders well with the build command below

Runner up free options considered:

- **Netlify** — free static hosting • same build command and `dist` output • but it would split the project across a second host and a second account for no benefit
- **Cloudflare Pages** — free and fast • but its build setup is more manual here and it adds nothing Vercel does not already give this project
- **Expo Hosting (EAS Deploy)** — Expo's own web hosting • good Expo feature support • but it ties web hosting to the Expo account and does not replace the Vercel setup that already works for the website

## What is being hosted

This is the **web version** of the Expo app — the same 290 calculators running in a browser • It is not the native Android or iOS app • Native apps are still built with EAS Build (see README.md) and listed on Google Play / App Store separately • Hosting the web version on Vercel gives barkat a second live link for the app that anyone can open without installing anything • and it is the link to share while the Play Store listing is being prepared

## Before you deploy — config steps (done 2 Dec 2026)

Both steps below are done locally and verified — no config change is left before the first Vercel deploy:

1. `app.json` web output is now `"static"` — one HTML file per route, which is what a static host like Vercel wants
2. `@expo/metro-runtime ^58.0.17` is now a direct dependency in `package.json` and hoisted to the top level in `package-lock.json` — this was the missing piece that made the static export fail with `Unable to resolve "@expo/metro-runtime"` from `@expo/router-server` • the package was only nested under `expo-router` before, so the router server could not resolve it
3. Verified 2 Dec 2026: `npx expo export --platform web` now succeeds — 13 static routes, `dist/index.html` plus `dist/calculator/[slug].html` and `dist/category/[slug].html`, 6.6M `dist` folder • typecheck passes and app tests pass (Mortgage $1,199.10 • BMI 22.86 • Compound Interest $1,283.36)

## Web routing fix (done 3 Dec 2026)

The first live deploy on 3 Dec 2026 exposed a real fault: the home page loaded but every other page returned Vercel 404 and the tab bar never showed on web • Root cause: the static export wrote only one literal `calculator/[slug].html` file because no route exported `generateStaticParams`, and Vercel serves clean URLs only for files that exist • Fix, all done locally and verified by a fresh export:

1. `src/app/calculator/[slug].tsx` and `src/app/category/[slug].tsx` now export `generateStaticParams` — the export now writes one HTML file per calculator (290) and per category (11)
2. New `src/app/search.tsx` — a real `/search` route with its own page, and submitting any search bar in the app now opens it
3. The tab bar in `src/app/(tabs)/_layout.tsx` is now drawn by hand from plain buttons instead of the navigator built in bar, so it renders the same on web and on native
4. New `vercel.json` in the app root with `cleanUrls` on — so `/all` serves `all.html` and `/calculator/mortgage-calculator` serves its own prerendered file • No SPA rewrite is used, because every real route now has its own file
5. After this fix, redeploy the same way as the first deploy: push the code and let Vercel rebuild, or redeploy from the Vercel dashboard

## Deploy steps — Vercel dashboard (recommended)

Do all of this in barkat's own browser • signed in to Vercel as barkatmirani023-3307 • in the EasyCalc team • Nothing below has been done yet — no Vercel project • no GitHub repo • and no deploy was created here

1. Push the app code to GitHub first • as a new public repo named `easycalc-app` under barkatmirani023-wq (same method as the website repo: upload a zip and run the unzip workflow • or push with a token that has contents write permission)
2. In Vercel • open the EasyCalc team • click **Add New → Project** • and import `barkatmirani023-wq/easycalc-app`
3. Set the project name to `easycalc-app` (Vercel will suggest it from the repo name)
4. Set these build settings — Framework Preset **Other** • Build Command `npx expo export --platform web` • Output Directory `dist` • Install Command `npm install` • Root Directory `./`
5. Click **Deploy** on the free Hobby plan — do not choose Pro or a trial
6. Wait for **Production Deployment — Ready** • then open the live URL

## Deploy steps — Vercel CLI (alternative)

From a computer with the app code and Node.js 20 or newer:

```bash
cd easycalc-app
npm install
npx expo export --platform web
npx vercel --prod
```

Answer the Vercel CLI questions with the suggested answers • keep the EasyCalc team selected • and keep the Hobby plan • The CLI prints the production URL when it finishes

## Expected live URL

Vercel will assign a free subdomain from the project name • expected pattern:

- `https://easycalc-app.vercel.app/`

If that exact name is taken • Vercel offers a similar free name such as `easycalc-app-xyz.vercel.app` — accept the free name it shows • do not pay for a custom domain • and update the name in this file and in BRAND.md afterwards • The website stays at https://easycalc-six.vercel.app/ — the app web version is a second site • it does not replace the website

## Check the live web app

After deploy • open the live URL and check:

- Home loads with the greeting • search • quick picks and category pills
- The floating tab bar shows Home • Explore • Saved • History and each tab opens
- Searching finds a calculator • for example Mortgage, and `/search` loads on its own
- Opening Mortgage Calculator shows $1,199.10 as the monthly payment, and its URL loads directly without a 404
- Opening `/all` and a category page loads, with no 404
- The app works without signing in and without installing anything

## Long term care

- Every push to the `easycalc-app` repo `main` branch auto deploys to Vercel • same as the website
- Vercel free Hobby includes free SSL and enough bandwidth for this app to start; if traffic ever outgrows it • Vercel shows the usage in the dashboard before anything is charged — never upgrade without barkat's approval
- Keep the website and the app web version as two separate Vercel projects in the same EasyCalc team • so one deploy never breaks the other
