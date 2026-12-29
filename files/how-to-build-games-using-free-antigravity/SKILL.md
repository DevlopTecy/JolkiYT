---
name: realistic-game-builder
description: Build or upgrade ANY 3D game to photorealistic quality stage-by-stage (LEVEL 0 through LEVEL 9) while keeping frame rates smooth using 11 proven FPS optimization techniques. Use this skill whenever the user wants to make a realistic 3D game, upgrade flat/simple graphics to look cinematic or photorealistic, add PBR materials, lighting, fog, GTAO, planar wet reflections, bloom, volumetric mist, rain/weather, motion blur, ACES color grading, photoscanned assets (Poly Haven, GLTF/GLB), Day/Evening/Night moods, procedural Web Audio sound, or fix FPS lag / draw calls / heavy scenes in Three.js, WebGL, or another 3D engine — even if they don't mention "10 prompts" or "skill" explicitly.
---

# Realistic Game Builder

Builds or upgrades any 3D game from simple flat visuals (`LEVEL 0`) to a filmed, photorealistic look (`LEVEL 9`) **without breaking gameplay, controls, camera, or object placement**, and keeps frame rates smooth with **11 FPS optimization techniques** baked in from day one.

Works for any setting (forest road, rainy city avenue, desert canyon, interior corridor, harbor, arena, sci-fi base). Defaults target **Three.js / WebGL** in the browser; for Babylon.js, Unity, Godot, or Unreal, keep the exact same stage order, invariants, and budgets while mapping APIs to that engine.

## Reference Guides (read as needed)

- **[references/stage-pipeline.md](references/stage-pipeline.md)** — Full step-by-step spec for all 10 stages (`LEVEL 0`–`LEVEL 9`), exact numeric PBR/lighting/AO/reflection/bloom/volumetric/grading targets, photoscanned asset integration, and verification rules. Read this before implementing or reviewing any `LEVEL`.
- **[references/fps-optimization.md](references/fps-optimization.md)** — Practical implementation patterns for all **11 lag-reduction techniques**, triangle/draw-call budgets, `Fast` mode design, and real-world GLTF/foliage traps. Read this whenever designing scene architecture, importing assets, or fixing lag.

## Non-Negotiable Ground Rules

1. **Preserve gameplay first.** Do not alter gameplay rules, controls, physics, camera rigs, or world coordinates while upgrading graphics. Every visual upgrade hides behind one integer switch: `LEVEL` (`0` = untouched baseline, `9` = full realism), switchable live with keys `0`–`9`.
2. **Make every frame reproducible.** Drive all procedural placement, scatter, weather seeds, and variation from one deterministic seeded PRNG (`SEED`) so capturing `LEVEL N-1` and `LEVEL N` at the exact same timestamp produces pixel-comparable frames.
3. **One stage at a time + visual proof gate.** Never stack multiple unverified visual stages. After each `LEVEL`:
   - Capture the **same frozen moment** at the old `LEVEL` and new `LEVEL` using the headless capture script.
   - Visually inspect **both** images yourself. Ask: *"Could a stranger tell the difference in half a second?"* If not, strengthen the effect. If anything unrelated broke (placement, exposure, horizon, hero color, UI), fix it before advancing.
   - Confirm **zero console/page errors** and record draw calls, triangles, and frame rate.
4. **Honest assets & licensing.** When using photoscanned assets (e.g., Poly Haven CC0, ambientCG CC0, verified CC BY hero models), download locally into `public/assets/`, check triangle counts/file sizes before wiring them in, and log every author + license in `public/assets/CREDITS.md`.
5. **Clean HUD & mood flexibility.** Keep only the core gameplay readout on screen (e.g., speedometer, health, score). Tuck `LEVEL 0–9`, lighting moods (`Day` / `Evening` / `Night`), hero lights (`ON` / `OFF`), camera angles, audio mute, drive/control mode, and `Fast` quality mode inside one compact collapsible `Dash` drawer.

## The 10-Stage Realism Ladder

Follow these stages strictly in order — each layer relies on the buffers and lighting established by the previous one. See [references/stage-pipeline.md](references/stage-pipeline.md) for exact parameters.

