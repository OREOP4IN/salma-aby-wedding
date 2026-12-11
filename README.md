# Salma & Aby — Online Wedding Invitation

A compact, zero-scroll (`100dvh`), full-bleed slideshow wedding invitation for **Salma Amellia Nur'aini & Rayhan Aby Imtiyaz** (*Jumat, 1 Januari 2027* at **Sanggar De Batavia, Jakarta Selatan**).

Built with **Next.js 15 (App Router, `standalone`)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Google Sheets API v4** — containerized for **Google Cloud Run**.

---

## Original 3-Slide Design Preview

The screenshots below show the original design before the couple portrait and gallery pages were added.
### Desktop (`1440×900`)
<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/desktop-slide-1.jpg" alt="Desktop Slide 1 — Monogram Cover" width="100%" /><br />
      <sub><strong>Slide 1:</strong> Monogram Cover</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/desktop-slide-2.jpg" alt="Desktop Slide 2 — Couple & Families" width="100%" /><br />
      <sub><strong>Slide 2:</strong> Couple &amp; Families</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/desktop-slide-3.jpg" alt="Desktop Slide 3 — Event & Venue" width="100%" /><br />
      <sub><strong>Slide 3:</strong> Event, Venue &amp; QR</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>Mobile Preview (390×844)</strong> — click to expand</summary>
<br />
<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-slide-1.jpg" alt="Mobile Slide 1 — Monogram Cover" width="220" /><br />
      <sub><strong>Slide 1:</strong> Monogram Cover</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-slide-2.jpg" alt="Mobile Slide 2 — Couple & Families" width="220" /><br />
      <sub><strong>Slide 2:</strong> Couple &amp; Families</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-slide-3.jpg" alt="Mobile Slide 3 — Event & Venue" width="220" /><br />
      <sub><strong>Slide 3:</strong> Event, Venue &amp; QR</sub>
    </td>
  </tr>
</table>
</details>

---

## Features

- **Full-Bleed 4-Slide Experience (Zero Page Scroll):**
  1. **Slide 1 — Monogram Cover:** Giant crimson lily with **Sloop Script** `S` & `A` monogram, personalized guest greeting, and a 1-tap **Open Invitation** gate.
  2. **Slide 2 — Couple Portrait:** A framed couple portrait, full names, and family credits over the invitation's botanical styling.
  3. **Slide 3 — Photo Gallery:** An editorial three-photo collage in champagne frames.
  4. **Slide 4 — Event, Venue & QR:** Lush botanical framing, giant crimson lily with dead-center pollen, arched *"THE WEDDING OF / SALMA & ABY"*, conditional **Akad Nikah / Resepsi** layout per guest, venue details, and interactive Google Maps QR.
- **Multi-Guest UUID Routing (`/[uuid]`):**
  - Reads live guest data from the **`Guest List Master`** tab in Google Sheets (`No`, `Name`, `Side`, `Category`, `Event`, `Contacts`, `Tag`, `Pax`, `UUID`, `Hash`).
  - Handles URL-encoded UUIDs (e.g., `5Om%20Iwan%20%26%20Keluarga`) and query aliases (`/?to=<uuid>` / `/?id=<uuid>`).
  - Generates dynamic per-guest Open Graph / WhatsApp link preview metadata.
- **Live Attendance & RSVP Tracking:**
  - Pre-fills guest name, allowed seat quota (`Pax`), and invited session(s).
  - Writes `RSVP Status`, `Attending Pax`, `Attending Session`, `Message`, and `RSVP Updated At` directly back to `Guest List Master` via the Google Sheets API.
- **Bilingual (`ID` / `EN`) + Floating Action Dock:**
  - Instant Indonesian / English toggle.
  - Keyboard-safe modals/bottom-sheets for **RSVP**, **Venue / Maps / Calendar (`.ics` + Google Calendar)**, and **Draft-flagged Gift & Wishes**.

## Couple Photo Assets

The invitation includes visible placeholder artwork until you add your photos. Add your image files using these exact names:

