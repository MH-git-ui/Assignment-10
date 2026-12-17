# PixelMart client

PixelMart is a marketplace for digital products from independent creators. This first section includes the public home hero, navigation, and a reusable search form. The Explore page reads searches from its `q` URL parameter. Product results will come from the server catalog when that section is implemented.

## Run locally

From the `client` directory, using Node.js 24 and pnpm, run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`. Run `pnpm build` to compile the production client and check its TypeScript types.

## Artwork

The built-in ImageGen tool created `public/marketplace-hero.webp` from the prompt below.

> Generate a near-square premium editorial hero image for PixelMart, a digital design marketplace. Studio still life on a solid light lavender backdrop with soft shadows. Show three overlapping objects: a dark tablet displaying a refined purple and black dashboard UI kit, an upright acid-green brand guideline booklet with simple geometric shapes, and a vermilion abstract art print with cream linework. Compose the objects diagonally, centered with generous margins, so the distinct digital asset types read at thumbnail size. Contemporary art direction with natural materials and subtle grain. No people, logos, watermark, or legible words. The site headline and controls will sit outside the image.
