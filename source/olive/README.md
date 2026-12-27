# Olive • 5202

From the repository root with the existing dependencies, run `node source/olive/build.mjs`. This replaces only docs/olive. The top-level build.mjs builds Navy and Lotus separately. Run `node preview.mjs` and open /invitation-themes/olive/ on that local server.

Edit pages/WeddingInvitation.tsx for the invitation, components/guest/BangaloreMap.tsx for destinations, components/guest/adviceExamples.ts for questions and components/guest/GuestReply.tsx for form behavior. The final typography rules are in type.css. The artwork, icons and Josefin Sans font files are in public/.

Local builds show the unavailable warning and send nothing by default. The Pages workflow passes the public Apps Script /exec URL as OLIVE_VERIFIED_SHEETS_URL on the Olive build step and checks that the bundle contains it. No Actions secret or repository variable is needed. Never put a spreadsheet ID, OAuth token or guest data here. Rotate the public endpoint by updating that step. To disable submissions, pause the script, remove the step's endpoint and its two checks, and rebuild.