| Stage | `LEVEL` | Core Upgrade | Key Verification Check |
| --- | --- | --- | --- |
| **1. Safe Foundation** | `0` | Read renderer in 5 lines; add `LEVEL` (`0–9`, keys `0–9`), fixed seed, HDR half-float buffer, single final tone map, headless capture script. | `LEVEL 0` matches the original game identically. |
| **2. Procedural Instancing** | `1` | Split world objects into small parts drawn via `InstancedMesh` across 3 depth layers (near detailed, mid simpler, far hazy silhouettes), rounded close edges, nothing blocking path/camera. | Report instance count & draw calls; zero path obstruction. |
| **3. PBR Textures** | `2` | Replace flat colors with height-matched seamless Color/Normal/Roughness/AO maps, real-world texel scale, anti-repetition variation, dark real albedos (`asphalt 0.05–0.1`, `concrete ~0.3`, max `0.8`), metalness `0` or `1`, anisotropy, max hero detail. | Side-by-side shows surface depth & crisp grazing ground detail. |
| **4. One Light + Sky + Fog** | `3` | One directional key light with cascaded shadow maps (CSM); sky cubemap → PMREM environment light (no flat ambient); warm/cool contrast; horizon-colored height fog. | Clear bright region, clear dark region, hero pops off background. |
| **5. Ambient Occlusion** | `4` | Dual-radius GTAO from depth + normals (`~1 m` + `~15 cm`) darkening **sky light only**, edge-aware blur, soft contact shadow under moving hero objects. | Inspect B&W AO buffer alone, then final lit render. |
| **6. Planar Reflections** | `5` | Half-res mirrored ground camera; roughness-driven puddles (`0.05`), darker damp ground (`0.4`), dry (`0.9`); Fresnel stretch, normal warp, no white/icy ground. | Upside-down mirror aligns directly beneath every object. |
| **7. Emissive Bloom** | `6` | Night mood; HDR emissives (`window ~2`, `lamp ~10`, `tail light ~6`); `~30` nearest pooled real lights faded by distance; multi-mip bloom (tight + wide); max 3 light colors; ~half windows dark. | Fix white-out by lowering exposure/bloom, never light count. |
| **8. Volumetric Light** | `7` | Half-res ray march (`24–32` steps) stopped at depth buffer; lamp cones, headlights/beams, far glow; blue-noise start offset + edge-aware blur; uneven drifting ground mist. | Adds depth without graying out the hero (cut in half if murky). |
| **9. Weather & Speed** | `8` | Thousands of GPU-instanced vertex-shader particles wrapped around camera (leaning with speed, lit near lamps); ground ripples/splashes/spray; per-pixel depth+reprojection motion blur (`12+` samples, hero & horizon sharp); subtle camera lag + speed shake. | Subtle — noticed mostly when toggled off. |
| **10. Color Grading** | `9` | Single final pass: ACES filmic tone map exposed for **hero** (not lamps), split toning (e.g., teal shadows / amber highlights) with hero color protected, soft vignette, frame-varying fine grain, corner-only chromatic aberration. | Compare vs real photo → list 5 biggest differences → fix 1 at a time with screenshot after each; show `LEVEL 0` vs `LEVEL 9` side-by-side + FPS at every level. |

## The 11 FPS Lag-Reduction Techniques

Apply these proactively as you build (not as an afterthought when the game already crawls). Full implementation patterns live in [references/fps-optimization.md](references/fps-optimization.md).

