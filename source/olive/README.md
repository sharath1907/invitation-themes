# Olive • 5202

Run `npm run build` at the repository root to build all three sites into dist. Run `npm run preview` and open /the-april-wedding/. The standalone Olive build clears dist, so use the combined build for publication.

Edit pages/WeddingInvitation.tsx for the invitation, components/guest/BangaloreMap.tsx for destinations, components/guest/adviceExamples.ts for questions and components/guest/GuestReply.tsx for form behavior. The final typography rules are in type.css. The artwork, icons and Josefin Sans font files are in public/.

Local builds show the unavailable warning and send nothing by default. The Pages workflow passes the public Apps Script /exec URL as OLIVE_VERIFIED_SHEETS_URL on the Olive build step and checks that the bundle contains it. No Actions secret or repository variable is needed. Never put a spreadsheet ID, OAuth token or guest data here. Rotate the public endpoint by updating that step. To disable submissions, pause the script, remove the step's endpoint and its two checks, and rebuild.
