# PixelMart client

PixelMart is a marketplace for digital products from independent creators. Explore Products lists approved products from the server catalog. Search, filters, sorting, and pagination are stored in the URL so results can be shared and reloaded. Each listing links to its public detail page, with previews, pricing, ratings, and file information.

The project README lists the live deployment and repository links. [PixelMart project overview](../README.md)

## Run locally

From the `client` directory, using Node.js 24 and pnpm, run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`. Run `pnpm build` to compile the production client and check its TypeScript types.

Start the PixelMart server with MongoDB to load products on `/explore`. The client uses `http://127.0.0.1:5000` by default. To change the API origin, copy `.env.example` to `.env.local` and set `PIXELMART_API_URL`. Set `PIXELMART_CURRENCY` to the catalog's three-letter currency code. Prices display in USD by default.

The client uses Better Auth for `/login` and `/register`. Browser requests to `/api/auth/*` are forwarded to the configured API origin so session cookies belong to the client website. Set the server's `CLIENT_ORIGIN` to the browser-facing client URL and configure its `BETTER_AUTH_SECRET` as described in the server README. Google sign-in is shown when the server has both Google credentials configured. The protected `/profile` page shows the signed-in user's account.

After login, `/dashboard` redirects to `/dashboard/buyer`, `/dashboard/seller`, or `/dashboard/admin` based on the verified account role. Each role has a dashboard overview with database-backed statistics and role-specific navigation. Each dashboard page checks its corresponding Express API endpoint before rendering. Guests are sent to login and forbidden or blocked users to `/unauthorized`.

Active Buyers can apply at `/become-a-seller` and track the application status. The Admin's `/dashboard/admin/sellers` page lists applications with status filters, pagination, approval and rejection controls. Approved accounts receive Seller Dashboard access immediately when the next protected request verifies the session. Rejected applicants see the reason and can submit a revised application.

Approved Sellers can submit digital products at `/dashboard/seller/products/add`. The form loads active categories and supported upload types from the server. Images use public URLs, while the digital product file is sent through the same-origin server API and stored privately by Express. Successful submissions remain pending until an Admin approves the product.

Admins can search, filter, view, approve, reject, archive, and delete product listings at `/dashboard/admin/products`. Sellers can view their own submissions and rejection reasons at `/dashboard/seller/products`. The Admin and Seller detail views use protected API responses and never receive private storage keys.

Buyers can manage their profile and cart, pay through Stripe Checkout, download paid products, and review eligible purchases. Sellers can edit their public stores and view sales, earnings, and customer reviews. Admins can manage categories, users, orders, payments, and reviews. Gemini recommendations use approved products and names from the managed category catalog.

## Packages

- Next.js, React, and React DOM for the application.
- shadcn/ui Button, Input, and Card components for shared controls and product cards. Existing PixelMart styles are applied at the call sites.
- Tailwind CSS and its PostCSS plugin for shadcn/ui utilities. Tailwind Preflight is omitted so the existing page styles keep their original defaults.
- Radix Slot for composing buttons and cards with existing elements, Class Variance Authority for button variants, and clsx and tailwind-merge for class names.
- Better Auth for the client-side authentication integration.
- Motion for animation and Lucide React for icons.
- Fontsource Bricolage Grotesque and Geist for typography.
- TypeScript and React and Node.js type definitions for development.

## Artwork

The built-in ImageGen tool created `public/marketplace-hero.webp` from the prompt below.

> Generate a near-square premium editorial hero image for PixelMart, a digital design marketplace. Studio still life on a solid light lavender backdrop with soft shadows. Show three overlapping objects: a dark tablet displaying a refined purple and black dashboard UI kit, an upright acid-green brand guideline booklet with simple geometric shapes, and a vermilion abstract art print with cream linework. Compose the objects diagonally, centered with generous margins, so the distinct digital asset types read at thumbnail size. Contemporary art direction with natural materials and subtle grain. No people, logos, watermark, or legible words. The site headline and controls will sit outside the image.