| File | Recommended dimensions | Aspect ratio | Used on |
| --- | ---: | ---: | --- |
| `public/images/photos/couple-portrait.jpg` | 1200 × 1600 px | 3:4 portrait | Slide 2 |
| `public/images/photos/gallery-01.jpg` | 1200 × 1600 px | 3:4 portrait | Slide 3, large frame |
| `public/images/photos/gallery-02.jpg` | 1600 × 1200 px | 4:3 landscape | Slide 3 |
| `public/images/photos/gallery-03.jpg` | 1600 × 1200 px | 4:3 landscape | Slide 3 |

The JPGs currently contain labeled placeholder artwork. Replace those files in place with your photos; the layout uses `object-fit: cover`, so keep faces near the center to allow for responsive cropping. SVG fallback artwork is also available in `public/images/photos/placeholders/`.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, `output: "standalone"`), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS 3, Framer Motion, Lucide Icons
- **Typography (Self-Hosted via `next/font/local`):** Sloop Script, New Icon Serif Condensed, New Icon Serif, New Icon Script, Tenor Sans
- **Data & Auth:** `google-auth-library` + Google Sheets API v4 (GCP ADC / Service Account)
- **Containerization:** Multi-stage `node:20-alpine` Docker image (`PORT=8080`, non-root)

---

## How to Test Locally

### Prerequisites
- **Node.js 20+** and **npm**
- *(Optional for container testing)* **Docker Desktop**
- *(Optional for live RSVP write-back to Google Sheets)* **Google Cloud CLI (`gcloud`)** or a **GCP Service Account JSON** with Editor access to the sheet

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Default `.env.local` values:
```env
GOOGLE_SHEET_ID=1dlAkUqPwXhI30ihfyvFpslrnfZKZMqb5c7iGXNgbbW0
GOOGLE_SHEET_TAB="Guest List Master"
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DRAFT_FEATURES=true
```

> **Note on Google Sheets Auth during local testing:**
> - **Reading guests:** Works out-of-the-box locally (falls back to read-only public CSV if no GCP credentials are set yet).
> - **Writing RSVPs to Google Sheets:** Authenticate locally via `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/spreadsheets,https://www.googleapis.com/auth/cloud-platform` **or** set `GOOGLE_APPLICATION_CREDENTIALS` / `GOOGLE_SERVICE_ACCOUNT_JSON` in `.env.local`. Without credentials in dev mode, RSVP submissions succeed locally via a non-destructive dev fallback so you can test the full UI flow.

### 3. Start the Dev Server
```bash
npm run dev
```

Open your browser and test different guest routes:
- `http://localhost:3000/1Salma` — Known guest invited to **Akad Nikah & Resepsi**
- `http://localhost:3000/2Aby` — Known guest (1 Pax)
- `http://localhost:3000/5Om%20Iwan%20%26%20Keluarga` — Multi-person household (3 Pax, URL-encoded UUID)
- `http://localhost:3000/` — Generic fallback invitation (no UUID)

### 4. Local Verification Checklist
- **Responsive Zero-Scroll Check:** Test in DevTools across Mobile (`375×667`, `390×844`), iPad (`768×1024`, `1180×820`), and Laptop (`1280×720`, `1440×900`) — verify zero page scroll and centered lily pollen.
- **Navigation:** Confirm Slide 1 requires clicking **Buka Undangan / Open Invitation**, then test arrow keys (`←`/`→`), top progress bars, and mobile touch swipes across Slides 2–4.
- **Modals & i18n:** Toggle `ID`/`EN`, submit & edit an RSVP, test Google Maps / Copy Address / `.ics` download, and verify `DRAFT` badges on Gift & Wishes.
- **Typecheck & Production Build:**
  ```bash
  npm run typecheck && npm run build
  ```

---

## Testing the Docker Container Locally

Build and run the exact production container used for GCP Cloud Run:

```bash
docker build -t salma-aby-wedding .
docker run --rm -p 8080:8080 --env-file .env.local salma-aby-wedding
```

Then verify:
- App: `http://localhost:8080/1Salma`
- Health check: `http://localhost:8080/api/health` (should return `{"status":"ok",...}`)

---

## Deploying to GCP Cloud Run

See [DEPLOY_GCP.md](./DEPLOY_GCP.md) for full step-by-step instructions on enabling APIs, configuring a zero-key Cloud Run Service Account for Google Sheets access, and deploying with `gcloud run deploy`.
