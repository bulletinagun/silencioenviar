# silencioenviar

Send a short text note from one device to another nearby device using **near-ultrasonic sound** (18.0 to 19.0 kHz, almost silent to most ears).
No internet, no server, no accounts. The sound is the only thing that travels between the devices.

- Works offline after the first load.
- Messages: up to 150 characters, checked with a CRC-16 checksum. A bad or noisy note is thrown away and never shown.
- Speed: safe mode (default) is about 8 to 10 bytes per second. A 10-character note takes about 2 seconds. There is also an optional fast mode, about twice as fast (see below).
- Range: about 20 to 50 cm, speaker to microphone, in a normal room.

---

## 1. Open it on the MacBook (no internet needed)

1. Open the folder `silencioenviar`.
2. Double-click **`index.html`**. It opens in Chrome or Safari.
3. Keep the other files next to it (`manifest.json`, `sw.js`, `icon-*.png`, `apple-touch-icon.png`, and the `fonts` folder). The page still works without them, but it looks best with the `fonts` folder.

To try it on one Mac you need two browser windows (or a Mac plus the phone), one sending and one listening. Put the speaker near the microphone.

> Tip: a laptop often plays 18.5 kHz fine, but its microphone may not hear it well. Use **"Test this device"** to check both sides.

## 2. Put it online with GitHub Pages (free)

You need a GitHub account. Internet is needed only for this upload.

1. Go to <https://github.com> and sign in.
2. Click **+** (top right) > **New repository**.
3. Name it `silencioenviar`. Choose **Public**. Click **Create repository**.
4. On the next page click **uploading an existing file** (or **Add file > Upload files**).
5. Drag these into the page from your folder:
   - `index.html`
   - `manifest.json`
   - `sw.js`
   - `icon-192.png`, `icon-512.png`, `icon-1024.png`, `apple-touch-icon.png`
   - the whole `fonts` folder
6. Scroll down and click **Commit changes**.
7. Go to **Settings** (top of the repo) > **Pages** (left menu).
8. Under **Build and deployment**: Source = **Deploy from a branch**. Branch = **main**, folder = **/ (root)**. Click **Save**.
9. Wait 1 to 3 minutes. Reload the page. Your link appears at the top:
   `https://YOUR-NAME.github.io/silencioenviar/`

All the files must be in the same place (the top level of the repo). Do not put them inside another folder.

> If you see a hidden folder called `.cloud-attachments` or `.freebuff` in your project folder, leave it out. GitHub Pages does not need it.

## 3. Install it on the OnePlus 15R (Android Chrome)

1. Open your link `https://YOUR-NAME.github.io/silencioenviar/` in **Chrome**.
2. Wait until the page has fully loaded (this first load needs internet).
3. Tap the **three dots** menu (top right).
4. Tap **Add to Home screen** or **Install app**, then **Install**.
5. Open **silencioenviar** from your home screen. It opens like a normal app, with no browser bar.

After the first load and install, the app works **offline**. You can turn on airplane mode and it still works. Internet is needed only on the first open and install.

## 4. Use it

