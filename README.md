# Havenly — California coastal homes

[Browse the homes](https://havenly-coast.vercel.app/)

[![Havenly’s coastal home search with a sunset villa and purchase, price and location controls](./preview.webp)](https://havenly-coast.vercel.app/)

A six-home property finder for three distinct settings along the California coast. Start with a neighborhood photo tour, then narrow the listings by location, budget and whether you want to rent or buy.

## Try a search

Choose **For rent** and **Malibu** to find West Beach. Open the listing, save it, then remove the location filter to compare homes in Topanga and Santa Monica. Switch to **For sale** to see the budget choices change from monthly rent to purchase prices.

The results count updates after a search. If a combination returns no homes, clear the filters to restore the collection. Saved listings remain in the same browser across visits.

## Develop locally

Open `index.html` in a browser. For an HTTP preview, run `python -m http.server 8000` from this folder and open [localhost](http://localhost:8000/). No installation or build is required.

| File | What to change |
| --- | --- |
| `index.html` | Neighborhood copy, search choices and cards |
| `app.js` | Property details, price bands and filtering |
| `style.css` | Typography, search layout and responsive breakpoints |
| `experience.js` and `experience.css` | Scroll effects, keyboard navigation and reduced motion |

Use matching values in each HTML card and its JavaScript listing. The site uses native form controls, browser storage and native touch scrolling. The locally bundled [Lenis library](./assets/lenis-license.txt) adds desktop wheel smoothing under MIT.

## Demo data

Properties, prices and testimonials are fictional. Images are AI-generated. Tour and seller requests can be downloaded as drafts. No information goes to an agent. [Manrope](./assets/manrope.txt) is served locally with its font license.
