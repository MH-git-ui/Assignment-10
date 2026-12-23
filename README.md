# PixelMart — Digital Product Marketplace

<img src="app/icon.png" width="64" height="64" alt="PixelMart logo" />

PixelMart connects independent creators with buyers looking for downloadable templates, UI kits, source code, and other digital products. Sellers submit listings for review, and buyers can browse, purchase, and securely download approved products.

## Deployment

| Resource | Link |
| --- | --- |
| Live site | [PixelMart on Render](https://pixelmart-a10-mh.onrender.com/) |
| Live API | [PixelMart API on Render](https://pixelmart-a10-mh-api.onrender.com/health) |
| Client repository | [MH-git-ui/Assignment-10](https://github.com/MH-git-ui/Assignment-10) |
| Server repository | [MH-git-ui/server-10](https://github.com/MH-git-ui/server-10) |

The Render client service runs from the repository root. Leave its Root Directory field blank.

## Features

- **Catalog** with search, category and price filters, sorting, pagination, product details, and seller storefronts.
- **Buyer dashboard** with purchase and spending statistics, profile editing, cart, Stripe Checkout, secure downloads, and verified-purchase reviews.
- **Seller dashboard** with an application and approval flow, product submissions, listing management, sales and earnings reports, reviews, and store profiles.
- **Admin dashboard** with platform statistics, category controls, seller and product approvals, user roles and account status, order and payment audits, and review moderation.
- **AI recommendations** grounded in approved catalog products and their managed category names through Gemini.

## Packages

| Packages | Purpose |
| --- | --- |
| `next`, `react`, `react-dom` | App Router and UI rendering |
| `better-auth` | Email and Google sign-in client |
| `motion`, `lucide-react` | Animation and icons |
| `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge` | shadcn/ui composition and component styling |
| `tailwindcss`, `@tailwindcss/postcss` | CSS utilities and PostCSS integration |
| `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/geist` | Self-hosted fonts |
| `typescript`, `@types/node`, `@types/react`, `@types/react-dom` | Type checking and development types |

See the [server README](https://github.com/MH-git-ui/server-10#readme) for the Express API packages.

## Local development

Use Node.js 24 and pnpm. Clone the client and server separately. Run the following from this repository root.

```powershell
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`. Set `PIXELMART_API_URL` in `.env.local` if the API uses an address other than `http://127.0.0.1:5000`. Set `PIXELMART_CURRENCY` to match the server if you use a currency other than USD. Run `pnpm build` to verify the production build.

- [Client configuration and artwork](CLIENT.md)
- [Server setup and environment variables](https://github.com/MH-git-ui/server-10)

