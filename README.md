# Voxa for Apple silicon

Open Voxa, choose Settings, and paste a [Groq API key](https://console.groq.com/keys) into the password field. Click outside it to save.

1. In System Settings → Privacy & Security, allow Voxa under Device Control and Data Access (Accessibility) for pasting. The listener checks the right Command modifier flag. See Settings → Diagnostics for press and release events.
2. Hold **Right Command** until the menu bar shows REC. Allow Microphone access on first use. Release and try again after approving permissions.
3. Dictate in a text field and release to paste. Allow Automation access to System Events when prompted. Use Left Command for shortcuts. Double-tap Right Command to lock recording and tap again to stop, or disable hands-free mode in Settings.

Groq receives your audio and vocabulary hints. AI cleanup sends text, and Command Mode can send the selected text. The Mac build encrypts the saved key with Electron safeStorage. History and paste text remain readable in ~/.voxa. Pasting replaces the clipboard.

## Build on an Apple silicon Mac

Install Node.js and Xcode Command Line Tools. Run `npm install`, `npm test`, then `npm run dist:mac`. Extract dist/Voxa-Mac.zip and move Voxa.app to Applications. This personal build is ad hoc signed and has no Apple notarization. Recheck permissions after updates. Use `npm run start:mac` for development.

## Original Windows instructions

# Voxa: free voice dictation for Windows

**Hold a key. Speak. Let go.** Clean text lands wherever your cursor is.
Use it for essays, code, and talking to your AI. You speak about 3x faster than you type.

## [⬇ Download for Windows](../../releases/latest)

Click the link, then download **Voxa-Windows.zip** under *Assets*.

## Features

Hold to talk · Hands-free (double-tap to lock) · Auto clean-up · Backtrack ("2, actually 3") · Smart lists · Voice commands ("new line", "press enter") · Command Mode ("Hey Voxa, make this formal") · Styles · Dictionary · Snippets · Any language · Mic picker · Usage bar

## Setup (2 minutes)

1. **Unzip** the download and open `Voxa.exe`.
   If Windows shows a blue warning, click **More info**, then **Run anyway**. It shows because the app isn't code-signed.
2. **Paste a free Groq key** into Settings. Get one at [console.groq.com/keys](https://console.groq.com/keys).
3. **Pick your talk key.** Click the Talk key box and press the key you want. That key stops typing while it's bound, so choose one you never use.
4. **Hold the key, speak, release.** Your text pastes at the blinking cursor in any app.

Closing the window keeps Voxa running in the system tray. Right-click the tray icon to quit.

## Privacy

Voxa runs on your PC. Audio is sent to Groq only to be transcribed, using your own key.

## Build it yourself

```
npm install
npm start          # run
npm run dist       # build (run on Windows)
```
