# New Year 2027 seasonal theme
- [x] Add a centralized off switch, slim champagne announcement, and subtle homepage label, glow and sparkles without replacing imagery or changing offers.
- [x] Verify desktop, 390px and 320px phones, reduced motion and existing pre-order navigation; four existing pricing regressions passed. No orders or payments were submitted.

# Admin website ring pricing
- [x] Add protected USD pre-order and planned-retail controls, separate from existing mobile-app pricing.
- [x] Connect website offers, summaries, cart and reservation notices to saved prices.
- [x] Preserve existing reservation quotes and issued payment amounts; new reservations receive the updated price.
- [x] Verify authenticated Admin saving and public display, reject anonymous updates, and pass all 822 regression tests. Future-price display checked with intercepted reads; no new reservation, email or payment was created during this check.

# Card payment when the ring is ready (Dec 14, 2026)
- [x] aiOn Ring product in Stripe test mode at the pre-order price.
- [x] Personal payment link per reservation (Admin > Reservations > Payment), customer payment page, thank-you page, Paid status and owner email. Free shipping; US business.
- [ ] Sales tax at checkout (blocked: Stripe will not calculate tax until the owner claims the Stripe account and saves the business address; checkout opens without tax until then).
- [ ] Real payments (blocked: owner must claim the Stripe account and finish live setup in Payments).
- [ ] Emailing the link to customers from the site (blocked: no sending domain set up; the link is copied and sent by the owner).

# Public-form spam protection
- [x] Follow Cloudflare's official Turnstile guidance and inventory every public submission flow; admin-only forms and the non-submitting checkout mockup are excluded.
- [x] Add a shared Managed Turnstile widget and canonical server-side Siteverify validation with action and approved-hostname checks; preserve pricing, Zelle, customer records and sizing-kit payloads.
- [x] Protect pre-order, contact, newsletter, partner/bulk inquiry, sizing-kit, photo sizing, virtual try-on and both legacy public reservation endpoints; no public customer registration exists.
- [x] Pass 805 frontend tests and six server verification tests; verify all current form flows with intercepted responses, direct missing/invalid token rejection, direct newsletter-write denial and mobile layouts without runtime errors.
- [x] Owner confirmed both preview hostnames are allowed on the existing Turnstile widget.
- [ ] Complete one human interactive fresh-token submission and replay check (blocked: the automated headless check renders the widget but Cloudflare displays "Unable to connect to website"; no successful fresh token was obtained).
- [ ] Enforce Turnstile inside Azure's original web-order and sizing-kit endpoints (blocked: external service code is unavailable). The verified Lovable functions protect the website path, but direct legacy Azure posts remain an external enforcement gap.

# Ring-only website update
- [x] Remove aiOn Band product references and subscription mentions from public pages; preserve Ring features, styling and administration data.
- [x] Verify the homepage at desktop, 677px and phone widths plus affected public pages; all five article tests passed.

# Band and Ring feature copy (owner's list, Dec 8, 2026)
- [x] "What your aiOn tracks" comparison (Band | Ring, stacked cards on phones), shared specs row, "In the aiOn app" list, three FAQs, not-a-medical-device line near the section and in the footer.
- [x] Correct conflicting specs already on the site (battery 4 to 14 days, "water resistant" only) and the 15 articles (HRV coming soon on the Ring, battery, water, banned words).
- [x] Report exactly which sections and files changed.
- [ ] Waiting on the owner: water rating (site shows "Water resistant" only). Owner chose to leave older HRV, stress and Vitality Score sections for now.

# Blog & Insights (brief of Dec 8, 2026)
- [x] Magazine-style /blog landing and article pages: categories, featured, reading time, team byline (aiOn Editorial Team, confirmed), related, sharing, structured data, sitemap, nav links.
- [x] Write the 12 articles that rely only on facts already on the site (2,3,4,5,6,8,9,10,12,13,14,15); verify every external reference.
- [x] Articles 1, 7 and 11 written with the known Band facts only.
- [x] Band's confirmed features added to articles 1 and 11.
- [x] Newsletter sign-up stored in Lovable Cloud with admin-only reads.
- [x] Launch kit in Files: per-article SEO sheet, captions, hooks, email teaser, visual concept; 90-day calendar; internal linking; measurement plan.
- [x] Owner authorized publishing the 15 articles and updated product comparison on December 8, 2026; independent editorial review is not confirmed.

