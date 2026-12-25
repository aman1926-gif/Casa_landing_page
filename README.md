# Casa Dreamville – Landing Page

Plain HTML, CSS and JavaScript. No frameworks, no build step, no outside services.

## Folder structure

Everything is in ONE folder – no sub-folders:

- `index.html` – the page (10 sections)
- `styles.css` – colours, fonts, layout
- `main.js` – plan tabs, unit filter, image viewer, EMI calculator, enquiry form
- images: `day-view.jpg`, `dawn-view.jpg`, `night-view.jpg`, `bird-view.jpg`, `pool.jpg`,
  `kids-play.jpg`, `floor-plan-3d.jpg`, `floor-plan.jpg`, `site-plan.jpg`,
  `casa-dreamville-logo.png`, `developers.png`
- videos: `teaser-1.mp4`, `teaser-2.mp4`, `teaser-3.mp4` (720p web copies of your teasers) and their cover images `teaser-1-poster.jpg`, `teaser-2-poster.jpg`, `teaser-3-poster.jpg`
- `casa-dreamville-brochure.pdf` – the brochure visitors download (a lighter 7 MB copy of the July 22 brochure)
- fonts: `.woff2` files (Manrope, Playfair Display, DM Sans)

Keep all files together in the same folder when you upload or move the site.

## How to run

VS Code → right-click `index.html` → **Open with Live Server** (or double-click `index.html`).
To put it online: drag the folder onto https://app.netlify.com/drop

## Sections

1. Hero – 20-second clip from Teaser 1 (`hero-video.mp4`, cover image `hero-video-poster.jpg`) playing silently on loop, with a "Play with sound" button; call button, site-visit button, RERA number
   + Quick Enquiry – short form (name, phone, looking for) right below the hero, emailed via Web3Forms
2. About – 117 homes, G+6, 1/2/3 BHK, RERA, bird's-eye view
3. 1, 2 & 3 BHK cards – carpet / built-up / super built-up area ranges
4. Floor plans – 3D floor plan, 1st–6th floor plan, site plan (tap to enlarge) + link to the unit sizes
5. Amenities – swimming pool, kids' play area + 12 amenities
6. Gallery – day, dawn, night, bird's-eye, pool (tap to enlarge)
   + Videos – the three teasers in one player; tap a teaser to switch
7. Location – site address, directions, key distances
8. Specifications + EMI calculator
   (Unit sizes – table of all flats A–V with 1/2/3 BHK filter – sits after Developers, just before Contact)
9. Developers – PR Realty, Anand Mangal Group, Samriddhi Group, past projects, CREDAI North Bengal
10. Contact – enquiry form, WhatsApp, both phone numbers, email, RERA, disclaimer

## Where the content came from

- Brochure (July 22) – renders, specifications, distances, site plan, floor plan, developers, contacts
- Leaflet (Nov 2026) – unit table (used where it differs from the brochure, e.g. flat T = 3 BHK),
  amenities list, RERA number WBRERA/P/JAL/2023/000516
- Swimming pool and kids' play area renders – supplied hi-res files

Prices and possession date are not in the brochure/leaflet, so the page says "Get the price list"
instead of showing a price.

## Enquiry forms – all emailed through Web3Forms

All three forms (Quick Enquiry, Brochure download, Contact) use the Casa Dreamville
Web3Forms key `f7c36e38-4b61-4cdc-b292-d997554840b0`, so every lead goes to the Casa inbox.
Subjects: "quick enquiry", "brochure download" and "New Casa Dreamville enquiry".
In `main.js` the key is set in `WEB3FORMS_KEY` (contact form), `BROCHURE_WEB3FORMS_KEY` and `QUICK_WEB3FORMS_KEY`.

The WhatsApp buttons still open a chat with 98000 10055. If a different number is used, change
`WHATSAPP_NUMBER` at the top of `main.js` and the two `wa.me/919800010055` links in `index.html`.

## Brochure download

The "Download Brochure" buttons (in the hero and the contact section) open a short form:
name, phone, email and "Interested in". When it is sent, the details are emailed through
Web3Forms (Casa key) and the brochure downloads.
If the email can't be sent, the brochure does not download and the visitor is asked to try
again or call 98000 10055.

To send these leads to a different inbox, change `BROCHURE_WEB3FORMS_KEY` near the end of `main.js`.
To swap the brochure, replace `casa-dreamville-brochure.pdf` with a new file of the same name.

## Quick Enquiry (below the hero)

Name + phone + "Looking for". Sent through Web3Forms with the Casa key
(`QUICK_WEB3FORMS_KEY` at the end of `main.js`). Subject: "Casa Dreamville – quick enquiry – [name]".
