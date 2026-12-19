---
name: tiny-phuket
description: Build or customize the Tiny Town EP73 interactive Phuket island game with its 32 starting districts, cinematic tour, fictional zombie evacuation, or the 30-person street exercise. Use for เกมภูเก็ต, จำลองซอมบี้บนเกาะ, คืนวิกฤตภูเก็ต, or a Tiny Phuket offline HTML or static web build.
---

# Tiny Phuket

Use the actual island, roads, people, vehicles and evacuation systems bundled here. The geography is specific to Phuket. For a request to move the game elsewhere, explain what new map data and scene work would be needed. Do not silently relabel the island.

## Create a playable scene

Use Node.js 20 or newer. Resolve `ROOT` to the folder containing this file. Run the commands in the user's output folder, using fresh filenames. The builder resolves all game assets from its own directory. It needs no extra packages or network access.

- For a zombie scenario, run `node "ROOT/build.mjs" zones` and choose the requested Thai name. Resolve clear aliases such as Patong to ป่าตอง, Old Town to เมืองเก่า and airport to สนามบิน. Default to เมืองเก่า when no district is specified. If the place is ambiguous, offer the actual choices.
- Build with `node "ROOT/build.mjs" offline phuket.html --zone "ป่าตอง" --speed 2`. Replace the example zone and speed. Speed defaults to 1. The selected district starts with the simulation paused. The player presses เริ่มระบาด to start. Keep a single origin and allow the player to switch districts.
- For a peaceful city or travel scene, omit both options to open on Thalang Road. Use `--tour` to start the camera tour. For a static site replace `offline phuket.html` with `web phuket-site` and serve that folder over HTTP. Deployment requires a request to publish.
- For the small exercise run `node "ROOT/street.cjs"`. At 3, 6 and 12 metres, 4, 14 and 29 out of 30 reach the exit in 45 seconds. Keep this exercise separate from the island model.

## Customize and verify

For source edits, copy this skill directory into a fresh project folder, including data, credits and licenses. Edit and rebuild that copy. Read [the kit guide](README.md) for more options. Camera views are indexed from zero in `src/plan.json`. Use `src/fronts.json` for district names and connected roads, `src/outbreak.js` for simulation, `src/alarm.js` for camera and controls, and `src/surge.js` for instanced crowds. Each district tracks 256 individuals and 3,840 grouped people. All scenarios are fictional.

In a WebGL browser, check the requested starting mode and district, start and pause, switch between the horde and island cameras, and return to the city. Check a narrow viewport when possible. Report any untested interactions. Deliver the playable output, edited source if applicable, and brief controls in the user's language. Keep the in-game attribution and [credits](CREDITS.md).
