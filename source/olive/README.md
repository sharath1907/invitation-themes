# Olive • 5202

From the repository root with the existing dependencies, run `node source/olive/build.mjs`. This replaces only docs/olive. The top-level build.mjs builds Navy and Lotus separately. Run `node preview.mjs` and open /invitation-themes/olive/ on that local server.

Edit pages/WeddingInvitation.tsx for the invitation, components/guest/BangaloreMap.tsx for destinations, components/guest/adviceExamples.ts for questions and components/guest/GuestReply.tsx for form behavior. The final typography rules are in type.css. The artwork, icons and Josefin Sans font files are in public/.

The Pages build uses mode pages, shows submission warnings and stops before creating a response or calling a server. The editable component retains the original server flow only for an explicit backend mode with a separately hosted backend. No backend or guest records are included. The static preview uses isolated browser storage keys.
