# PixelMart — Digital Product Marketplace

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

| Client | Server |
| --- | --- |
| Next.js, React, React DOM, Better Auth, Motion, Lucide React, and Fontsource Bricolage Grotesque and Geist | Express, CORS, MongoDB Node.js driver, Better Auth and its MongoDB adapter, Multer, and Stripe |

Both projects use TypeScript and pnpm.

## Local development

Use Node.js 24. Run the client from the repository root with `pnpm install --frozen-lockfile` and `pnpm dev`. Clone the server repository separately, copy its `.env.example` to `.env`, and run the same install and dev commands. The client defaults to port 3000 and the API defaults to port 5000.

- [Client configuration and artwork](CLIENT.md)
- [Server setup and environment variables](https://github.com/MH-git-ui/server-10)