1. **Frustum Culling** — Partition the world into spatial chunks/sectors with valid `computeBoundingSphere()` so off-screen geometry never submits.
2. **Occlusion Culling** — Hide geometry behind distance/fog walls, behind the camera beyond a small margin, or behind opaque corridors/buildings.
3. **Draw Call Batching** — Merge static geometry sharing a material and draw repeating parts with `InstancedMesh` (aim for `< 200` draw calls even with `20,000+` instances).
4. **Billboard Impostors** — Swap far background props/trees beyond the hero ring for ultra-cheap cards or simplified matte silhouettes (never use uninspected sprite-grid sheets!).
5. **Light Baking** — Pre-bake static sky lighting into a cached PMREM cubemap and only refresh shadows/CSMs when sun angle or mood changes.
6. **Object Pooling** — Pre-allocate a fixed pool of `~30` dynamic local lights (and reusable particles/splashes/audio nodes); recycle and smoothly fade by distance instead of creating/destroying per frame.
7. **Mesh Quantization** — Compress/quantize imported GLTF/GLB assets with **Draco** (or meshopt/quantized attributes) so models load fast and stay compact in VRAM, plus include a `Fast` quality toggle that drops heavy extra variants & secondary shadow casters.
8. **Trim Sheets** — Reuse shared PBR texture atlases/sets across props, barriers, curbs, and structures instead of loading unique 4K maps per mesh.
9. **Tree Shaking** — Import specific modules/loaders (`three/examples/jsm/...`), let the bundler drop unused code, and keep runtime dependencies lean.
10. **Audio Synthesis** — Generate responsive engine, wind, rain, tire, UI, and ambient sound effects procedurally with **Web Audio API** (zero large MP3/WAV packs, instant pitch/filter tracking with velocity/RPM).
11. **Procedural Generation** — Generate tracks, layouts, scatter rules, foliage clusters, and seamless micro-detail deterministically from one seed instead of shipping massive hand-baked level files.

## Hard-Won Real-World Pitfalls (check before every build)

- **Re-center packed multi-variant GLTFs.** Libraries like Poly Haven often lay variants (`a`, `b`, `c`, `d`) side-by-side in scene space inside one `.gltf` (offsets of `1–3+ m`). Applying `matrixWorld` without translating each variant's `Box3` base back to `(0, minY, 0)` (or trunk bark base for trees) throws scaled props straight onto the road/path.
- **Inspect alpha/leaf texture sheets visually first.** Some downloadable "leaf" packs are rigid `3×3` or `4×4` sprite grids with wide empty gaps. Never map those whole onto planes — use real 3D photogrammetry clusters up close and smooth organic matte silhouettes in distant fog.
- **Keep overhead canopies Y-up.** Tilting a wide horizontal tree `90°` on `X` then spinning `Y` drops its wide span into the camera lane. Keep mild tilt (`±0.05 rad`) with high base clearance and flattened `scale.y` if bridging overhead.
- **Protect hero emissives & materials.** When swapping GLTF materials, check **both** `material.name` and `mesh.name` (e.g., a taillight lens named `brakes` should not be overwritten with brake-disc steel). Keep non-metallic clearcoat lacquers low in metalness so colored moonlight doesn't tint them muddy olive/gray.
- **Put split toning & grain in sRGB display space** (after ACES tone mapping), and ensure `Fog` / `ShaderMaterial` uniforms re-sync on first compile and mood switches (`Day` / `Evening` / `Night`).
- **Avoid flat-shaded indexed/non-indexed surprises.** `IcosahedronGeometry` in Three.js is non-indexed (flat-shaded even after `computeVertexNormals()`); use indexed `SphereGeometry` or weld vertices when building smooth organic distant crowns.

## Workflow Summary

1. **Inspect first:** Read the existing codebase and summarize how a single frame renders in 5 lines. Confirm target engine, setting, hero object, and key lighting mood.
2. **Build `LEVEL 0` + capture harness:** Set up `LEVEL`, `SEED`, HDR composer, `scripts/capture.mjs`, and `scripts/stitch.mjs`. Verify `LEVEL 0` screenshot matches baseline.
3. **Execute stages sequentially** (`LEVEL 1` → `LEVEL 9`) using [references/stage-pipeline.md](references/stage-pipeline.md), weaving in the 11 FPS techniques from [references/fps-optimization.md](references/fps-optimization.md).
4. **Upgrade hero & environment assets (optional/requested):** Add photoscanned GLTF/GLB assets, `Day`/`Evening`/`Night` + flashlight toggles, procedural Web Audio sound, and compact `Dash` drawer.
5. **Final photo comparison & report:**
   - Compare `LEVEL 9` against a real photo of the target setting; list the **5 biggest differences**, fix one at a time, and inspect a screenshot after each fix.
   - Show **`LEVEL 0` vs `LEVEL 9` side-by-side**.
   - Report a **per-level FPS table** (explicitly noting headless software-renderer vs real-GPU results!).
   - Close with: **Changed** / **Verified by** (commands + screenshot links + zero errors) / **Not verified** / **Next step**.
