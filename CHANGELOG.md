# Changelog

## 2.12.0 - 2026-12-29

- The radar figures glide after the scrolling, so a flick on a phone no longer makes them leap. They also no longer shift when the address bar hides.
- The radar images are moved and scaled by the graphics card instead of being drawn again for every frame, at the same resolution.
- The steps of the Clutter Simulator page are closer together, and evenly spaced beside the figure.
- Scrolling over the map of Zip Viz zooms it. Its buttons are on the map, at the bottom left.
- The `/theme` command has a sun and a moon with a knob that slides between them, and the button in the footer turns from one into the other.
- The Explore button is a little wider.
- The strong verdict of the Password Generator is only "Strong."
- The link previews of QR-FI and the Password Generator show how the pages look now. `npm run previews` makes them, and the `scripts` folder is gone.

## 2.11.0 - 2026-12-28

- The header stays at the top while the page scrolls, over a soft blur. The radar figures stop below it, and it scrolls away on phones held sideways.
- The header is one row on phones too, with only the greeting and the search. LinkedIn, GitHub and the theme are in the search and the footer.
- The search is called Explore. It groups pages and commands, shows whole descriptions, and has one `/theme` command that shows which mode is on.
- The search finds the sections of the Clutter Simulator page, such as "How it works".
- The Clutter Simulator page spells out SHARAD, MRO, LRS and ARES.
- Zip Viz starts with what it does. The sources of its data are below the map.
- The WiFi card follows light and dark mode, and still prints black on white.
- QR-FI says when a password is too short for WPA.
- The strength of a password is a colored verdict above its crack times, in place of four blocks. Strong now starts at 100 bits, which takes 16 characters of every type.
- The characters of a password have new colors, apart from those of its strength.
- The math of a password goes step by step, with its own numbers, like the method of the Clutter Simulator.
- The arrow keys no longer move the zip code map. Dragging and searching do.
- The slider between radar images shows in the high contrast mode of Windows.

## 2.10.0 - 2026-12-28

- A search opens with ⌘K or Ctrl+K. It replaces the Projects menu, and runs commands such as `/dark` and `/email`.
- QR-FI makes a card that prints as a folded stand, in place of a plain code to download.
- The titles of all pages have one size, and type themselves out.
- WebKit is tested in the container of Playwright, because Mac machines at GitHub can take too long to start.

## 2.9.0 - 2026-12-28

- The Clutter Simulator page shows the whole radar images to compare, with the ruler below them.
- Each step of its method has its formula and numbers next to it, and the page says why the ground becomes triangles.
- In wide windows, the timeline of the steps lies over the left side of the figure, which leaves more room for the radar images.
- The word "Scroll" under the first image is gone. It looked like a button but did nothing.
- The page no longer jumps by a line while a heading that wraps is typed.

## 2.8.0 - 2026-12-28

- In wide windows, the steps of the Clutter Simulator page scroll beside a figure as tall as the window, with an upright progress line.

## 2.7.0 - 2026-12-28

- The combined radar images stay gray, and only the echoes that the surface explains turn orange. The blue of the others looked like a finding, but only meant "not explained".
- The streak in the ice cap of Mars is traced to its source, the wall of a trough 38 km to the left of the track.

## 2.6.0 - 2026-12-28

- A page that cannot be downloaded says so and offers to reload. Before, the whole site went blank.
- Zip Viz appears before its map has loaded, and its zip codes are a third smaller to download.
- The arrow keys move the zoomed map.
- Screen readers announce a new password and a change of its strength.
- Each project has its own link preview image, and Clutter Simulator says what it is for.
- Search engines get a sitemap.
- Each browser is tested in its own job, and the live site is tested after every deploy.

## 2.5.1 - 2026-12-16

- The Clutter Simulator page says why buried layers matter, and its diagram names nadir and off-nadir.
- The scan line at the top of that page fades out softly.
- The typing cursor stays next to the last letter of a heading that wraps.

## 2.5.0 - 2026-12-16

- New page about the Clutter Simulator, with real radar images of Mars, the Moon and Earth that change as you scroll.
- A slider compares what the radar recorded, what the surface alone returns, and the two combined.
- Headings and commands are typed, and numbers roll into place, unless the visitor prefers reduced motion.
- A click on a rail or a slider glides to its place.
- The home page shows its four projects in two columns.

## 2.4.0 - 2026-12-14

- The header prompt is now `>`, and the projects menu shows an icon and description for each project.
- Color marks the dos and don'ts on the home page.
- A commit hook runs the type, lint and formatting checks.
- Tailwind classes are sorted automatically, and lint covers more rules.
- Accessibility tests cover the open menu, search results, a generated QR code and the "page not found" page.

## 2.3.0 - 2026-12-14

- Dependencies update themselves twice a month if all tests pass.
- Unknown addresses show a terminal style "page not found".
- Icon buttons have tooltips and the password generator has a strength bar.
- Shorter, corrected WiFi QR code instructions. Android does not support quoted names.
- New favicon.
- Quick clicks on the map's zoom buttons all count.

## 2.2.0 - 2026-12-14

- Pages have real addresses such as `/qr-fi`, each with its own link preview. Old `/#/` links still work.
- The greeting looks and types like a terminal prompt.
- WiFi QR codes are dotted again, follow the theme, support hidden networks and can be downloaded.
- Zip Viz draws on a canvas, so zooming is smooth, and shows state borders.
- Controls are larger on touch screens, and tests also run as an iPhone and a Pixel.

## 2.1.0 - 2026-12-14

- New home page about reading AI output before you send it.
- Zip Viz zooms, pans and looks up the dot you click.
- The password page colors each character type and estimates cracking time from published benchmarks.
- Links to other sites open in a new tab.
- Corrected the French, Polish, German and Hebrew greetings.

## 2.0.0 - 2026-12-14

- Rebuilt with Vite, TypeScript, Tailwind CSS and shadcn/ui.
- Passwords come from a cryptographically secure random number generator.
- WiFi QR codes escape special characters and support open networks.
- Functional and accessibility tests run before every deploy.
- Removed the SGOMS page and unused dependencies.

## 1.1.0 - 2024-07-12

- Added the password generator.
- Cleaned up the navigation bar, fonts and dependencies.

## 1.0.0 - 2024-04-24

- First release.
