# FOODZY, food delivery UI

**Live demo:** https://foodzy-bd.vercel.app

![FOODZY homepage: a large bowl of ramen on checked paper beside the headline "Delicious Food, Delivered to Your Door"](public/og.jpg)

A frontend-only design for a Dhaka food delivery app. React, TypeScript, Tailwind CSS 4, Motion and Lucide icons.

There is no backend, database, payment or login. The cart, promo code, favourites and address picker are visual state held in memory, so a reload resets them. Restaurants, dishes, prices, people and quotes are invented sample content, and the page says so.

## Run

```
npm install
npm run dev
npm run build
```

## Screens

| Path | Screen |
|---|---|
| `/` | Home |
| `/explore` | Explore food, with filters and sorting |
| `/restaurants`, `/restaurants/:id` | Restaurant listing and one restaurant's menu |
| `/dhaka` | Map and list of 2,777 real places to eat in Dhaka, with search, area and food filters |
| `/offers` | Codes, marked-down dishes and restaurant deals |
| `/about` | Brand story |
| `/food/:id` | Food details and customisation |
| `/cart`, `/checkout` | Cart and checkout |
| `/login`, `/signup`, `/forgot` | Account screens |
| `/profile` | Details, orders, addresses, favourites, settings |
| `/track` | Order tracking with a drawn map placeholder |

## Where things are

- `src/index.css`: colours, type, shadows and the kitchen token shapes
- `src/components/logo.tsx`: the FOODZY logo as a vector
- `src/data/index.ts`: all sample content and photo ids
- `src/components/`: shared parts (buttons, cards, promos, receipt, dialogs, header, search, cart drawer, map)
- `src/pages/`: one file per screen

Photos load from Unsplash and fonts from Google Fonts, so the design needs an internet connection.

## Design notes

- Colours: `#FF6B35`, `#FFF7ED`, `#FAFAF8`, `#202124`, `#22A06B`, plus darker steps for small text
- Type: Plus Jakarta Sans for headings, DM Sans for text
- The checked wrap paper, round plates and the numbered kitchen token repeat across pages
- Motion is short and switches off when the device asks for reduced motion
- Day and night themes share one set of tokens in `src/index.css`. The choice is kept in the browser, and the new theme sweeps in through a sheet of checked wrap paper

## The flight over Dhaka

The homepage has a scroll-driven flight from Old Dhaka to Uttara. It is plain WebGL2 in `src/lib/city.ts`, with no 3D library. The plate is a real 3D bowl whose food is raised out of its photo. It flies through checked hoops and a tunnel, with a pressure cone, sparks and a speed blur. **Launch the plate** flies the whole route by itself, and any scroll, touch or key stops it. The Mach number is the real distance on the map over real time. The orange buildings stand where real places to eat stand, the streets and rivers are real, and the pale blocks between them are filler. Scrolling faster makes the lights streak longer. If the plate photo cannot load, a flat plate stands in. If WebGL is missing or the device asks for reduced motion, a flat map is shown instead.

## Real places data

`src/data/dhaka.json` comes from OpenStreetMap, © OpenStreetMap contributors, under the [Open Database License](https://www.openstreetmap.org/copyright), as mapped on 31 December 2026. It covers restaurants, fast food, cafes, food courts, ice cream, bakeries, sweet shops and tea stalls inside the Dhaka Metropolitan boundary. Small shops that nobody has mapped yet are missing. The area shown is the nearest known neighbourhood.

These businesses are not partners of FOODZY, so they carry no menu, price or rating. The 12 restaurants you can order from are invented sample content.

To rebuild it, save three Overpass API answers for the box `23.66,90.32,23.91,90.52` in one folder:

- `food.json`: named `amenity` = restaurant, fast_food, cafe, food_court, ice_cream (`out center tags`)
- `shop.json`: named `shop` = bakery, confectionery, pastry, tea, coffee, and named `place` = suburb, neighbourhood, quarter (`out center tags`)
- `geo.json`: `highway` = motorway, trunk, primary, secondary, `natural` = water, and the Dhaka Metropolitan boundary (`out geom`)

```
python scripts/build-dhaka.py <folder>
node scripts/check-dhaka.mjs
```

## Built by

Tariful Hoque, IT Intern, AIC Wing, YSSE
