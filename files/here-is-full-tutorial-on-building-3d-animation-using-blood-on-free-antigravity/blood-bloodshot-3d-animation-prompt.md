# Cinematic 3D Animation Prompt (Blood & Bloodshot)

Build a cinematic 3D animation purely in code using Blood and Bloodshot (no Blender, no Unreal, no external paid assets).

## Config (Edit These)

- **Scene idea:** [e.g., Car chase between robber and police on London Bridge]
- **Hero subject(s):** [e.g., Sculpted dark GT coupe + modern police estate]
- **Setting & landmarks:** [e.g., 1973 London Bridge, Southwark waterfront, Tower Bridge downstream, 360° city skyline + distant mountain ridges]
- **Time & weather:** [e.g., Night rain, just after rain / active light rain]
- **Duration & format:** [10 seconds · 1920x1080 · 60 fps · H.264 + AAC 48 kHz]
- **Camera style:** [5 cinematic cuts — wide establishing, low front-3/4, rear chase, side tracking drift, dramatic wide finale]
- **Color palette (max 3 accents):** [warm amber, red, subtle cyan]
- **Drive/cache rule:** Keep all builds, caches, and temp outputs on [D:]

## Workflow & Quality Rules

1. Ask 3–4 short clarifying questions first (install drive, exact real-world landmark/reference style, target FPS, lighting/weather) before writing scene code.
2. Check Blood/Bloodshot APIs in the cloned repo — never invent functions, flags, or shader options.
3. Build a clean modular project under `src/examples/studies/<project_name>/` (pose/math, procedural textures, geometry/landmarks, instanced environment, hero assets, cameras, audio, main).
4. Lock every upgrade behind a CLI switch (e.g., `--set level=0..9` and `--set photo_fix=0..5`). Never delete or overwrite the working LEVEL 0 baseline.
5. Proof-gate every step:
   - Run lint cleanly (0 errors, 0 warnings) before rendering.
   - Render the EXACT same camera frame before and after each LEVEL, stitch side by side, and inspect both visually.
   - If the visual improvement isn't obvious in half a second, strengthen it before moving on.
   - Keep camera paths and roads clear — nothing may clip into or block the hero.

## Phase A — Working Prototype (LEVEL 0)

- Build the complete animation, camera cuts, motion physics, and synced procedural audio (engine, sirens/ambience, smooth fade-in/out envelopes so there are zero start/end clicks).
- Render a full draft clip + contact sheet, verify frame count/audio, and show me the result before upgrading.

## Phase B — Step-by-Step Photorealism (LEVEL 1 → LEVEL 9)

- **LEVEL 1 — Procedural instancing:** Split surroundings into modular parts (panels, frames, ledges, poles, bollards, rails, pipes, wires) across 3 depth layers (detailed near, simpler mid, silhouettes far with haze). Report instance, mesh, vertex, and triangle counts.
- **LEVEL 2 — Height-coupled PBR textures:** Generate seamless 2K maps (color, normal, roughness, AO) from one shared heightfield per material so joints/cracks align. Use real-world scale, dark realistic albedos (asphalt ~0.05–0.1, concrete ~0.3, nothing >0.8), binary metalness (0 or 1), breakup stains/dirt/rust, and anisotropic filtering. Give the hero asset the highest detail (bevels, panel gaps, trim, subtle dirt low down).
- **LEVEL 3 — One coherent light:** Pick one directional key light with crisp shadows, a physical HDR sky environment (opposite color temperature from key), and horizon-matched height fog. Clear bright/dark contrast with the hero separating cleanly from the background.
- **LEVEL 4 — Ambient occlusion:** Add contact shadows and crevices darkening indirect sky light only (never emissives or direct lights). Show a pure black-and-white AO pass, then the lit frame.
- **LEVEL 5 — Wet planar reflections:** Drive wetness from the roughness map (puddles ~0.05 mirror, damp ~0.4 darker albedo, dry ~0.9). Collect puddles naturally at low spots/edges with soft borders and Fresnel reflection bent by normals — wet surfaces darken, never look white or icy. Verify reflections line up upside down directly below every object.
- **LEVEL 6 — Night lighting & bloom:** Switch on HDR emissives (windows ~2, lamps ~10, brake/tail/strobes ~6) using at most 3 accent colors, multi-mip tight+wide bloom, and capped nearest real lights fading smoothly by distance. Leave ~85–88% of city windows dark (only ~12% lit with realistic warm/cool variation).
- **LEVEL 7 — Volumetric mist:** Add subtle depth-aware mist with lamp cones, headlight beams, and faint horizon glow. Keep it restrained — if the hero loses contrast, cut density in half.
- **LEVEL 8 — Weather, motion & camera weight:** Add thin slanted GPU-instanced rain needles (never blocky columns), puddle ripples, tire spray behind moving vehicles, per-frame motion feel, subtle damped camera follow lag, and micro-shake at high speed.
- **LEVEL 9 — Filmic color grade:** Finish in one pass with ACES/AgX tone mapping exposed for the hero (not lamps), cool shadows / warm highlights, subtle saturation control, soft vignette, fine film grain, and slight corner chromatic aberration.

## Phase C — Reference Photos & 5-Fix Critique

If I drop real reference photos at any point, rebuild landmarks and skylines to match them directly:

- Sculpt true 3D piers, pilasters, cornices, recessed windows, and beveled silhouettes (never flat striped window boxes or oversized boxy fenders).
- Compare LEVEL 9 against the real photos, list the 5 biggest visual differences, fix them one by one behind `photo_fix=1..5`, and show me a before/after capture after every fix.

## Phase D — Final Render & Honest QA

1. Run full lint (0 findings), render all frames at [1920x1080 @ 60 fps], and mux the final audio mix.
2. Verify with ffprobe/QA: resolution, codec, fps, frame count, exact duration, zero black/frozen frames, LUFS/true-peak headroom, zero clicks/clips, and AV sync.
3. Show me: LEVEL 0 vs LEVEL 9 side by side, a contact sheet of the final render, exact file paths, real scene counts, exact render time, and any remaining limitations (e.g., WCAG flash warnings or anything you could not verify live).

> **Note:** Blood and Bloodshot are early pre-alpha open-source projects by Anomaly (github.com/anomalyco/blood & bloodshot).
