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
