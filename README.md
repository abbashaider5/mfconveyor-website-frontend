# Material Flow Conveyor and Automation

**MFCONVEYOR** · Flow That Moves Industry Forward · [MFConveyor.com](https://mfconveyor.com)

## Local use

Use Node.js 22 with npm. In the project folder run `npm install` then `npm run dev`. Open [localhost](http://localhost:3000). In PowerShell use npm.cmd if script execution is disabled. Run `npm run typecheck`, `npm run build`, then `npm start` to verify production. Static product and article routes are generated at build time.

## Editing the site

- Edit [site.ts](src/config/site.ts) for phone, WhatsApp, email, address and brand. Replace [mfconveyor.svg](public/mfconveyor.svg) with approved artwork or change site.logo. Use a transparent wide lockup. Replace the matching mark in [icon.svg](src/app/icon.svg) for the favicon.
- Edit [catalogue.json](src/config/catalogue.json) for the product titles, paths, category keys, applications and design notes. Keep slugs unique. Category keys are defined in [range.ts](src/config/range.ts). Product links, structured data and sitemap entries use those values. The eight featured cards use [products.ts](src/config/products.ts) and public/product-1.webp through product-8.webp. Keep their slugs in sync.
- Add 840 × 560 WebP gallery views at public/images/products/<slug>/1.webp through 3.webp. The supplied pictures are original concept renders. To generate missing sets locally, install Chrome and run `npm install --no-save --package-lock=false playwright-core` then `node scripts/illustrate.cjs`. Images are included so generation is optional. Inspect each drawing before use. Update [technical.ts](src/config/technical.ts) with approved product data. Configuration criteria are not certified ratings.
- Project and blog text lives in [stories.ts](src/config/stories.ts). Update the [information pages](src/app/[page]/page.tsx) as details change. The sample projects, company statistics, testimonials, contact details and placeholder logos require company review. Replace example content and verify permission to use third-party model names before publication.
- The [shared enquiry popup](src/components/QuotePopup.tsx) writes the fields to the browser console for demonstration and opens a mail draft. The visitor must send that draft. No database or mail service is connected. Remove console logging before handling real enquiries and review the privacy and terms pages.
- The [conveyors](src/components/Demo.tsx) use ScrollTrigger for loading near the viewport and native positive scroll distance for motion. No pinning or automatic timeline. The warehouse loops four cartons. The truck stacks six and closes the shutter. Scroll above either scene and re-enter to replay it.
- See [coverage and public sources](docs/product-coverage.md) and [visual assets](docs/imagery.md).

## Deployment

1. Push the source to a Git repository, excluding dependencies, local QA and build caches. Import the repository in Vercel, choose Next.js and deploy with the default build settings. No secrets are needed.
2. In the Vercel project under Settings → Domains add mfconveyor.com and www.mfconveyor.com. Set the www hostname to redirect to the apex. Use the exact DNS values Vercel displays for this project at your registrar. Preserve mail records.
3. After verification, confirm HTTPS, the www redirect, /robots.txt, /sitemap.xml and the enquiry mail draft. Check contact details and approvals before public promotion. See the [Vercel domain guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
