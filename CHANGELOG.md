# Release notes

## 1.2.2, 29 December 2026: agents use fewer tokens, and stop means stop

### Changed

- **Agents use fewer tokens.** Every step of an agent sends its whole conversation again. Its older part is now summed up at about 80,000 tokens, with Claude Code, Codex, Gemini CLI and OpenCode alike; before, the CLIs waited until the model was nearly full. Change it with `NEXUS_MEMORY_TOKENS` (`0` leaves it to the CLIs). Limits you have set in Claude Code or Gemini CLI, or for a model in `OPENCODE_CONFIG_CONTENT`, stay as they are. OpenCode models that models.dev does not know keep their own limit.

### Fixed

- **Stop, pause and quit really end the work.** Shell commands an agent had started (seen with Codex) went on after its CLI was gone. Nexus now lists everything below the CLI first and stops all of it, for tasks, goals, time limits and quitting.
- **Continuing a paused goal** gives the interrupted tasks out again instead of counting them as failed.
- **Stopping somebody in a team task** no longer lets the next piece waiting for them start in its place.
- **OpenCode 1** gets its reasoning effort as `--variant`; `model#effort` is only understood by OpenCode 2. Whether `--standalone` exists is asked again after an update, or when OpenCode was too slow to answer.
- Headless browsers started by an agent's tools are stopped with it. Installed desktop apps are still left alone.

## 1.2.1, 25 December 2026: remember your festival choice

### Fixed

- **Festival preference now survives app restarts.** The picked festival (or **No decorations**) was stored only in `localStorage`, which the desktop app loses on every launch because its local server gets a new port. It is now mirrored in a cookie (`nexus-festival`, one year) and restored on the next start; `localStorage` is still checked first for same-session changes. Verified by picking Diwali through the picker, closing Electron, relaunching with the same profile, and seeing Diwali still active.
- Everything from **1.2.0** is included (festival decorations, Gemini CLI, live model catalog, team-task progress, UI fixes).

## 1.2.0, 25 December 2026: festivals, live models, team-task progress & a clearer studio

### Added

- **Festival decorations all year round** — 20 procedural 3D themes that dress the office automatically from the Indian festival calendar:
  - **Diwali**: flickering diyas with flames, pillar candles, marigold toran, rangoli, akash kandil lanterns, fairy curtains, warm string lights and a sky fireworks overlay.
  - **Christmas**: decorated tree with star, ornaments, fairy lights and gifts; wreaths, pine garlands, bunting and falling snow.
  - **Holi**: drifting gulal clouds, bright colour splashes, pichkari, coloured-water buckets and gulal bowls.
  - **Eid**: glowing crescent and star, fanous lanterns, standing lanterns, green-gold star mat and a tray of dates & sweets.
  - Plus **Navratri & Durga Puja**, **Ganesh Chaturthi**, **Onam** (pookkalam + nilavilakku), **Janmashtami** (jhula + hanging matki), **Raksha Bandhan** (thali + hanging rakhis), **Pongal & Makar Sankranti** (pongal pot, sugarcane, kites), **Gudi Padwa & Ugadi**, **Baisakhi** (wheat sheaf + dhol), **Ram Navami** (dhanush), **Maha Shivratri** (trishul + lingam altar), **Buddha Purnima** (lotus + prayer flags), **Guru Nanak Jayanti** (palki + Nishan Sahib), **Independence Day** (tricolour + kites), **Republic Day** (tricolour + Ashoka Chakra), **Gandhi Jayanti** (charkha) and **New Year** (balloons, confetti, fireworks).
  - **Festival button** in the top-bar view pill opens a picker with **Follow the calendar**, **No decorations**, and every festival sorted by upcoming date with Today / Preview badges and schedules; the choice is remembered.
  - Decorations glow in **Lights off** mode and freeze in a calm still pose with **Disable animations**.
