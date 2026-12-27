# Invitation themes

Two editable static wedding previews for the GitHub Pages project named `invitation-themes`.

| Theme | Editable files | Site and original image assets | Project path |
| --- | --- | --- | --- |
| Navy and off-white, based on v7 | `source/navy/` | `docs/navy/` | `/invitation-themes/navy/` |
| Lotus Paper, based on v8 | `source/lotus/` | `docs/lotus/` | `/invitation-themes/lotus/` |

The project root redirects to Navy. Append `edit/` for the artwork picker or `share/` for the invitation link builder. Links containing names should only be shared with their intended recipients. The preview itself is public once published.

## Viewing a checkout

Use Node.js 22.12 or newer. From the repository root, run `node preview.mjs`. This uses the included static output and needs no installed packages. Open these local paths in your browser.

- http://127.0.0.1:5192/invitation-themes/navy/
- http://127.0.0.1:5192/invitation-themes/lotus/

## Editing

From another laptop, clone the repository and open its folder.

```sh
git clone https://github.com/sharath1907/invitation-themes.git
cd invitation-themes
```

For source work, use npm with the dependencies in `package.json`. Install with `npm install` on your development machine. Run `npm run build` after edits, then `npm run preview` to check both sites. Keep node_modules local. The build type-checks both code trees and writes the Pages files for each theme. No API keys or environment files are required.

- Events, directions and navigation are in each theme’s `src/pages/WeddingInvitation.tsx`. The adjoining CSS files control layout and artwork. Theme defaults are in `inviteThemes.ts`.
- The map, responses and prompts are in `src/components/guest/`.
- Keep the artwork in each theme’s `docs/<theme>/img/` directory. The builder uses these files as inputs. It also uses the icons next to them. Do not clear the docs folder before a build.
- The static copies show an unavailable notice before both forms. Form submission is blocked locally. Nothing is delivered or recorded as an RSVP or a note. The advice draft can remain in the tab during navigation. A separate working backend would be needed to accept replies.
- For branch-based GitHub Pages, use the main branch and the /docs folder. The build is included. No Actions workflow or access token is needed for the site itself.

The two sources are separate so edits to one invitation can be reviewed independently. Keep published files in sync with the sources when committing changes. See THIRD-PARTY-NOTICES.txt for third-party licenses.
