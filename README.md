# FOODZY, food delivery UI

**Live demo:** https://foodzy-bd.vercel.app

A frontend-only design for a Dhaka food delivery app. React, TypeScript, Tailwind CSS 4, Motion and Lucide icons.

There is no backend, database, payment or login. The cart, promo code, favourites and address picker are visual state held in memory, so a reload resets them. Restaurants, dishes, prices, people and reviews are invented sample content.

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
| `/restaurants`, `/restaurants/:id` | Kitchen listing and one kitchen's menu |
| `/food/:id` | Food details and customisation |
| `/cart`, `/checkout` | Cart and checkout |
| `/login`, `/signup`, `/forgot` | Account screens |
| `/profile` | Details, orders, addresses, favourites, settings |
| `/track` | Order tracking with a drawn map placeholder |

## Where things are

- `src/index.css`: colours, type, shadows and the kitchen token shapes
- `src/components/logo.tsx`: the FOODZY logo as a vector
- `src/data/index.ts`: all sample content and photo ids
- `src/components/`: shared parts (buttons, cards, receipt, sheet, header, bottom navigation, map)
- `src/pages/`: one file per screen

Photos load from Unsplash and fonts from Google Fonts, so the design needs an internet connection.
