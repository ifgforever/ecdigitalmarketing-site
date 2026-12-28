# EC Digital Marketing: site redesign (draft)

Draft redesign for the owner's review. Not the live site.

It keeps the idea of the current site: the same eight services, slogans, colors and headline font. It uses plain
HTML, CSS and JavaScript, so it loads fast and needs no builder or plugins.

## What is in this folder

- `site/` is the website: Home, Services, Blog, Contact, and a page for each of the six December 2026 posts, at
  the same addresses as today. It has one stylesheet (`styles.css`), `script.js`, the homepage scripts
  (`flight.js`, `services.js`, `officer.js` and `vortex.js`), the character art (`flight-officer.webp`), the portrait collage (`elias.webp`),
  `sitemap.xml` and `robots.txt`.
- `docs/index.html` is a preview of the whole site in one file. It opens in a browser at
  https://ifgforever.github.io/ecdigitalmarketing-site/ and is marked as a preview, not the live site.
- `build.py` rewrites the pages in `site/` from one place. It is optional: the files in `site/` are complete.

## What is new

- The homepage flies through three captions. Use the pause button or select a caption to read at your own
  pace. The flight starts paused with reduced motion enabled and stops rendering when offscreen. Without
  JavaScript the three captions appear together. Edit the stops in `home()` in `build.py`, the scene in
  `site/flight.js` and the layout in `site/styles.css`. Run `python3 -I build.py` to refresh both versions.
- Below the flight, select a service by clicking, using the dial, dragging, swiping, scrolling over the reel,
  or pressing Up/Down, Home or End with a service focused. The reel stops on the selected service.
  The full list remains available through "See all services" or without JavaScript. The selector and audit
  share the orbital backdrop on the homepage. Their text and links come from `build.py`.
- At `/#free-audit`, the alien presents the free audit and phone number in turn. Hover or focus to hold
  one choice, or pause the animation. The two links work with motion off and without JavaScript. Edit
  the offer copy in `audit_offer()` in `build.py`. The character's arm and head positions in `site/officer.js`
  use the 1250 × 625 artwork. The build embeds that WebP in the one-file preview.
- At `/#about`, three AI-styled portraits based on Elías's Facebook photos introduce him after the audit.
  The skyline, Earth and tunnel scenes are illustrative. The layout uses one WebP with three equal columns.
  On small screens, the middle portrait sits above the other two. The preview embeds the same file.
- A swirling energy vortex closes the homepage below the portraits. The pause button stops the motion.
  It starts still with reduced motion enabled and animates only in view. The six posts remain at `/blog/`.
- Services is in the menu on every page.
- The free audit is the main button on every page.
- The eight services are grouped in four pairs and written in plain words.
- Headings are in order, every field has a label, and the text colors were checked for contrast. This was not a
  full accessibility audit.
- No stock images, so the pages are small.

## What the owner needs to add

1. The logo file. The header shows the name in text until then (see the comment in the header of each page).
2. Feedback on the portrait collage and the spelling of his name.
3. The text of the six blog posts, pasted from the current site into the yellow placeholders.
4. A yes or no on "Chicago small businesses" on the home page.

## Not included

- An email sign-up box. It needs an email tool.
- A form that sends from the page. This one opens the visitor's email app with the message filled in. Point it
  at a form service or the host's mail script to send messages from the page.
- The two short posts from May 2024. Carry them over, or redirect them to `/blog/`.

## Going live

1. Upload everything inside `site/` to the web host. On Hostinger the website builder cannot import files, so
   add an "Empty PHP/HTML website" for the domain in hPanel and upload with File Manager.
2. Remove the `noindex` line from the head of each page. It is marked DRAFT.
3. Try the call, text and email links on a phone.
4. Submit `sitemap.xml` again in Google Search Console.

To run it on a computer: `python3 -m http.server 8080 --directory site`, then open `localhost:8080`.
