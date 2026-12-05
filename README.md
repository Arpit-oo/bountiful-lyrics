<div align="center">

# Bountiful Lyrics

**Lyrics you can feel.** Word-by-word lyrics in eleven hand-made styles, with an edge glow that takes its colour from the album and moves on the beat.

[![Spotify via Spicetify](https://img.shields.io/badge/Spotify-Spicetify-1DB954?style=for-the-badge&logo=spotify&logoColor=white)](#install-on-spotify) [![YouTube Music](https://img.shields.io/badge/YouTube_Music-Chrome_%26_Firefox-FF0000?style=for-the-badge&logo=youtubemusic&logoColor=white)](#install-on-youtube-music-browser-extension) [![Windows companion](https://img.shields.io/badge/Desktop-Windows-0078D4?style=for-the-badge&logo=windows&logoColor=white)](#desktop-companion-windows) [![MIT licence](https://img.shields.io/badge/License-MIT-f5c542?style=for-the-badge)](LICENSE)

<img src="docs/showcase.webp" alt="Bountiful Lyrics style tour: Fisheye, Stars, Flowers, Code, Riot, Riso and a run through the fonts" width="100%">

[Install on Spotify](#install-on-spotify) · [Install on YouTube Music](#install-on-youtube-music-browser-extension) · [Styles](#styles) · [Desktop companion](#desktop-companion-windows) · [Develop](#develop)

</div>

## Why it's nice

- **Eleven styles, all synced word by word.** Star maps, rose gardens, protest posters, risograph prints, a typewriter, a karaoke machine and more.
- **Album-coloured edge glow** that walks the screen edges on every beat, like a lit monitor bezel.
- **Knows who's singing.** Duets split by singer, and loud, belted lines get shouted in the styles that can shout.
- **Sixteen fonts and eight backdrops** to mix with any style.
- **Everywhere you listen:** inside Spotify, fullscreen, a pop-out window for a second monitor, YouTube Music, or a desktop companion.

## Styles

<table>
<tr>
<td align="center" width="33%"><img src="docs/styles/constellation.webp" alt="Constellation style"><br><b>Constellation</b><br><sub>Every phrase becomes a star pattern</sub></td>
<td align="center" width="33%"><img src="docs/styles/garden.webp" alt="Garden style"><br><b>Garden</b><br><sub>Roses and vines grow from every word</sub></td>
<td align="center" width="33%"><img src="docs/styles/fisheye.webp" alt="Fisheye style"><br><b>Fisheye</b><br><sub>A rolling 3D word drum</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/styles/codestyle.webp" alt="Codestyle style"><br><b>Codestyle</b><br><sub>Lyrics typed as code</sub></td>
<td align="center" width="33%"><img src="docs/styles/chat.webp" alt="Texting style"><br><b>Texting</b><br><sub>The song as a text conversation</sub></td>
<td align="center" width="33%"><img src="docs/styles/zine.webp" alt="Zine style"><br><b>Zine</b><br><sub>Photocopied lyric wall, stamped in red</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/styles/riso.webp" alt="Riso style"><br><b>Riso</b><br><sub>Two-ink risograph poster</sub></td>
<td align="center" width="33%"><img src="docs/styles/riot.webp" alt="Riot style"><br><b>Riot</b><br><sub>Protest poster, words slammed in white</sub></td>
<td align="center" width="33%"><img src="docs/styles/typewriter.webp" alt="Typewriter style"><br><b>Typewriter</b><br><sub>Typed key by key onto paper</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/styles/karaoke.webp" alt="Karaoke style"><br><b>Karaoke</b><br><sub>The colour wipes as it's sung</sub></td>
<td align="center" width="33%"><img src="docs/styles/brat.webp" alt="Brat style"><br><b>Brat</b><br><sub>Lowercase, lo-fi, lime green</sub></td>
<td align="center" width="33%"><b>+ 16 fonts</b><br><sub>bubbly, retro script, hand-drawn, poster, sci-fi, comic…</sub><br><br><b>+ 8 backdrops</b><br><sub>night sky, cinematic blur, film grain, album colours…</sub></td>
</tr>
</table>

## What's where

| You want | Ready to use | Source code |
|---|---|---|
| Spotify plugin (the one on Spicetify Marketplace) | `release/bountiful-lyrics.js` | `apps/spotify-plugin/` |
| YouTube Music extension for Chrome, Brave, Edge | `release/youtube-music-chrome/` | `apps/youtube-music-extension/` |
| YouTube Music extension for Firefox | `release/youtube-music-firefox/` | `apps/youtube-music-extension/` |
| Desktop companion window (Windows) | build it, see below | `apps/companion/` |

Everything in `release/` is built and ready; the code all three share lives in `packages/`.

## Install on Spotify

You need the Spotify desktop app (not the Microsoft Store version) with [Spicetify](https://spicetify.app).

### Step 1: install Spicetify (skip if you already have it)

Windows (PowerShell, not as administrator):

```powershell
iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
```

macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh | sh
```

Close and reopen the terminal afterwards so the `spicetify` command is found. Check it with `spicetify -v`.

### Step 2, option A: from Spicetify Marketplace

1. Install or update Marketplace. **You need version 1.0.12 or newer.** Older versions stop loading the extension list partway through, so new extensions like this one never show up.

   Windows (PowerShell):

   ```powershell
   iwr -useb https://raw.githubusercontent.com/spicetify/marketplace/main/resources/install.ps1 | iex
   ```

   macOS or Linux:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/spicetify/marketplace/main/resources/install.sh | sh
   ```

2. In Spotify, click the cart icon at the top, open the **Extensions** tab, set **Sort by** to **Last Updated** (or type "Bountiful" in the search box) and click the download button on the **Bountiful Lyrics** card.

### Step 2, option B: manual install

Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force "$env:APPDATA\spicetify\Extensions" | Out-Null
Invoke-WebRequest "https://raw.githubusercontent.com/Arpit-oo/bountiful-lyrics/main/release/bountiful-lyrics.js" -OutFile "$env:APPDATA\spicetify\Extensions\bountiful-lyrics.js"
spicetify config extensions bountiful-lyrics.js
spicetify apply
```

macOS or Linux:

```sh
mkdir -p "$(dirname "$(spicetify -c)")/Extensions"
curl -fsSL "https://raw.githubusercontent.com/Arpit-oo/bountiful-lyrics/main/release/bountiful-lyrics.js" -o "$(dirname "$(spicetify -c)")/Extensions/bountiful-lyrics.js"
spicetify config extensions bountiful-lyrics.js
spicetify apply
```

Spotify restarts. Open the lyrics with the star button in the playbar (bottom right, next to Spotify's own lyrics button) or press `B`; press `B` again to go back. If Spotify does not reopen, start it yourself.

Use only one of the two options. If you switch from manual to Marketplace, remove the manual copy first so it does not load twice.

### Update, remove, fix

| Task | Command |
|---|---|
| Update a manual install | run the option B commands again |
| Remove a manual install | `spicetify config extensions bountiful-lyrics.js-` then `spicetify apply` |
| Remove a Marketplace install | Marketplace → Installed tab → Bountiful Lyrics → Remove |
| It vanished after Spotify updated itself | `spicetify backup apply` |
| Something broke, start clean | `spicetify restore` then `spicetify backup apply` |
| See what is enabled | `spicetify config extensions` |

## Install on YouTube Music (browser extension)

No build needed. Get the files:

```sh
git clone https://github.com/Arpit-oo/bountiful-lyrics.git
```

or download the ZIP (green **Code** button on GitHub → **Download ZIP**) and unzip it.

### Chrome, Brave, Edge

1. Open `chrome://extensions` (Brave: `brave://extensions`, Edge: `edge://extensions`).
2. Turn on **Developer mode** (top right; on Edge it's in the left sidebar).
3. Click **Load unpacked**.
4. Pick the `release/youtube-music-chrome` folder (the folder itself, not a file inside it).
5. Open [music.youtube.com](https://music.youtube.com), play a song, and click the Bountiful Lyrics icon in the toolbar (pin it from the puzzle-piece menu) or press **Alt+L**.

It stays installed after restarts. Chrome may show a "developer mode extensions" notice on launch; that's normal for unpacked extensions.

### Firefox (121 or newer)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…**.
3. Pick the file `release/youtube-music-firefox/manifest.json`.
4. Open [music.youtube.com](https://music.youtube.com), play a song, and click the Bountiful Lyrics icon or press **Alt+L**.

Firefox removes temporary add-ons when it closes, so repeat these steps after a restart. A permanent install needs the add-on signed by Mozilla.

### Update

Get the new files (`git pull`, or download the ZIP again into the same place), then:

- **Chrome, Brave, Edge**: click the reload icon on the Bountiful Lyrics card in `chrome://extensions`, then refresh the YouTube Music tab.
- **Firefox**: click **Reload** on the add-on in `about:debugging#/runtime/this-firefox`, then refresh the tab.

### Optional: one side per singer in Texting

Duets and features can show each singer on their own side. This needs a free Genius token:

1. Go to [genius.com/api-clients](https://genius.com/api-clients), sign in, click **New API Client** (any name; website `http://localhost`).
2. Click **Generate Access Token** and copy it.
3. In YouTube Music: open Bountiful Lyrics → Settings → Lyrics → Texting → **Genius token**, paste, press Enter.

The token is stored in the browser only and sent only to Genius. The extension keeps its own settings, separate from Spotify, so paste it in each place you use.

## Develop

```
npm install
npm test
```

## Spotify plugin

Build and install your local copy:

```
npm run install:spicetify
```

Builds the extension, adds it to Spicetify and restarts Spotify. Open it with the star button next to Spotify's lyrics button, or press `B`.

Three ways to view it, switchable from the bottom bar or Settings → Open in:

- **Inside Spotify**: fills the main view like a normal page. The sidebar and playbar stay usable; navigating away closes it.
- **Fullscreen**: takes over the screen. Press `F` to toggle, `Space` to play or pause, `Esc` to close.
- **Pop-out window**: a separate always-on-top window for another monitor. Drag anywhere to move it, drag an edge or corner to resize (applied when you let go), double-click for fullscreen. It remembers its size and place and keeps animating when Spotify is minimised.

Keys while open: `B` or `Esc` close, `F` fullscreen, `P` pop-out, `I` inside Spotify, `S` settings, `1`-`9`, `0` and `-` styles, `A` album art or style backdrop, `G` glow mode, `L` hide lyrics, arrows seek and volume, `M` mute.

Styles:

- **Constellation**: each phrase becomes a star pattern on a clean black screen, one star per word, in the album's colour.
- **Garden**: lines are typed in a serif while roses (album colour) and vines (its complement) grow out of every word.
- **Fisheye**: a rolling 3D drum of words with icons and accent chips.
- **Codestyle**: lyrics typed as code.
- **Texting**: lyrics play out as a text conversation. Blue and grey bubbles in runs of two or three, typing dots in the gaps, and the odd shared-location card. Bubble colours are adjustable.
- **Zine**: the whole song as one dense, justified block of photocopied type on paper, scrolling as it's sung, with the line being sung picked out in full ink. Over it, that line is stamped huge in condensed capitals, word by word, on a soft patch of paper so it always reads clearly, with a nautical star or a tattoo-flash glyph when a word calls for one (a heart for love, a moon for night, a flame for fire...). Sung lines sometimes get a word inked out. Paper (in Settings): Classic is cream, black and red; From the album tints the paper and stamp from the cover; Night prints pale text on dark paper; My colours lets you pick paper, text and stamp. The ragged paper border round the big letters and the toner smears can each be switched off. With Album art as the backdrop, the cover is printed faintly across the page. Shouted lines stamp wider; a duet's second singer stamps in a second ink. Lettering: Jost and Anton (OFL, bundled), or your chosen font.
- **Riso**: a two-colour risograph poster. Each line's biggest word is written huge in script with a slightly off-register second ink; the rest is scattered around it in lowercase phrases, halftone crops of the album cover land in the gaps as the words are sung, and a shooting star falls onto the big word. The line just sung stays faintly underneath, like a second pass through the printer. Paper (in Settings): Plum & red is the original poster, From the album mixes the paper and inks from the cover's colours, Cream prints strong inks on off-white. Line change: Fade is the original soft swap; Mix it up lets each line leave its own way (fade, float up, drop, fly apart or linger as a faint echo). Pick Album art or Cinematic as the backdrop and the cover is printed big and faint across the page. Shouted lines print bigger and more off-register; a duet's second singer prints in the second ink. Lettering: Yellowtail (Apache 2.0) and Plus Jakarta Sans (bundled).
- **Riot**: a protest poster. Red paper wallpapered in crushed black condensed lockups of the line being sung, so the wall changes with every line (it starts on the song's hook). The same line is slammed in the middle in worn white type with a red knockout edge, word by word, with the next line in small capitals underneath. Shouted lines shake the wall; a duet's second singer prints in yellow. Lettering: Anton (OFL, bundled).
- **Typewriter**: each line is typed onto a sheet of cream paper, key by key in time with the words, with uneven ink and a slight wobble on every letter. The carriage drifts as a line is typed and slides back at the end of it, and the paper feeds up a line. Loud lines (and a duet's second singer) are struck through the red half of the ribbon. Lettering: Special Elite (Apache 2.0, bundled), or your chosen font.
- **Karaoke**: the classic machine. Two lines on screen in a bold rounded face with a dark outline, over the blurred cover; the colour wipes across each word as it is sung while the next line waits in the other slot. Count-in dots run down before a line that follows a break. In duets one singer wipes blue and the other pink; loud lines come up bigger. Lettering: Fredoka (OFL, bundled), or your chosen font.
- **Brat**: a flat lime card with lowercase, squeezed, slightly blurry Arial in a justified block. Few words come in huge, long lines pack tight, words fade up as they're sung. Shouted lines flip to heavy blue-and-red capitals, and a duet's second singer gets the white version. Colours (lime, white, blue & red), fuzz and mirror are in settings.

Backgrounds: Match style, Atmospheric gradient (Garden's default), Cinematic blur, Ambient album colours, Frosted album art, Film grain, Night sky or Black. Backdrops lift softly on the beat. The cover/star button in the bottom bar flips between album art and the style's own backdrop.

Edge glow: Music Sync (default) walks light around the screen edges on the beat, like a lit monitor bezel; Breathe, Drift and Still are calmer.

Settings (gear icon) has tabs for Lyrics, Look, Colour, Edge glow and More: style cards (four at a time, All styles shows the rest), sixteen fonts (including bubbly, retro script, hand-drawn, tall poster, sci-fi and comic faces), star and word size for Constellation, Tilt for Fisheye and Codestyle, bubble colours for Texting, colour wheels for manual colours.

Lyrics running early or late? Settings → Lyrics → Timing shifts the words by up to 1 second either way. Default is 0; the edge glow always stays on the beat.

Lyrics come from Spotify first, then LRCLIB. When neither has timing, the plain text is shown.

After Spotify updates itself, run `spicetify backup apply`.

## Desktop companion (Windows)

```
npm run build -w @bountiful/companion
apps\companion\src-tauri\target\release\bountiful-companion.exe
```

A normal app window that shows the lyrics from Spotify: drag it to any monitor, resize it, F11 or double-click for fullscreen. The bar at the bottom controls Spotify (play, pause, skip, seek, volume) and the gear opens the same settings as the plugin. Keys: Space play/pause, N/P next/previous, arrows seek and volume, S settings, 1-6 styles (Constellation, Garden, Fisheye, Code, Texting, Brat).

With the companion running, the plugin's pop-out button opens this window (Spotify's own pop-out is limited to half a screen on one monitor). The tray icon can also draw the glow around your whole screen, choose displays and open idle mode. Closing the window quits the app unless the screen glow is on.

## YouTube Music extension

```
npm run build -w @bountiful/ytmusic
```

Built copies are already in `release/`, so you can skip the build and load them straight away. The build refreshes them:

- **Chrome, Brave, Edge**: open `chrome://extensions` (or `brave://extensions`, `edge://extensions`), turn on Developer mode, Load unpacked, pick `release/youtube-music-chrome`.
- **Firefox (121+)**: open `about:debugging#/runtime/this-firefox`, Load Temporary Add-on, pick `release/youtube-music-firefox/manifest.json`. Temporary add-ons last until Firefox restarts; a permanent install needs Mozilla signing.

On music.youtube.com press Alt+L (or the star button) to open it, Esc to go back. Inside: Q up next, S settings, 1-6 styles, F fullscreen, Space, arrows, M.

YouTube Music does not provide beat data, so the beat glow modes pulse at a calm tempo there.

## Publish to Spicetify Marketplace

Marketplace lists public GitHub repositories that have the `spicetify-extensions` topic and a valid `manifest.json` in the root. This repository already has the manifest, `docs/preview.png` and the built `release/bountiful-lyrics.js`.

To list it, add the topic once:

```
gh repo edit Arpit-oo/bountiful-lyrics --add-topic spicetify-extensions
```

Or use the gear next to About on the GitHub repository page. To remove it from Marketplace, remove the topic.

To ship a new version, rebuild the release file and push it to `main`:

```
npm run release:spicetify
git add release/bountiful-lyrics.js
git commit -m "Release plugin"
git push
```

## Layout

- `packages/core`: lyrics, timing, renderers, glow, settings UI
- `packages/protocol`: validated messages between the plugin and companion
- `apps/spotify-plugin`: Spicetify plugin for Spotify (built to `release/bountiful-lyrics.js`)
- `apps/youtube-music-extension`: browser extension (built to `release/youtube-music-chrome` and `release/youtube-music-firefox`)
- `apps/companion`: Tauri desktop window
- `release/`: built files people download; Marketplace reads `release/bountiful-lyrics.js` via `manifest.json`
