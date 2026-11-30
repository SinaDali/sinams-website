# sinams.com

Personal site of **Sina Dali** (Sina Mokri Salmasi): *Community first. Loyalty always. Build forever.*

A cinematic, scroll-driven journey through space: visitors enter a space station, receive a welcome transmission, then fly a ship from planet to planet. Each planet is one chapter of the site (Who I am, My journey, ZAXweb3, My builds, Services, Education, Contact).

## Stack
- Single static `index.html`, no build step
- Three.js r128 (procedural planet shaders, station, ship, warp streaks, bloom)
- GSAP + ScrollTrigger and Lenis for scroll choreography
- Web Audio API for the generative retro lofi soundtrack, Speech Synthesis for the station's welcome message

## Deploy
Hosted on Vercel (project `sinams`), domain `sinams.com` with `www` redirecting to the apex.
