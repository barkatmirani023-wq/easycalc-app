# EasyCalc — Play Store Submission Checklist

Status: **not submitted** • Nothing below has been bought • created or submitted • This checklist is the work that is still needed before barkat can list EasyCalc on Google Play

## Already done

- [x] App built: Expo SDK 58 • React Native • one codebase for Android and iOS
- [x] 290 calculators • all working • verified by `npm test`
- [x] Package name: `com.easycalc.app` • version 1.0.0 • app name EasyCalc
- [x] App icon source: `assets/icon.png` • 1024 x 1024 • blue calculator with 290 on the display
- [x] App icon 512 x 512: `store/icon-512.png` • resized from the app icon • RGB • no transparency
- [x] Feature graphic 1024 x 500: `store/feature-graphic.png` • EasyCalc name and icon on the blue brand colour
- [x] Store listing draft: `store/listing.txt` — title • short description and full description
- [x] Privacy policy draft: `store/privacy-policy.txt` — no data collected • everything on device
- [x] EAS Build profiles ready: `eas.json` — preview APK for testing • production AAB for the store

## Still needed — barkat

- [ ] **Google Play developer account — one time $25** — create it at play.google.com/console with a Google account • pay the $25 registration fee once • and verify the account • Without this account the app cannot be listed • Do not pay until barkat approves the $25
- [ ] **Decision: app web URL name** — the app web version will live at `easycalc-app.vercel.app` if free • or the similar free name Vercel offers • Barkat to accept the name Vercel shows at deploy time • See DEPLOY.md.

## Still needed — build and assets

- [ ] **Production AAB** — build with EAS Build production profile: `eas build --platform android --profile production` • Needs a free Expo account login (`eas login`) • This builds the AAB file Google Play wants — an APK is not accepted for a new Play listing
- [ ] **Screenshots** — at least 2 phone screenshots • 1080 x 1920 or similar • taken from the real app in Expo Go on a phone: Home • a calculator screen • and ideally Categories and Saved • Files to add: `store/screenshots/`
- [ ] **Privacy policy live URL** — publish `store/privacy-policy.txt` on the website • for example at https://easycalc-six.vercel.app/privacy, and paste that URL into the Play listing • Google Play needs a working link • not a text file
- [ ] **Content rating questionnaire** — answer it in Play Console when creating the listing; EasyCalc is a plain calculator with no ads • no chat and no user content • so it should rate Everyone

## Still needed — submit

- [ ] Create the app in Play Console with package `com.easycalc.app` • upload the production AAB • paste the listing text • upload the icon • feature graphic and screenshots • add the privacy policy URL • complete the content rating and the data safety form (no data collected) • then submit for review
- [ ] Google Play review usually takes a few days • Do not promise a launch date until the review passes

## iOS — later • not now

- [ ] Apple Developer account • $99 a year • needed before the App Store listing can start • Not bought
- [ ] iOS production build: `eas build --platform ios --profile production` • then submit with `eas submit` or TestFlight • No Mac or Xcode needed for the build itself
