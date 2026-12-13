# Setup (one time)

## A. Put the app online (GitHub, 2 minutes)
1. Open https://github.com/trixy1234/coffee-pos/settings, scroll to the bottom, tap **Change visibility**, and pick **Public**.
2. Open https://github.com/trixy1234/coffee-pos/settings/pages. Under Branch, pick **main** and **/ (root)**, then tap **Save**.
3. Wait 2 minutes. The app is at **https://trixy1234.github.io/coffee-pos/**

## B. Make the Google Sheet (5 minutes, easiest on a computer)
1. Go to https://sheets.new and name the sheet "Coffee POS".
2. Click **Extensions > Apps Script**. Delete everything there and paste all of `Code.gs`.
3. On line 4, change `'1234'` to your own PIN (keep the quotes). Click **Save**.
4. Click **Deploy > New deployment**, click the gear icon, and pick **Web app**. Set Execute as: **Me** and Who has access: **Anyone**. Click **Deploy**.
5. Google asks for permission. Click **Allow**. If it says "Google hasn't verified this app", click **Advanced**, then **Go to project**.
6. Copy the **Web app URL**.

## C. On each phone or tablet
1. Open https://trixy1234.github.io/coffee-pos/ and paste the Web app URL and your PIN. Tap **Connect**.
2. For the next devices, it's faster to go to **Setup > Copy setup link** on the first device, send the link to yourself on WhatsApp, and open it on the new device.
3. Add the app to the home screen. On iPhone or iPad, in Safari, tap Share, then **Add to Home Screen**. On Android, in Chrome, tap the menu, then **Add to Home screen** (or **Install app**).
4. On the first device, tap **Load a starter menu**. Then go to Setup and type your real prices and costs.