- **SEND** (coral button): type a note, set the volume (70% is a good start), pick a speed, tap **Send**. Hold the phone speaker 20 to 50 cm from the other device's microphone.
- **LISTEN** (teal button): pick the same speed, tap **Start listening**, then let the other device send. The note pops in with a green glow. Nothing is played on receive.
- **Speed: safe / fast**: the switch in both panels. Safe is the default every time the page opens. Both devices must use the same speed. If they do not match, the note is rejected and the normal fail box shows with a hint to switch speed. Fast sends a 150-character note in about 7 seconds instead of about 15, but it is less robust in a noisy room or at a distance. Use safe first; use fast only when both devices are close and quiet. The status line shows the chosen speed while sending and listening.
- **Test this device** always plays the safe-mode 18.5 kHz tone for 1 second and tells you if the mic hears it.
- A failed note shows **"Didn't catch that, try again."** with a big **Try again** button. Wrong text is never shown.
- The last 20 caught notes are kept on the device (in the browser's local storage).

## Good to know

- Use one device as sender and the other as listener at the same time? No. Use one sender and one listener.
- If the mic hears nothing: move closer, raise the volume, keep the room quiet, and try both directions (the other device may hear better).
- On the Mac, the browser may ask for microphone permission. Allow it.
- The microphone is used only while the Listen panel is active or while you run the test. Nothing is recorded or uploaded.
- iPhone: Safari works as a sender. If its mic does not hear 18.5 kHz, use the Android phone as the listener.
- If you later change `index.html`, open `sw.js` and change `VERSION = 'v2'` to `'v3'`, then upload both files again. That tells installed apps to fetch the new version.
- Opening `index.html` from disk (`file://`) never registers the service worker. The service worker is used only over https on GitHub Pages.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: HTML, CSS and JavaScript in one file |
| `manifest.json` | App name, colors and icons for the installed app |
| `sw.js` | Service worker that caches every file for offline use |
| `icon-192.png`, `icon-512.png`, `icon-1024.png` | App icons |
| `apple-touch-icon.png` | Home screen icon for Apple devices |
| `fonts/fredoka-latin.woff2` | Title and button font (SIL Open Font License) |
| `fonts/space-grotesk-latin.woff2` | Body font (SIL Open Font License) |

## How it works (in plain words)

Open `index.html` and look at the script near the bottom. The first part is the sound code, marked `Sound`. The second part is the page code: buttons, speaker, microphone and history.

**Tones.** A note in **safe mode** uses 4 fixed tones: 18125, 18375, 18625 and 18875 Hz. They are 250 Hz apart, so the mic can still tell them apart when room echo smears the sound. Each tone means 2 bits: 00, 01, 10 or 11. The band is fixed at 18.0 to 19.0 kHz for two reasons. First, almost nobody can hear sound that high, so the note stays quiet. Second, every copy of the app uses the same table, so your Mac and your phone can talk to each other without asking the internet anything.

**Fast mode.** Fast mode uses 8 tones, 250 Hz apart: 17625, 17875, 18125, 18375, 18625, 18875, 19125 and 19375 Hz. Each tone means 3 bits. One tone lasts 16 ms instead of 24 ms. So fast mode carries 3 bits every 16 ms, about 187 bits per second, and a 150-character note takes about 7 seconds instead of about 15. Both speeds read from one table in the code (`MODES`), so the tones, the timing and the start pattern cannot drift apart. Fast stays below 19.5 kHz because tests showed that the top of the band (19500 to 19750 Hz) failed too often with echo and noise. Fast mode is less robust than safe mode, so use it only when the devices are close and the room is quiet.

**Mixed speeds.** While listening, the page also runs a small helper listener for the other speed. It never shows text; it only notices when a note arrives at the other speed. Then the normal fail box shows and says which speed the other device used.

**Timing.** One safe-mode tone lasts 24 ms. That is long enough to ride over echo and short enough to stay near 10 bytes per second. A fast-mode tone lasts 16 ms. Every tone fades in and out over 2 ms, so there are no clicks. The mic code looks at the sound every 6 ms in safe mode (every 4 ms in fast mode) and asks: which tone is loudest? It judges the early part of each tone: 16 ms of the 24 ms in safe mode, 10 ms of the 16 ms in fast mode. Echo of the tone before arrives late, so less of it lands there.

**Speed of each mode.** Safe: 2 bits every 24 ms is about 83 bits per second before the frame parts are counted. A 10-character note takes about 2 seconds, a 150-character note about 15 seconds. Fast: 3 bits every 16 ms is about 187 bits per second before the frame parts are counted. A 10-character note takes about 1 second, a 150-character note about 7 seconds.

**Frame.** A note has four parts, one after the other:

1. Start pattern: 8 tones that flip between low and high, then 12 fixed tones. The listener does not know when a note begins. When it hears this exact pattern, it knows where the text starts and which 6 ms steps line up with the tones.
2. Length: the text size in bytes, written as 16 bits (8 tones). Text is turned into bytes with UTF-8, where a letter is 1 to 4 bytes.
3. Text: the UTF-8 bytes, 4 tones per byte in safe mode, or packed 3 bits per tone in fast mode (with a few zero bits at the very end).
4. Checksum: 2 bytes (8 tones in safe mode, 6 in fast mode) of CRC-16.

**Checksum.** CRC-16 is a short fingerprint of the length and the text bytes. The sender puts it at the end, and the listener makes the same fingerprint from what it heard. If one bit flipped because of noise, the two fingerprints do not match. The note is dropped and you see "Didn't catch that, try again." The app never shows text it could not check.

**Why it takes a moment.** 2 bits every 24 ms is about 83 bits per second before the frame parts are counted. A 10-character note takes about 2 seconds. A full 150-character note takes about 15 seconds in safe mode, and about 7 seconds in fast mode. note takes about 15 seconds.
