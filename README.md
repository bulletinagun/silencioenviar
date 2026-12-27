# silencioenviar

Send a short text note from one device to another nearby device using **near-ultrasonic sound** (18.0 to 19.0 kHz, almost silent to most ears).
No internet, no server, no accounts. The sound is the only thing that travels between the devices.

- Works offline after the first load.
- Messages: up to 150 characters. Reed-Solomon error correction fixes a few wrong tones, and a CRC-16 checksum is the final check. A bad note is thrown away and never shown.
- Speed: safe mode (default) uses 48 ms tones. A 10-character note takes about 5 seconds. There is also an optional fast mode, about four times faster (see below).
- Range: about 20 to 50 cm, speaker to microphone, in a normal room.

---

## 1. Open it

1. Open the folder `silencioenviar`.
2. Double-click **`index.html`**. It opens in a web browser.
3. Keep the other files next to it (`manifest.json`, `sw.js`, `icon-*.png`, `apple-touch-icon.png`, and the `fonts` folder). The page still works without them, but it looks best with the `fonts` folder.

A test on one computer needs two browser windows, or a computer plus a second device: one sending and one listening. Put the speaker near the microphone.

> Tip: a laptop often plays 18.5 kHz fine, but its microphone may not hear it well. Use **"Test this device"** to check both sides.

## 2. Put it online

The files can go on any static web host: upload `index.html`, `manifest.json`, `sw.js`, the icons and the `fonts` folder together, in the same place. No server code runs.

## 3. Use it

- **SEND** (coral button): type a note, pick a speed, tap **Send**. Every note plays at the same fixed level. Hold the phone speaker 20 to 50 cm from the other device's microphone.
- **LISTEN** (teal button): pick the same speed, tap **Start listening**, then let the other device send. The note pops in with a green glow and stays in the panel after listening stops, until a new listen starts or a new note arrives. Nothing is played on receive.
- **Panels:** tap the active **SEND** or **LISTEN** button again to fold its panel shut. Tap the other button to switch.
- **Speed: safe / fast**: the switch in both panels. Safe is the default every time the page opens. Two devices must use the same speed. If they do not match, the note is rejected and the normal fail box shows with a hint to switch speed. Fast sends a 150-character note in about 9 seconds instead of about 38, but it is less reliable in a noisy room or at a distance. Use safe first; use fast only when both devices are close and quiet. The status line shows the chosen speed while sending and listening.
- **Test this device** always plays the safe-mode 18.5 kHz tone for 1 second and reports if the mic hears it.
- A failed note shows **"Didn't catch that, try again."** with a big **Try again** button. Wrong text is never shown.
- **Caught notes:** the last 20 notes stay on the device (in the browser's local storage), newest first. The header shows the count, like **3 of 20**. Each note has a small **×** to remove just that note. **Clear all** removes every note. Removed notes fade and slide out.

## Good to know

- One sender and one listener only. Do not use one device as sender and listener at the same time.
- If the mic hears nothing: move closer, keep the room quiet, and try both directions (the other device may hear better).
- The browser may ask for microphone permission. Allow it.
- The microphone is used only while the Listen panel is active or while the test runs. Nothing is recorded or uploaded.
- After a change to `index.html`, open `sw.js` and change `VERSION = 'v10'` to `'v11'`, then upload both files again. That tells installed apps to fetch the new version.
- Opening `index.html` from disk (`file://`) never registers the service worker. The service worker is used only when the page is served over http or https.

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

**Tones.** A note in **safe mode** uses 4 fixed tones: 18125, 18375, 18625 and 18875 Hz. They are 250 Hz apart, so the mic can still tell them apart when room echo smears the sound. Each tone means 2 bits: 00, 01, 10 or 11. One safe tone lasts 48 ms. The band is fixed at 18.0 to 19.0 kHz for two reasons. First, almost nobody can hear sound that high, so the note stays quiet. Second, every copy of the app uses the same table, so any two devices can talk to each other without asking the internet anything.

**Fast mode.** Fast mode uses 8 tones, 250 Hz apart: 17625, 17875, 18125, 18375, 18625, 18875, 19125 and 19375 Hz. Each tone means 3 bits. One tone lasts 16 ms instead of 48 ms. So fast mode carries 3 bits every 16 ms, about 187 bits per second, and a 150-character note takes about 9 seconds instead of about 38. Both speeds read from one table in the code (`MODES`), so the tones, the timing and the start pattern cannot drift apart. Fast stays below 19.5 kHz because tests showed that the top of the band (19500 to 19750 Hz) failed too often with echo and noise. Fast mode is less reliable than safe mode, so use it only when the devices are close and the room is quiet.

**Mixed speeds.** While listening, the page also runs a small helper listener for the other speed. It never shows text; it only notices when a note arrives at the other speed. Then the normal fail box shows and says which speed the other device used.

**Timing.** One safe-mode tone lasts 48 ms. That holds more energy and rides over echo. A fast-mode tone lasts 16 ms. Every tone fades in and out over 3 ms on a cosine curve. The whole note fades in over 250 ms at the start and fades out over 250 ms at the end, both on a smoothstep curve, so the burst starts and ends on silence instead of a buzz. The mic code ignores the fade-out. The mic code looks at the sound every 12 ms in safe mode (every 4 ms in fast mode) and asks: which tone is loudest? It judges the early part of each tone: 33 ms of the 48 ms in safe mode, 9 ms of the 16 ms in fast mode. Echo of the tone before arrives late, so less of it lands there.

**Speed of each mode.** Safe: 2 bits every 48 ms is about 42 bits per second before the frame parts are counted. A 10-character note takes about 5 seconds, a 150-character note about 38 seconds. Fast: 3 bits every 16 ms is about 187 bits per second before the frame parts are counted. A 10-character note takes about 1.3 seconds, a 150-character note about 9 seconds.

**Frame.** A note has four parts, one after the other:

1. Start pattern: 8 tones that flip between low and high, then 12 fixed tones. The listener does not know when a note begins. When it hears this exact pattern, it knows where the text starts and which look steps line up with the tones.
2. Length: the text size in bytes, written as 16 bits (8 tones in safe mode, 6 in fast mode).
3. Coded part: length, UTF-8 text bytes, CRC-16, and Reed-Solomon parity bytes, packed into tones (4 tones per byte in safe mode, 3 bits per tone in fast mode, with a few zero bits at the very end).

**Error correction.** The coded bytes are split into blocks of at most 180 bytes. Each block carries about 20 percent parity bytes (22 percent for short notes), and Reed-Solomon over bytes fixes up to half the parity count in wrong bytes per block (for a 10-character note: 4 parity bytes, up to 2 wrong bytes). One wrong tone changes one or two bytes. After correction, the CRC-16 checks the length and the text bytes. If the CRC does not match, the note is dropped and the page shows "Didn't catch that, try again." The app never shows text it could not check.

**Level and clicks.** Every note plays at one fixed peak level (0.9 of full scale). All fades are baked into the wave: the note rises on a 250 ms smoothstep curve at the start and falls on a 250 ms smoothstep curve at the end, down to exact zero. The gain node stays at 1, so no gain ramp can step at the start or end. Cancel fades out over 30 ms before the source stops.

**Note length.** Safe tones are 48 ms and fast tones stay at 16 ms. Extra length comes from the error correction: about 22 percent for a 10-character note and 20 percent for a 150-character note.