# Sizing accuracy
## December 2026 social campaign (Files only, no site changes)
- [x] 10 images x 3 formats (4:5, 1:1, 9:16) with official logo lower-middle, www.aionrings.com and Pre-order Now.
- [ ] 5 vertical videos (waiting on the user's go-ahead for the video plan and credits): storyboard and credit approval from the user before filming; logo in lower-middle safe area; social UI overlay previews.
- [x] Captions, hashtags and December posting calendar for all 15 creatives; group everything in a December 2026 collection.
## Worldwide preorder delivery addresses
- [x] Add country-aware address requirements and postal validation while preserving the existing order payload and personal-details layout.
- [x] Verify 724 regression tests and US plus seven international confirmation flows on desktop and phone using intercepted requests.
- [ ] Verify actual Azure persistence and admin readback for international orders (blocked: external service code and safe test-order cleanup are unavailable; no test customer orders were created).
## Pre-order email and phone submission guards
- [x] Apply sizing-kit pre-submit validation to button and keyboard submissions; invalid email and phone values generate zero native submissions and zero order requests on desktop and phone.
- [x] Check all 197 supported dial codes, including national/international formats; valid confirmation verified with an intercepted POST, without saving test orders. Azure-side validation remains outside this checkout.
## Pre-order live validation
- [x] Validate ring selections, personal details and shipping fields live, preserving layout and the existing order service.
- [x] Test invalid submissions and valid confirmation on desktop and phone; save the changes. Confirmation POST was intercepted to avoid test orders; external Azure server validation is not accessible in this checkout.
## Publish launch campaign media
- [x] Upload final corrected videos, latest product reveal and branded promotional photos.
- [x] Verify the campaign page and downloads, save changes and request publishing.
## Ship a sample kit from a delivery address
- [x] Replace email-only requests with a validated, saved shipping-address form.
- [x] Show requests to administrators and verify a real submission reads back; explain ordering after finding a size.
## Clear Show my size outcome
- [x] Explain ruler input and units; bring either the suggested US size or measurement error into view.
- [x] Verify successful results in cm and mm and visible feedback for mismatched units.
## Short paper-strip flow
- [x] Combine preparation, wrap and mark into one visual step; keep measurement and repeat check together.
- [x] Verify unit conversion, mismatched-reading protection and applying a size on phone and desktop.
## Three clear sizing options
- [x] Show kit, paper and phone camera choices together with simple visual guidance.
- [x] Collect a delivery address for an email kit request; keep availability and shipping unconfirmed.
- [x] Add editable physical chart results and verify phone/desktop flows without bypassing the camera accuracy gate.
## Simple choices and detailed wrapping
- [x] Add a sample sizing-kit email request without promising availability or delivery.
- [x] Guide paper preparation, wrapping, marking and ruler reading one step at a time; verify size selection on phone and desktop.
## Interactive measurement imagery
- [x] Replace the paper-strip drawing with realistic examples and tappable guidance.
- [x] Verify marking, ruler guidance and final size selection on phone and desktop.
## Easier measurement steps
- [x] Show one measurement input at a time with a guided repeat check and clear back navigation.
- [x] Keep optional sizing tools out of the main flow and verify phone and desktop size selection.
## Physical sizing alternative
- [x] Build a shared visual ring / paper measurement guide with repeat-reading checks.
- [x] Make it primary on pre-order, ring and sizing-kit pages; retain optional photo checking.
- [x] Verify measurements, size selection, print download and mobile layouts.
## Photo result clarity
- [x] Replace size-estimation promises with photo-check labels and distinguish an unavailable reading from a camera error.
- [x] Give photo results a direct path to the physical US size chart without recommending an unvalidated size.
- [x] Verify photo result and size-chart navigation in preview.

## Phone camera walkthrough
- [x] Reproduce cookie notice covering the phone camera shutter.
- [x] Keep full-screen camera controls above site overlays without changing consent.
- [x] Verify capture, restart, and camera-permission-denied recovery in phone simulation.
- [x] Explain real-photo steps and physical US-size confirmation.

## Sizing FAQ
- [x] Add a dedicated FAQ explaining photo width, US sizes, missing smaller-finger readings, and physical fit confirmation.
- [x] Link the FAQ from photo sizing and the footer.
- [x] Verify FAQ questions and navigation in the browser on desktop and phone-sized screens.

## Accuracy validation
- [x] Remove unsupported photo-width correction and unreliable averaging.
- [x] Add deterministic geometry and repeatability checks with regression tests (19 passing checks).
- [x] Prevent shoppers treating photo output as a confirmed ring size.
- [x] Verify the live sizing request and visible result using the uploaded screenshot; no recommended US size displayed.
- [ ] Validate real-hand accuracy against known physical sizes (blocked: original photos and physical measurements).
## Simpler photo flow
- [x] Reduce photo sizing to photo, finger check, and physical fit confirmation.
- [x] Remove duplicate instructions and optional card-marking controls from the main flow.
- [x] Verify upload, capture, retake, result, and chart navigation on phone and desktop.

## Homepage top section: Intelligence Orbit (Dec 13)
- [x] Floating real ring with nine signals, finish picker, four scores, app insights and four sample moments.
- [x] Check desktop, laptop, tablet, phone, reduced motion and keyboard use.

## Homepage top section: people first (Dec 14)
- [x] Three photographs of people wearing the ring at the top; signals, scores and insights moved into the section below.
- [x] Owner has no real photography; keep the created photographs (Dec 14).
