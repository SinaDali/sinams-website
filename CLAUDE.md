# sinams.com: Sina Dali's personal website

Read this whole file before doing anything in this repo.

## Who this is for
Sina Dali (Sina Mokri Salmasi) is a self-taught builder in Web3, AI and tech, active since 2019, on the **core team at ZAXweb3**. Never describe him with his old titles "Collab Manager Lead" or "Creator Lead". He writes in Persian, so reply to him in Persian. Code, comments and commit messages stay in English.

## How to work with Sina
- **Talk first, build second.** For anything bigger than a small fix, explain the plan in a few lines and wait for his OK. Small, clearly requested fixes can be done right away.
- He wants the site **simple, bright, easy to use and attractive**, with something fresh in it. Never make it complicated.
- Never put art from famous NFT collections (Punks, BAYC, Azuki and so on) on the site, and never draw look-alikes. Show only NFTs Sina owns and has sent as images, plus StrayKin art he provides.
- **Never deploy to production (sinams.com) without his explicit approval.** Preview deploys are fine.

## Current state (v7, branch `v4`)
- Live sinams.com still runs the old v3 site: branch `space-journey`, one `index.html` Three.js "space journey". All of its content has already been carried into v7.
- v7 is on branch `v4`. It is a set of bright "floating sky islands": one island world per section. Scrolling flies the camera through a cloud bank, which acts as a portal, into the next world. The text card alternates left and right and the island sits opposite it. Persian mirrors the layout.
- Sections, in order: home, about, journey, zax, work, collection, services, contact.

## Stack
- Next.js 16 App Router (`app/[locale]/`), English default plus Persian (`/en`, `/fa`). `proxy.ts` redirects `/` using a `locale` cookie.
- three.js for the 3D, Anime.js 5 for text reveals, Lenis for smooth scroll.
- Fonts: Tektur for the name and headings, Sora for body text, Vazirmatn for Persian.
- Calm generative music in `components/music.ts`. It starts on the first tap; the mute choice is kept in localStorage.

## Key files
- `lib/i18n.ts`: **all copy, EN and FA.** Change text here.
- `lib/gallery.ts`: which images go into the 3D frames (`COLLECTION` = Sina's own NFTs, `STRAYKIN` = the easel art). A frame without a `src` shows a soft placeholder.
- `components/sky.ts`: the 3D scene, with every island built in code (`addWorld(i, …)`).
- `components/Sky.tsx`: canvas, loader, scroll → world index, cloud veil, card reveals, nav jumps.
- `components/Header.tsx`: top menu (desktop links, mobile menu), language switch, music.
- `app/[locale]/page.tsx`: the eight sections. `SIDES` sets the card side for each one.
- `app/globals.css`: all styles.

## Images workflow (`images-inbox/`)
Sina drops new images into `images-inbox/`. The originals are git-ignored. When he says he has added images:
1. Read `images-inbox/notes.txt` (or ask him) to learn what each image is for.
2. Convert each one to WebP, max 1200px on the long side, and save it under `public/`:
   - NFTs he owns → `public/nfts/collection/`
   - StrayKin art → `public/nfts/straykin/`
   - Photos of him → `public/photos/`
3. Wire it in: add NFTs to `COLLECTION` and StrayKin art to `STRAYKIN` in `lib/gallery.ts`, using `src: '/nfts/...'` and a name. Ask before you place photos.
4. Move the handled originals to `images-inbox/_done/`.

## Running and checking
- `npm install`, `npm run dev` → http://localhost:3000/en (also check `/fa`).
- Before committing: `npx next build` must pass. Check desktop and a 390px-wide phone view, in EN and FA.

## Git and deploy
- Work on branch `v4`. Commit as Sina (`git -c user.name="Sina Dali" -c user.email="SinaDali@users.noreply.github.com" commit ...`).
- Pushing `v4` makes a Vercel **preview** deploy (project `sinams`, team `orbitalscans-projects`). Give Sina the preview link.
- Going live: only after Sina approves. Check the Vercel project's production branch, then merge or promote `v4`.

## Still to do
- Images of Sina's NFTs and StrayKin art (via `images-inbox/`).
- Later, if he still wants them: an admin dashboard and photos of him.
- Go live on sinams.com once he approves.
