# sinams.com: Sina Dali's personal website

Read this whole file before doing anything in this repo.

## Who this is for
Sina Dali (Sina Mokri Salmasi) is a self-taught builder in Web3, AI and tech, active since 2019, on the **core team at ZAXweb3**. Never describe him with his old titles "Collab Manager Lead" or "Creator Lead". He writes in Persian, so reply to him in Persian. Code, comments and commit messages stay in English.

## How to work with Sina
- **Talk first, build second.** For anything bigger than a small fix, explain the plan in a few lines and wait for his OK. Small, clearly requested fixes can be done right away.
- He wants the site **simple, bright, easy to use and attractive**, with something fresh in it. Never make it complicated.
- Never put art from famous NFT collections (Punks, BAYC, Azuki and so on) on the site, and never draw look-alikes. Show only images Sina has sent: NFTs he owns, StrayKin art, and (asked for on 2026-12-29) NFTs and logos of projects he collaborated with.
- **Never deploy to production (sinams.com) without his explicit approval.** Preview deploys are fine.

## Current state (v8, branch `v4`, live since 2026-12-29)
- sinams.com runs this design, from branch `v4`. The old v3 site ("space journey", branch `space-journey`) is kept only as a rollback: its last production deployment is `dpl_CCA7Jg6itzeT8NS1itTywuestpEk`.
- It is a **gallery in the sky**, one 3D scene per section (chrome, pearl, gold, glass, framed art) above a sea of volumetric clouds. Scrolling flies the camera through a cloud bank, which acts as a portal, into the next scene. Home and collection are composed around the centre; in the other six the text card alternates left and right with the scene opposite it (above it on phones). Persian mirrors the layout.
- The scenes: home = chrome name and floating frames, about = compass whose needle follows the pointer, journey = glass steps with a hopping chrome ball, zax = chrome ZAX on a glass terrace with orbits, work = StrayKin frame whose pixels stream to the OrbitalVerse planet, collection = curved gallery, services = balloons carrying project names, contact = paper planes through a gold ring.
- The name comes together inside a cloud that opens when the page loads. The compass, the planet and the balloons can be turned by hand (`grip.ts`).
- Devices without 3D (no WebGL, a lost graphics context, or under about 11 frames a second at the lowest sharpness) get still pictures from `public/stills/`. `public/share.jpg` is the picture X and Telegram show. **After the art in the frames changes, run `node scripts/stills.mjs`** (with `npm run dev` running) to photograph them all again.
- Sina's own Windows has animations switched off, so his browsers ask for reduced motion and show the calm version: no opening, no drifting. Test with full motion too.
- The old low-poly islands were removed at Sina's request. Do not bring them back.
- Sections, in order: home, about, journey, zax, work, collection, services, contact.

## Stack
- Next.js 16 App Router (`app/[locale]/`), English default plus Persian (`/en`, `/fa`). `proxy.ts` redirects `/` using a `locale` cookie.
- three.js for the 3D, Anime.js 5 for text reveals, Lenis for smooth scroll.
- Fonts: Tektur for the name and headings, Sora for body text, Vazirmatn for Persian.
- Calm generative music in `components/music.ts`. It starts on the first tap; the mute choice is kept in localStorage.

## Key files
- `lib/i18n.ts`: **all copy, EN and FA.** Change text here.
- `lib/gallery.ts`: which images go into the 3D frames (`COLLECTION` = Sina's own NFTs, `STRAYKIN` = the art in the work scene). A frame without a `src` shows an abstract print.
- `components/scene/sky.ts`: renderer, sky, clouds, camera path. `beside` lists the scenes that share the screen with a card.
- `components/scene/studio.ts`: shared reflections, materials (`chrome`, `pearl`, `gold`, `glass`, `lacquer`), `framed` art, `plaque` name plates, placeholder prints, and the `Scene` / `Frame` types every scene follows.
- `components/scene/{home,about,journey,zax,work,collection,services,contact}.ts`: one file per section. `clouds.ts` bakes the clouds at start-up, `lettering.ts` holds the 3D letters.
- `components/Gallery.tsx`: buttons, swipe and click for the collection gallery.
- `components/Sky.tsx`: canvas, loader, scroll → world index, cloud veil, card reveals, nav jumps.
- `components/Header.tsx`: top menu (desktop links, mobile menu), language switch, music.
- `app/[locale]/page.tsx`: the eight sections. `SIDES` sets the card side for each one.
- `app/globals.css`: all styles.

## Images workflow (`images-inbox/`)
Sina drops new images into `images-inbox/`. The originals are git-ignored. When he says he has added images:
1. Read the file names (`images-inbox/GUIDE.md` has the naming) and `images-inbox/notes.txt`, or ask him, to learn what each image is for.
2. Convert each one to WebP, max 1200px on the long side, and save it under `public/`:
   - NFTs he owns → `public/nfts/collection/`
   - StrayKin art → `public/nfts/straykin/`
   - Collab NFTs and logos (`collab-NN-name`, `logo-NN-name`) → `public/nfts/collabs/`
   - Photos of him → `public/photos/`. `me-NN` becomes a character-style cut-out: no background, a border around it, placed somewhere elegant. `profile-x` is his X profile picture.
3. Wire it in: add NFTs to `COLLECTION` and StrayKin art to `STRAYKIN` in `lib/gallery.ts`, using `src: '/nfts/...'` and a name. Ask before you place photos.
4. Move the handled originals to `images-inbox/_done/`.

## Running and checking
- `npm install`, `npm run dev` → http://localhost:3000/en (also check `/fa`).
- Before committing: `npx next build` must pass. Check desktop and a 390px-wide phone view, in EN and FA.

## Git and deploy
- Work on branch `v4`. Commit as Sina (`git -c user.name="Sina Dali" -c user.email="SinaDali@users.noreply.github.com" commit ...`).
- The Vercel project (`sinams`, team `orbitalscans-projects`) is not linked to GitHub, so a push deploys nothing. Create a **preview** deployment of the pushed commit through the Vercel connector, without a `target`. Give Sina the preview link; it needs a Vercel login.
- Going live: only after Sina approves. Deploy the same commit with `target: production`, then check sinams.com. The domain is already on Vercel, no DNS change needed.

## Still to do
- Images: his NFTs, StrayKin art, collab NFTs and logos, his X profile picture and his own photo (via `images-inbox/`).
- Last, once everything else is done: a private admin dashboard, so he can publish to the learn (آموزش) and announcements (اعلامیه) sections any day without a developer or a redeploy. Text with related images and video, in a studio-like editor: bold on any selection, a choice of fonts, and the rest of what a good editor needs. The site has no learn or announcements section yet, so those come with it. Agree the plan with him first.
