# Akari Atlas: free, live travel companion

Static PWA (GitHub Pages) + optional free Google Apps Script backend.

## Live data sources (all free)
| Feature | Source | Key needed? |
|---|---|---|
| Animated weather + spoken announcements | Open-Meteo | No |
| Search-as-you-type (any place in Taiwan) | Photon / OpenStreetMap | No |
| Nearby cafés, food, Gundam/TCG/toy shops, gifts, tees, parks, bike rental, stations | Overpass / OpenStreetMap | No |
| Map | Leaflet + OpenStreetMap tiles | No |
| TWD→PHP rate (refreshes every 6 h) | open.er-api.com | No |
| Live TRA train boards + YouBike availability | Taiwan MOTC **TDX**, via your Apps Script | Free TDX account |
| Sync between both phones, data kept forever | Your Google Sheet, via Apps Script | No |

## 1. Put the app online (GitHub Pages)
1. Open github.com/naekitakadoportfolio/naekitakadoportfolio.github.io
2. **Add file → Upload files**. Create a folder `taiwan/` and upload every file here **except** `Code.gs` and `README.md`.
3. Commit. After about a minute the app is live at **https://naekitakadoportfolio.github.io/taiwan/**

## 2. Backend (sync + live transit): about 5 minutes
1. sheets.new → name it "Taiwan Trip Data" → **Extensions → Apps Script**.
2. Paste `Code.gs` → Save.
3. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy, authorize, then copy the `/exec` URL.
4. In the app: **Docs → Sync & settings** → paste the URL → **Create trip**.
5. Tap **Copy invite link** and send it to your travel companion. They open it once on their phone.

Your data lives in the `trips` tab of your Sheet. Nothing is deleted unless you delete the row.

## 3. Live trains & YouBike (optional, free)
1. Register at https://tdx.transportdata.tw (approval can take a few days).
2. Member center → API key → copy the Client ID and Secret.
3. Apps Script → ⚙️ Project Settings → Script properties: `TDX_ID`, `TDX_SECRET`.

## 4. Install on iPhone
Open the link in Safari → Share → **Add to Home Screen**. It opens full screen, works offline for saved data, and keeps your data.

Privacy: the repo is public, so booking numbers, PINs and income notes are typed into the app (Docs → My bookings) and stored only on your phone and in your Sheet.

## 5. Gmail booking sync that stays connected until the trip ends (optional)
Users connect Gmail once; Akari keeps finding new flights & stays until 2 days after the trip's last day, then disconnects by itself.
1. Google Cloud Console → **APIs & Services → Credentials** → your OAuth **Web application** client (the one the app already uses) → copy its **Client secret**.
   - Authorized JavaScript origins must include `https://akariatlas.github.io`.
2. **OAuth consent screen**: scope `.../auth/gmail.readonly`; while the app is in *Testing*, add each person (up to 100) under **Test users**.
   - In Testing mode Google expires these grants after **7 days**, so people reconnect weekly until the app is verified (Gmail is a restricted scope: verification includes a security assessment).
3. Apps Script → ⚙️ **Project Settings → Script properties**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
4. Paste the new `Code.gs`, **Deploy → Manage deployments → Edit → New version** (keeps the same /exec URL).
5. In the editor, run **setupGmailCleanup** once (authorize) — it adds a daily job that revokes and deletes ended links.

Tokens sit in a hidden `gmail` tab, encrypted with a key kept in Script Properties (`GM_KEY`, created automatically). Only the phone that linked holds the id+secret needed to use it.
