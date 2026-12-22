# Build and test

## Build

From the repository root, run `python build.py` with Python 3.10 or newer. The build uses only the standard library. No GitHub access or Hermes credentials are needed.

The build also refreshes the [desktop](../desktop) folder with the same files as the full collection ZIP. Hermes Desktop's **Install from Git** copies that folder, so commit it with every source change.

The `dist` directory receives ten installable ZIPs and `SHA256SUMS.txt`. Each ZIP holds one folder containing `plugin.js`, the installation guide with the code license and the Lucide license. The builder checks the archive CRC and compares each entry to its input. To check a downloaded file, compare its digest with the matching line in the [release checksums](https://github.com/HermesWatcher/nous-collection/releases/download/v2.3.1/SHA256SUMS.txt).

| System | Example for the full pack |
| --- | --- |
| Windows PowerShell | `Get-FileHash -Algorithm SHA256 .\Nous-Collection-v2.3.1.zip` |
| macOS | `shasum -a 256 Nous-Collection-v2.3.1.zip` |
| Linux | `sha256sum Nous-Collection-v2.3.1.zip` |

## Source map

- [Plugin template](../src/plugin.template.js) registers palettes and commands, tracks new-chat surfaces and handles cleanup.
- [Theme definitions](../src/themes.js), [layout](../src/art.css) and [host styles](../src/host.css) set the appearance.
- [Characters](../src/living.js), [landscapes](../src/world.js), [sky](../src/sky.js) and [prompt items](../src/pile.js) handle interaction.
- [Signals](../src/signals.js) draws the browser windows, GPU fans, shield and device details for Bear and Mark S.
- [Artwork](../art) contains a shared portrait atlas, four individual portraits, nine backgrounds, a streetcar and eight pose sheets. [Frame coordinates](../src/frames.json) select poses. Keep the device coordinates in signals.js aligned when changing the last row of a sheet.
- [Builder](../build.py) embeds the assets and styles. A standalone registers one palette and its commands. After Hours uses the crew's four pose sheets. Solo downloads include only the selected landscape, the corresponding pose sheet, the shared portrait atlas and any dedicated portrait for that character.

## Offline browser check

Run `python -B tests/verify_packages.py` from the repository root after building. It compares the local archives with source bytes, checksums, expected filenames and notices. It also loads and registers every plugin with Node.js, and fails when the `desktop` folder is missing or differs from the full collection. Verify third-party code and the source of any external checksums separately. Only run the browser test on reviewed code.

Build first. With Node.js 22 or newer and Python on your path, run these commands in a development checkout.

```sh
npm install --no-save --package-lock=false playwright@1.59.1
npx playwright install chromium
node tests/smoke.cjs
```

Pass `pack` or `singles` to run one half. Set `PYTHON` or `HW_CHROME` to an executable path if needed. The [test](../tests/smoke.cjs) extracts the JavaScript from each locally built archive and checks module syntax. It substitutes a small Desktop SDK adapter for offline Chromium. It checks the pack, all nine standalones together, registration conflicts, theme switching, signature actions including Calvin’s three map poses, landscape visits, silhouette mode, hiding during conversations, reduced motion and disposal. For Night Tram, Neon Relay and Overclock, it also checks animated props, effects, prompt sweeps, mode changes, narrow layouts and a complete trip into the landscape and back. Unexpected network requests or page errors fail the check.

## Compatibility

Night Tram’s phone revision was tested in a clean Linux build of Hermes Desktop (source ff032cf91d, Electron 44.10.2). The tenth Florian frame shows the alternate seated swipe and is used with frame 5. The streetcar is an additional embedded image in the full pack and standalone download.

The original five themes were demonstrated in Hermes Desktop v1.0.4 on Linux. The standalone editions were checked in the offline harness. Other native configurations, including macOS, may behave differently. Desktop layout changes can affect scene placement. The preview footage uses a new chat. No prompt submission or model connection is required to see the effects.

[Back to the downloads](../README.md#pick-a-theme)
