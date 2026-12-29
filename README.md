# Happy New Year — Scrapbook Greeting Card

A mobile-first interactive New Year scrapbook greeting card with animated floating balloons, continuous hand-scribbled SVG hearts, rhythmic scrapbook sparkles, a 3D airmail envelope reveal, and encoded shareable wish links.

## Features
- **Tap-to-reveal scribble cover** with scrapbook paper-cutout sparkles.
- **Floating balloons & tethered threads** anchored to the star's hand.
- **Continuous hand-scribble SVG hearts** (`Assets/heart.svg`) and blinking star eyes.
- **3D Airmail Envelope** (`3s` after reveal or via the top-right message button) that flips, opens its flap, and slides out a stitched kawaii doodle card.
- **Personalized Sharing (`?w=...`)** — Direct visitors can create a custom wish for a friend and share an encoded link via WhatsApp, Instagram, Messages, or copy-link.

## Project Structure
- `index.html` — Page markup, SVG layers, envelope, and modals
- `styles.css` — Mobile-first layout, scrapbook styling, and 3D/SVG animations
- `script.js` — Balloon physics, sparkles, envelope sequence, and `?w=...` encoding/decoding
- `Assets/` — Background, star layer, and animated `heart.svg`

## Deploy for Free
No build step required. Push this repository to GitHub and deploy directly with **Netlify** (Publish directory: `.`) or **GitHub Pages**.
