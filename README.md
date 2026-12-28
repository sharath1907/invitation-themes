# The April Wedding

Run npm run build with the existing project dependencies, then npm run preview.
Open http://127.0.0.1:5192/the-april-wedding/ for Olive. Navy and Lotus are preview themes under navy/ and lotus/ with edit/ and share/ routes.

Edit source/olive for the homepage. The build creates dist from scratch, then adds Navy and Lotus using their sources and the artwork and icons in docs/navy and docs/lotus. Keep docs intact. Its historical HTML and docs/olive are not published.

GitHub Actions on main publishes dist. Only the Olive build uses OLIVE_VERIFIED_SHEETS_URL, the public submission endpoint. Leave it unset for local previews with submissions disabled. Keep response data, credentials and audio files out of Git. The external player URL lives in source/olive/pages/audioConfig.ts.
