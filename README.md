# PR & Prep

Mobile-first PWA for Paul & Ryan. No build step, no dependencies. Data is stored in each phone's localStorage.

## Run it locally
```
cd pr-prep
python3 -m http.server 8080
```
Open http://localhost:8080 on the computer. On a phone on the same Wi-Fi use http://<your-Mac-IP>:8080
(find the IP with `ipconfig getifaddr en0`). Add to Home Screen works over plain http on the LAN,
but offline caching (service worker) only activates on https or localhost.

## Deploy to a private URL (recommended, gives https + offline)
Drag the `pr-prep` folder onto https://app.netlify.com/drop (or use Cloudflare Pages / Vercel).
You get a random hard-to-guess URL. Send it to Ryan.

## Add to Home Screen
**iPhone (Safari only):** open the URL > Share button > *Add to Home Screen* > Add.
**Android (Chrome):** open the URL > menu (three dots) > *Add to Home screen* / *Install app*.

## Notes
- Each phone keeps its own data (and the Home Screen app is separate from Safari's copy, so set up after installing).
  Supps tab > Backup lets you copy/paste data between devices.
- Reminders only fire while the app is open (iOS limitation for web apps).
- Creatine stock starts at 588 servings (2 x 294). Edit any stock by tapping its number.
