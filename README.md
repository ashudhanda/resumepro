# ResumePro 📄

Create professional resumes easily — build modern resumes in minutes with **live preview** and one-click **PDF download**.

🔗 **Live demo:** https://ashudhanda.github.io/resumepro/

## ✨ Features

- **Resume Builder form** — name, job role, email, phone, location, about me, education, experience, skills
- **Live preview** — the resume updates on the right side as you type; values are trimmed like validation does (a field with only spaces shows the placeholder), and line breaks typed into About Me / Experience are kept in the preview and the printed PDF. The preview also syncs once on page load and again right before printing, so values restored or autofilled by the browser (which may not fire typing events) still show up in the preview and the PDF; the preview, phone cleanup and error clearing also follow `change` events, so an autofill that never fires a typing event still syncs
- **Validation** — inline error messages for required fields (valid email, 10-digit phone, etc.)
- **Download as PDF** — export your finished resume (opens the browser print dialog, so choose "Save as PDF" as the destination); the document title is set to "<Your Name> — Resume" for the print, so the saved PDF is named after you instead of the site, and restored afterwards
- **Print-ready** — the print stylesheet hides the nav, form, contact and about sections and formats just the resume for A4 (15mm margins); the resume name stays visible in print, section headings and the name/role/contact block are kept with the text they introduce instead of being orphaned at a page bottom, and the skill tags keep their pill tint on paper, and the footer copyright year updates itself every January
- **Contact form** — powered by EmailJS; the Send button shows a disabled state while a message is sending, the send result appears as an inline status message under the button (announced to screen readers) instead of a popup, and the form still works with a clear message if the EmailJS CDN fails to load. A send that stalls is cut off after 15 seconds so the button never stays disabled forever, and the status line says the message may still go through instead of inviting an immediate resend; a previous send's status also clears as soon as a new attempt starts, so it never sits above fresh validation errors, and even an immediate EmailJS failure re-enables the button with a clear status message. If EmailJS itself fails to initialise, the builder, preview and PDF download still work — only sending reports the service as unavailable. Anything typed while a message is sending is kept when the send succeeds (only the fields that were actually sent are cleared), the last send's status line clears as soon as you start typing the next message, and coming back via the browser back button mid-send hands the Send button back instead of leaving it stuck disabled
- **Field length caps** — every field has a maximum length (name/role 100, email 254, location 120, about me 1000, education 500, experience 2000, skills 500; on the contact form, name 100, email 254, message 2000) so long input can't break the preview or the printed PDF; the phone field is the exception — it has no cap on purpose, because the browser would truncate a paste before the script can strip a "+91" or trunk-zero prefix
- **Keyboard friendly** — press Enter in any field to submit the builder or the contact section (Enter inside a text area still adds a new line; Ctrl/Cmd/Alt+Enter and Enter confirming an IME composition do not submit)
- **Social preview** — `og-image.png` (1200×630) is used for Open Graph / Twitter link cards
- **Search engines** — `robots.txt` and `sitemap.xml` are published for the single-page site, and the page carries schema.org `WebApplication` structured data
- **Below-fold images** — the mentor and team photos and social icons load lazily (`loading="lazy"`) so they don't block first paint
- **Long text wraps** — a pasted email, URL or unbroken skill wraps inside the preview instead of overflowing it

## ✅ Validation rules

Every field in the builder is required. On Download PDF the form checks:

- **Name, role, location, about me, education, experience, skills** — must not be empty
- **Email** — must look like `name@example.com`: at most 64 characters before the `@` (254 overall) using only letters, digits and the usual punctuation (no brackets, commas or quotes), domain parts of at most 63 characters made of letters/digits with hyphens only in the middle, and an ending of at least two letters
- **Phone** — exactly 10 digits; the field only accepts digits, so pasted text is cleaned up automatically (pasting "+91 98765 43210", "+91 098765 43210", "0091 98765 43210", "09876543210" or "091 98765 43210" keeps just the 10-digit number, and cleaning the field up never throws the caret to the end while you edit a digit in the middle)
- **Skills** — comma-separated (semicolons work too); the same skill typed twice (even with different capitalisation, spacing, or accented letters typed in a different Unicode form) shows up once in the preview; a field with only separators counts as empty

Errors appear under the field, the field gets a red border and `aria-invalid="true"` (removed once it passes), and focus moves to the first field that failed. As you edit a flagged field, its error clears the moment the new value passes — you do not have to submit again to see it go, and fields are never flagged before the first submit attempt. The contact form checks name, a valid email, and a non-empty message the same way.

## ♿ Accessibility

- **Skip link** — keyboard users can jump straight to the resume builder; it stays pinned to the screen when focused even after scrolling, and fields/buttons keep clear of the sticky navbar when focus scrolls them into view
- **Live error messages** — validation errors are announced via `aria-live="polite"`, and focus moves to the first field that failed. An error's text only exists in the page while that error is showing, so a valid field is never described to a screen reader with a stale "is required" message
- **Visible focus** — links, buttons and fields get a clear outline on keyboard focus (`:focus-visible`)
- **Forced colours** — in Windows forced-colors mode the skill tags, invalid fields and buttons keep a system-colour edge instead of relying on backgrounds the mode strips away, and keyboard focus gets a system `Highlight` ring
- **Skill list** — preview skill tags carry list/listitem semantics so screen readers read them as separate skills, not one run-together word
- **Reduced motion** — smooth scrolling, transitions/animations and the social-icon zoom are disabled when the OS asks for it
- **Single h1** — the page has one top-level heading; the resume preview name is an h2
- **No-JS notice** — a `<noscript>` message explains the builder needs JavaScript
- **Scroll-spy** — the nav link for the section in view is marked with `aria-current="location"` (and styled as the current page)
- **New-tab links** — every link that opens a new tab (mentor profile, social icons) says so in its accessible name, and the mentor's "Visit Profile" link names whose profile it opens
- **Mobile form fields** — inputs use 16px text so iOS Safari does not zoom the page when a field is tapped, and the hero button's keyboard focus ring stays visible on the green background
- **Missing-node safe** — if a button or field id is renamed or removed, the script skips that handler instead of throwing and killing the rest of the page

## 📁 Project structure

- `index.html` — page markup: builder form, live preview, contact and about sections
- `style.css` — all styling, including the A4 print stylesheet
- `script.js` — live preview, validation, phone cleanup, PDF via print, EmailJS contact form
- `favicon.svg` — site icon
- `og-image.png` — 1200×630 social preview image
- `teacher.png` — mentor photo, sized to 440px (displayed at 220px)
- `ashu.png`, `shinu.png` — team photos
- `robots.txt`, `sitemap.xml` — search-engine files for the single-page site

## 🛠 Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- [EmailJS](https://www.emailjs.com/) for the contact form

## 🚀 Run locally

```bash
git clone https://github.com/ashudhanda/resumepro.git
cd resumepro
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

Opening `index.html` directly also works for the builder, but serving the directory is the reliable way to test everything. The contact form needs an internet connection either way, because EmailJS loads from a CDN.

## 👥 Team

Built by **Ashu** and **Deepansh**, under the guidance of **Dr. Abhishek Thakur**.
