# Deploying Salma & Aby Wedding Invitation to GCP Cloud Run

This app is configured with Next.js `output: "standalone"` and a multi-stage `Dockerfile` tailored for **Google Cloud Run** (`PORT=8080`, non-root Node 20 Alpine runner, `/api/health` readiness endpoint).

## 1. Google Sheets API Permissions (Zero-Key Production Auth)

When deployed on Cloud Run, the app uses **Application Default Credentials (ADC)** from the attached GCP Service Account—no JSON key files need to be committed or baked into the container.

1. Enable the **Google Sheets API** in your GCP project:
   ```bash
   gcloud services enable sheets.googleapis.com run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
   ```
2. Create a dedicated Service Account for Cloud Run:
   ```bash
   gcloud iam service-accounts create wedsite-runner \
     --display-name="Salma & Aby Wedding Invitation"
   ```
3. Open your Google Sheet (`1dlAkUqPwXhI30ihfyvFpslrnfZKZMqb5c7iGXNgbbW0`) → **Share** → grant **Editor** access to:
   `wedsite-runner@<YOUR_GCP_PROJECT_ID>.iam.gserviceaccount.com`

> **How Attendance Tracking Works:**
> On the first RSVP submission, the server automatically creates columns `RSVP Status`, `Attending Pax`, `Attending Session`, `Message`, and `RSVP Updated At` in `Guest List Master` (starting at column `K`) and updates each guest's row matched by `UUID`.

## 2. Local Development With Live Sheet Write-Back

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Either run `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/spreadsheets,https://www.googleapis.com/auth/cloud-platform`, **or** set `GOOGLE_SERVICE_ACCOUNT_JSON` / `GOOGLE_APPLICATION_CREDENTIALS` in `.env.local`.
3. Start the dev server:
   ```bash
   npm run dev
   ```

## 3. Build & Deploy to Cloud Run

```bash
export PROJECT_ID="<YOUR_GCP_PROJECT_ID>"
export REGION="asia-southeast2" # Jakarta

gcloud run deploy salma-aby-wedding \
  --source . \
  --region "$REGION" \
  --allow-unauthenticated \
  --service-account "wedsite-runner@${PROJECT_ID}.iam.gserviceaccount.com" \
  --set-env-vars "GOOGLE_SHEET_ID=1dlAkUqPwXhI30ihfyvFpslrnfZKZMqb5c7iGXNgbbW0,GOOGLE_SHEET_TAB=Guest List Master,NEXT_PUBLIC_DRAFT_FEATURES=true"
```

When Gift & Wishes are finalized, change `NEXT_PUBLIC_DRAFT_FEATURES=false` to remove the `DRAFT` badges.
