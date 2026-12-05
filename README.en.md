# tarus Sıkıştırma Yöneticisi

<img src="docs/icon.png" alt="tarus Sıkıştırma Yöneticisi icon" width="96">

[🇹🇷 Türkçe](README.md) | 🇬🇧 **English**

[![License: MIT](https://img.shields.io/badge/license-MIT-16a34a?style=flat-square)](LICENSE)
[![Platform: macOS · Windows](https://img.shields.io/badge/platform-macOS%20%C2%B7%20Windows-0f172a?style=flat-square)](#)
[![Latest Release](https://img.shields.io/github/v/release/tarusatolye/sikistirma-yoneticisi?style=flat-square&label=release)](https://github.com/tarusatolye/sikistirma-yoneticisi/releases/latest)

**Sıkıştırma Yöneticisi** (Archive Manager) is a simple archiver for macOS and Windows. It opens RAR, ZIP, 7z and every format 7-Zip reads, creates ZIP, 7z and TAR archives, and asks for a password only when needed.

<img src="docs/readme/ekran-ana.png" alt="Main window: folder tree and archive contents" width="100%">

<table>
  <tr>
    <td width="50%"><img src="docs/readme/ekran-sikistir.png" alt="Creating an archive: format, level, password and splitting"></td>
    <td width="50%"><img src="docs/readme/ekran-ilerleme.png" alt="Progress: percentage, time left and file list"></td>
  </tr>
</table>

## Features

- **Opens Every Format:** RAR (including multi-part `.partN.rar`), ZIP, 7z (including `.7z.001`), TAR, GZ, BZ2, XZ, ZST, CAB, ISO and others 7-Zip reads.
- **Archive View:** Folder tree and a columned table (size, packed, ratio, date, CRC); sorting and column widths are remembered, and you can search inside the archive.
- **Extraction:** Here, into a folder named after the archive, to a place you choose, or only the selected items; if a file with the same name exists you are asked to overwrite or rename.
- **Creating Archives:** ZIP, 7z, TAR, TAR.GZ, TAR.XZ, TAR.BZ2; 6 compression levels, password, file-name encryption, solid archives, splitting into volumes.
- **Encrypted Archives:** A password is asked only when needed, and again if wrong.
- **Test, Add, Delete:** Tests an archive, adds files to an existing archive or deletes from it.
- **Drag and Drop:** Drop an archive on the window to open it, or files to prepare a new archive.
- **Runs Locally:** Your files never leave your computer; the bundled 7-Zip does all the work.

## Installation

Download the file for your operating system from the [Releases](https://github.com/tarusatolye/sikistirma-yoneticisi/releases/latest) page.

| System | File |
|---|---|
| macOS | `Sikistirma-Yoneticisi-<version>-mac.dmg`: open it and drag the app to *Applications* |
| Windows | `Sikistirma-Yoneticisi-Setup-<version>.exe` installer or `…-portable.exe` without installing |

If Gatekeeper warns about an unsigned macOS build, right-click the app and choose "Open"; if Windows SmartScreen warns, choose "More info → Run anyway".

**To create RAR:** Opening RAR needs nothing extra. Creating or modifying RAR archives needs RARLAB's own tool, which by its license does not ship with the app. On Windows, install WinRAR (`Rar.exe` is found automatically); on macOS, download "RAR for macOS" from [rarlab.com](https://www.rarlab.com/download.htm) and point the app to it when asked.

## Command Line

This app has no command-line options.

## Build

Node.js 20 or newer is required. `npm install` downloads the 7-Zip engine into `bin/`.

```bash
npm install
npm start            # run the app
npm test             # create, list and extract tests with the real 7-Zip
npm run dist:mac     # macOS: DMG and ZIP
npm run dist:win     # Windows: installer and portable exe
```

## Notes and Limitations

- Creating or modifying RAR archives needs RARLAB's tool installed separately; opening does not.
- Your files never leave your computer.

## Releases and Updates

Versions use the `A.B.C` format. New versions are published on the [Releases](https://github.com/tarusatolye/sikistirma-yoneticisi/releases) page; inside the app, "Check for Updates" in Settings looks for a new version. Release steps are in [SURUM.md](SURUM.md).

## License

[MIT](LICENSE) © 2026 tarusatolye.

Archive operations use [7-Zip](https://www.7-zip.org) (© Igor Pavlov, GNU LGPL), distributed under its own license. RAR © Alexander Roshal, RARLAB; it is not distributed with the app.
