# Sazumi Chat

Sazumi Chat is an open-source anonymous 1-on-1 chat web application and Android wrapper built by PT SAZUMI CLOUD INC.

Live instance: https://anon.sazu.me  
Android APK: https://github.com/SazumiVicky/sazumichat/releases/latest/download/Sazumi-Chat.apk

This repository is published openly so anyone can inspect the server relay, client-side encryption code, and Android APK source before using or installing it.

## How It Works

Sazumi Chat pairs two random users in memory without accounts, profiles, or a database. When a match is found, both browsers generate ephemeral ECDH P-256 key pairs, exchange public keys through the relay, and derive a shared AES-256-GCM key locally.

Text messages, compressed images, and voice notes are encrypted in the browser before leaving the device. The Node.js server only forwards encrypted payloads and pairing events between sockets. Nothing is written to disk or stored in a database. When a user skips or closes the tab, the session keys are discarded.

## Tech Stack

Web server and frontend:
- Node.js, Express, and Socket.IO (in-memory matchmaking and blind relay)
- EJS templates split into reusable partials
- Tailwind CSS and Phosphor Icons
- Web Crypto API (ECDH P-256, AES-256-GCM, SHA-256 safety fingerprint)
- MediaRecorder API and Web Audio API (live voice notes and waveform playback)
- Optional FFmpeg, Shaka Packager, and Shaka Player EME pipeline for hardware DRM View Once

Android application (`android-app/`):
- Native Java WebView wrapper (`MainActivity.java`) targeting Android SDK 34 (minSdk 24)
- Gradle 8.9 and JDK 17
- Built automatically inside Docker (multi-stage build) and GitHub Actions so the APK can be audited and reproduced without installing Android Studio

## Features

- Random anonymous alias and avatar per session with one-click reroll
- Optional topic matching with fallback to match anyone online
- Client-side end-to-end encryption with shared SHA-256 fingerprint verification
- Instant skip (button or double Escape) with anti-immediate-rematch
- Session continuity on accidental page refresh (6.5s reconnect grace window, tab-scoped sessionStorage only)
- Read receipts aware of tab visibility and focus (single check when unread, double check when viewed)
- Live peer activity status (typing, recording voice, choosing media, listening to voice, viewing photo)
- Encrypted photos, View Once photos, and encrypted voice notes with live waveform and speed control
- Self-destruct timer per message (10s, 30s, 60s), message replies, reactions, and delete for everyone
- Privacy Shield blur mode (`Ctrl+B`)

## Web vs Android APK

Both versions connect to the same server and use the same end-to-end encryption logic. The main difference is how the operating system handles screen capture on View Once photos.

### Web Version

Advantages:
- Runs immediately in any modern desktop or mobile browser with no installation
- Leaves no installed application or storage footprint on the device
- Cross-platform across Android, iOS, Windows, macOS, and Linux

Limitations:
- Standard web browsers cannot block OS-level screen recorders or hardware screenshots natively
- View Once protection on the web relies on software defenses (private XOR memory vault, Closed Shadow DOM canvas rendering, Hold-to-Peek spotlight, multi-touch and focus blackout, and capture alerts to the sender) unless a licensed Multi-DRM server is configured
- Live in-browser microphone recording requires HTTPS or localhost

### Android APK

Advantages:
- Enables Android `FLAG_SECURE` dynamically only while a View Once photo is open, making OS screenshots and screen recordings render black automatically while keeping normal chat screens usable
- Built directly from the open-source `android-app/` directory in this repository
- Includes native offline detection, automatic reconnect when network returns, microphone permission handling, and file chooser support

Limitations:
- Android only (Android 7.0 / API 24 and newer)
- Requires installing an APK directly from the website until distributed on an app store
- Like any software on any platform, it cannot stop someone from photographing the screen with a second physical camera

## Running Locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm start
```

Open `http://localhost:3000` in two browser tabs to test a paired session.

## Running with Docker (Includes Auto-Built APK)

The `Dockerfile` uses a multi-stage build. Stage 1 compiles `android-app/` into a debug-signed APK using Gradle and Android SDK command-line tools. Stage 2 builds the Node.js runtime with FFmpeg and Shaka Packager and copies the APK to `public/downloads/sazumi-chat.apk`, served at `/download/apk`.

```bash
docker build -t sazumi-chat .
docker run -p 3000:3000 sazumi-chat
```

If you want to point the APK to your own domain, update `sazumi_server_url` in `android-app/app/src/main/res/values/strings.xml` before building.

## Optional Hardware DRM for Web View Once

By default, View Once photos work out of the box using client-side E2EE and the Spotlight Shield with zero external services. If you have a Widevine, PlayReady, or FairPlay license server, copy `.env.example` to `.env` and fill in the `SAZUMI_DRM_*` variables. Note that server-side DRM packaging temporarily processes the View Once photo in RAM (`/dev/shm`) before wiping it.

## Verifying the APK Build

If you do not want to trust a prebuilt binary, you can inspect `android-app/app/src/main/java/com/sazumicloud/chat/MainActivity.java` and build the APK yourself via Docker (`docker build`) or by triggering the workflow in `.github/workflows/build-apk.yml`.

## License

Maintained by PT SAZUMI CLOUD INC.
