# Battlecode Season Archive

An independent archive of 26 seasons of MIT Battlecode, from **Konane** in 2001 to **Uneasy Alliances** in 2026. Browse gameplay images, preserved rules, match recordings, and software for running past seasons.

![Robot bunnies and towers spread gold and grey paint across the Evan map](assets/images/2025.webp)

*Chromatic Conflict, 2025.* [Official tournament replay](https://releases.battlecode.org/client/battlecode25/3.1.0/index.html?gameSource=https%3A%2F%2Fstorage.googleapis.com%2Fmitbattlecode-production-secure%2Fepisode%2Fbc25java%2Freplays%2F782cd8de-7894-4d06-80c3-237d88673923.bc25java)

## Explore a season

Open `index.html` in a browser from a downloaded copy of the repository. Search by year or season name, then select a season. You can bookmark an individual season using its address, such as `index.html#season-2017`.

- **Resources** collects official pages, archive captures, match recordings, and downloads.
- **Rules** embeds preserved specifications and Java API references. The [2008 rules](assets/specs/2008-engine-rules.html) and [2011 rules](assets/specs/2011-engine-rules.html) are unofficial guides reconstructed from the preserved engines.
- **Run locally** gives version-specific Windows setup steps and shows which match and runtime were tested. Windows engine matches were verified for 24 seasons.

Archived rules and page previews can be read offline. Some linked resources and original figures require an internet connection.

## Sources and coverage

The collection draws on MIT's *6.370 Battlecode Past Years* index, official releases, Wayback Machine captures, and contestant-preserved copies. Each gameplay image has a source credit in its season panel. [MIT Battlecode season index](https://battlecode.org/past.html) · [RoboCraft preservation repository](https://github.com/aiba/battlecode-history)

- **2002.** The game specifications, contestant rules, FAQ, calendar, and results survive. The simulator and gameplay imagery remain unrecovered.
- **2003.** The preserved simulator ran 837 cycles and produced the gameplay still in its original renderer. The queen objective and the recording labeled 2004 are filed under 2004.
- **2008 and 2011.** The reconstructed guides accompany original materials, including the 2008 MIT course exercise and practice map, and the 2011 engine source and tournament accounts.
- **2020.** The source build produced a working engine and replay. Its upstream `VerifierTest.verifyGoodFolder` test failed with `java.lang.LinkageError`.

## Local preservation files

The optional 1.96 GiB backup collection includes season ZIPs, a website snapshot, shared runtimes, 121 finals replays from 2023–2026, and storyboard stills from official videos. Full-length recordings are linked to their original sources.

With the backup collection alongside the site, open **Local backups** in the footer or choose a ZIP from a season's **Resources** tab. The collection's `CATALOG.json` records sources, content hashes, and remaining gaps. Its `SHA256SUMS.txt` lists the backup checksums.