- **Gemini CLI provider** — Google Gemini models via the installed `gemini` CLI (stream-json thoughts, tool steps, session resume, auth detection and clear sign-in guidance), alongside Codex, Claude Code and OpenCode.
- **Latest models, auto-updating** — Codex, Claude and Gemini catalogs now merge the newest releases from models.dev every 5 minutes, sorted newest-first and recommended by default (GPT-6.3 Astra, Claude Opus 5.6 / Sonnet 5.6, Gemini Helium, Gemini 4 Neon/Hydrogen/Carbon/Argon). Static fallbacks updated; new agents use the newest Codex default.
- **Live Team task progress** — Work board now shows every team-task member's assignment (lead, relay, returned reply), status (queued / running / done / failed), live thought, elapsed time, result summary and overall progress bar; updates stream live over SSE.
- **Tests** — `test/festivals.test.mjs` (calendar detection, priority, windows, 20/20 themes) plus `test/gemini.test.mjs` and `test/team-task.test.mjs`.

### Fixed

- **Top bar** no longer collides project pill with the folder button; tool labels collapse cleanly on narrower windows, and the new Festival button fits at 1440 / 1300 / 1160 px.
- **Lights off / Lights on** button now visibly swaps its MoonStar icon for a Sun icon and updates its label.
- **Sidebar** collapse control is a clear bordered button with a chevrons icon.
- **Goal queue & waiting** — goal pump ticks every 4 s, reserves goal agents at their desks, keeps goal/founder queues ahead of relays, shows real "waiting for a busy desk lane" status in GoalModal and the Work board, and flushes SSE buffers so boards sync after reconnect.
- **Custom 3D models** — FBX scanner searches deeper, skips rig-only files, loads sibling PBR textures and fixes emissive maps; clay fallback when textures are missing.

## 1.1.0, 24 December 2026: a Mac app that brings everything along

### Added

- **Mac app for Apple silicon** (`npm run dist:mac`). Node.js with npm, Codex, OpenCode, FFmpeg and Blender come inside, so there is nothing else to install. Tools that are already on the Mac are used first. Claude Code is installed from Anthropic's own package the first time Nexus opens, because its licence does not allow passing it on.
- **Sign in** buttons under "CLI connections" on a Mac. They open the tool's own sign-in in a Terminal window.

### Fixed

- Opened from Finder or the Dock, Nexus did not find AI tools that were installed through a terminal.
- Copy, paste, undo and quit keys on a Mac.
- A tool installed while Nexus is open is now found without a restart.
- Checking screens works without Chrome or Edge in the Mac app.

## 23 December 2026: lower memory use

Nexus no longer fills up memory the longer it is used.

### Added

- **Disable animations** button in the top bar. Everyone goes back to their seat and stays there, and the office is drawn only when something changes. The window then uses less memory and far less processor time, also while agents work. The choice is remembered.

### Fixed

- **Programs left behind by agents.** Dev servers, build daemons and emulators that an agent started used to keep running after its task, after you stopped it, and even after Nexus was closed, often at gigabytes each. They are now stopped:
  - at once when you stop a task or close Nexus;
  - 30 minutes after a task finishes, so there is time to look at the result. While colleagues still work on the project, only programs that nobody has used for that long are stopped;
  - at the next start, if Nexus crashed or was killed.
- **Graphics memory in the 3D office.** Every idle break left a picture behind on the graphics card. Pictures are now shared or freed.
- **Long tasks.** The window keeps the latest 160 steps of a running task instead of all of them.

### Changed

- The other view buttons (Overview, Orbit, Labels, Lights off) show only their icon in windows up to 1600 pixels wide, to make room.
- Closing Nexus waits a moment (8 seconds at most) while agents and their programs are stopped.
- Nexus shows a message when it stops programs that a finished task had left running.
- New setting `NEXUS_LEFTOVER_MINUTES` (default `30`): how long those programs may stay. `off` keeps them until Nexus closes.

### Good to know

- Installed desktop apps that an agent opens, such as Docker Desktop, are left running.
- On Windows, programs that an agent puts in the background can still stay behind.
- Programs left by an older version of Nexus are not recognised. Close those once by hand, or restart the computer.
