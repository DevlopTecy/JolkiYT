# Real-World 3D City in Blender + Antigravity — Prompt & Used Skills Only

This file contains **only** the reusable prompt and the specific 3D skills/techniques actually used to build the **West Shinjuku, Tokyo** city video (`Blender 5.3.1` + `BlenderGIS` + `Buildify 1.0` + `MCP for Blender` + `Antigravity`).

> **Honest data note:** `BlenderGIS` imports public **OpenStreetMap** footprints and heights — **not** Google Maps 3D photogrammetry tiles — so every block stays clean, modular, and editable for games and renders.

---

## Part 1 — Copy-Paste Prompt

Paste this into Antigravity with **MCP for Blender** connected to an open Blender scene. Swap the `[BRACKETS]` for your own city.

```text
Inside my open Blender scene, build a cinematic real-world 3D city district for games using only free tools (BlenderGIS + Buildify 1.0 + Python/MCP):

1. REAL CITY DATA (BlenderGIS / OpenStreetMap)
   - Import OpenStreetMap buildings (including stepped building:part roofs), roads, walkways, and parks for [CITY / DISTRICT, e.g., West Shinjuku, Tokyo] at true metric scale (local UTM EPSG projection).
   - Expand flat ground and distant city blocks far enough so the horizon never shows a hard edge.
   - Save a clean .blend checkpoint and render an aerial preview to verify scale and alignment.

2. THIRD-PERSON STREET CHECK
   - Drop a ~1.77 m 3D human character standing on a main avenue (raycast exact road/sidewalk Z so shoes never float).
   - Add 3rd-person game cameras (over-the-shoulder, low follow, wide) and render day + night previews.
   - Fix any issues that aerial views hide: boxy cars, blob trees, floating roofs, oversized lamp glare, or awkward framing.

3. BUILDIFY + PROPS + HERO UPGRADE
   - Adapt Buildify 1.0 on a working copy (never overwrite the original kit) — test one footprint first.
   - Build recessed glassy facade bays with mullions, projecting spandrel ledges, concrete/stone frames, and realistic floor counts (fewer floors/windows than noisy default grids).
   - Delete orphaned old flat roof/parapet/HVAC faces left inside Buildify footprints so no overhanging slabs remain.
   - Replace placeholder trees with flared, tapered branching trunks and varied alpha leaf-card clusters with open sky gaps (check alpha sheets first).
   - Replace boxy cars with detailed sedans (clearcoat paint, dark matte tires, multi-spoke alloys, clear glazing, head/tail lights).
   - Add grounded street props following real placement rules: [LOCAL LANGUAGE, e.g., Japanese] traffic lights, streetlights in lines, park benches, steel guardrail fences, tactile curb blocks, and 3 crisp [LOCAL LANGUAGE] billboards (orient faces toward camera).

4. 8K PBR, WEATHER, LANDMARK & CINEMA PASS
   - Generate or apply 8K PBR road asphalt maps (albedo, roughness, normal) derived from shared height data, with anisotropic filtering enabled.
   - Build a 3-layer distant mountain/landmark silhouette ([LANDMARK, e.g., Mt. Fuji]) getting paler with depth, plus layered procedural clouds.
   - Day pass: golden-hour directional sun + physical sky environment + Mist/height fog matched to horizon color.
   - Rain pass (day & night): thin silky diagonal rain threads (~2–5 mm wide, never thick white rods), wet darkened asphalt, Fresnel puddle reflections, and subtle ripples.
   - Night pass: warm street lamps (~2700 K), cooler shop spill (~4000 K), selective lit office-suite window bands (leave many windows dark), and restrained far-city sparkle on top-down views.
   - Compositor finish (one pass): scene-linear HDR -> AgX view transform -> Fog Glow bloom only on real bright lights -> subtle teal-shadows / amber-highlights grading -> soft vignette -> tiny edge lens dispersion.

5. VERIFY & EXPORT
   - Render fast previews first (day, rainy day, night, rainy night, day top view, night top view), inspect every image yourself, fix any clipping, dark backward billboards, black roof overhangs, or blown-out highlights, then render final 1920x1080 frames.
   - Note: Before exporting to Unreal, Unity, or Godot, realize Buildify Geometry Nodes instances, bake procedural shaders to tiled PBR maps, and generate LODs + culling distances.
```

---

## Part 2 — Only the Skills Used in This Video

Trimmed directly from the modular skill files actually loaded during this build (`engines/blender-local.md`, `core/3d-light-sky-surfaces.md`, `core/3d-world-motion-camera-sound.md`, `core/3d-more-upgrades.md`, `modules/specialist-3d.md`, and `Mega Skills/3d-production-references.md`).

### A. Local Blender City Tools
- **BlenderGIS:** Real-world OpenStreetMap footprints, roads, parks, and stepped `building:part` heights in metric UTM coordinates. Test import scale and alignment before building the district.
- **Buildify 1.0:** Modular Geometry Nodes facades driven by editable footprints. Always work on a copy, verify one footprint first, and match module dimensions cleanly to the wall bay (`4.5 × 4.35 m` in Tokyo).
- **MCP for Blender:** Gives the AI live viewport visibility and direct Python (`bpy`) execution inside the open scene.

### B. Light & Shadow
1. **Low sun from the side (5–15°):** Golden-hour directionality and long street shadows instead of flat midday light.
2. **Ambient occlusion / contact grounding:** Darken tight corners and beneath shoes, wheels, benches, and fences so nothing looks like it floats.
3. **Night city light hierarchy:** Warm street lamps (`~2700 K`), cooler shop/billboard spill (`~4000 K`), selective lit office-suite bands (leave many windows dark so the skyline never turns into TV-static confetti).
4. **Sky as environment light:** Physical sky drives both the visible backdrop and indirect/specular lighting instead of flat grey ambient.
5. **Subtle rim separation:** Back/side light separates the foreground character and hero skyscrapers from the hazy skyline.

### C. Sky, Weather & Atmosphere
1. **Gradient / generated sky matched to hour:** Deepened navy night sky and warm horizon golden hour — never a flat solid color.
2. **Layered clouds:** Slow volumetric-style cloud silhouettes breaking up open sky.
3. **Height / Mist fog matched to horizon:** Blends far city blocks and mountains cleanly into the horizon without washing out foreground contrast.
4. **Thin silky rain threads:** Slender streaks (`~2–5 mm` wide), brighter near lamps — never thick white columns.
5. **Wet ground & puddle reflections:** Darkened porous asphalt, lower roughness in puddles, Fresnel reflections stronger at grazing angles, subtle ripples.
6. **Three-layer mountains:** Near, middle, and far silhouettes getting paler with distance (snowline perturbed organically with noise, never a flat stripe).

### D. Surfaces & Textures
1. **Correlated PBR maps from shared height data:** Albedo, roughness, and normal aligned so cracks, seams, and wet spots match (`8K` asphalt maps + `8K` Japanese billboards).
2. **Break up tiling repetition:** Blend broad low-frequency stains/wear patches so wide roads and walls never show obvious stamps.
3. **Glass with physical reflectance (IOR ~1.5):** Clean sky and sun reflections across skyscraper curtain walls without flat mirror blocks.
4. **Anisotropic filtering:** Keeps road markings, crosswalks, and tactile strips crisp into the distance.
5. **Recessed window reveals:** Real jamb/spandrel depth (`100–200 mm+`) so facades show parallax when the camera moves.

### E. Shapes, Architecture, Foliage, Vehicles & Props
1. **Bevel / round hard edges:** Near-camera geometry catches clean specular edge highlights.
2. **Replace primitive placeholders:** Swap bare boxes and lollipop blobs with recognizable silhouettes at street level.
3. **Stepped massing & curtain-wall rhythm:** Base volume + set-back upper tiers (`building:part`), projecting spandrel ledges, mullions, and realistic floor counts.
4. **Seeded instancing with variation:** Shared meshes with subtle seeded height/color/angle variation keep districts rich and reproducible.
5. **Real-world placement rules:** Streetlights in even lines, traffic lights at crosswalks, guardrails along curbs, benches beside walks, yellow tactile strips at crossings.
6. **Hero & landmark priority:** Spend the most detail on the foreground avenue, 3D man, nearby props, billboards, and distant Mt. Fuji landmark.
7. **Branching trees with leaf-card gaps:** Flared, tapered trunks splitting into visible forked limbs populated with varied alpha leaf-card clusters and open sky gaps. Always inspect alpha sheets first to reject rigid sprite-grid gaps.
8. **Detailed vehicles:** Correct wheelbase/clearance, clearcoat body paint, matte rubber tires, 5-spoke alloys, clear cabin glass, and aligned head/tail lights.

### F. Camera & Cinematic Finish
1. **Real lens & leading lines:** `35–50 mm` street/3rd-person lens; avenue lanes and crosswalk converge toward the subject.
2. **Off-centre framing & wide payoff:** Balance foreground character/billboards with skyline breathing room, then contrast street shots with wide aerial top views.
3. **Single HDR output transform:** Keep lighting/compositing scene-linear HDR and apply `AgX` once at output.
4. **Exposure metered for the hero:** Protect the character and buildings instead of blowing out lamps or underexposing streets.
5. **Two-sided teal & amber color grade:** Cool shadows paired with warm highlights (subtle, protecting whites and billboards).
6. **Bloom only from real bright lights:** Soft `Fog Glow` above diffuse white so signage stays readable.
7. **Subtle optical finish:** Gentle vignette and tiny corner lens dispersion — kept restrained so UI/text and architecture stay sharp.

### G. Production Checks & Blender 5.3.1 Notes (Learned in This Build)
- **Preview before final:** Render fast low-res previews for Day, Rainy Day, Night, Rainy Night, and Top Views before launching full `1920×1080` renders.
- **Overpass XML `<bounds>`:** Add `<bounds>` if an Overpass extract omits it before projecting in `BlenderGIS`.
- **Blender 5.3.1 API specifics:**
  - `ShaderNodeTexSky`: use `sky_type='MULTIPLE_SCATTERING'` and `aerosol_density` (no `'NISHITA'`).
  - Geometry Nodes inputs: `mod.properties.inputs.Input_*.value` (no `mod["Input_5"]`).
  - Compositor: use `scene.compositing_node_group` (no `scene.node_tree`).
  - `CompositorNodeColorBalance`: socket-based (`inputs['Type']`, RGBA `Lift`/`Gamma`/`Gain` sockets).
  - `CompositorNodeGlare`: socket-based — explicitly set `inputs['Type'].default_value = 'Fog Glow'` (defaults to `'Streaks'`).
  - `ShaderNodeMix`: match sockets by both `name` and `type` (`RGBA` vs `VALUE`).
  - `mesh.materials`: assign materials **before** `bm.to_mesh(mesh)` (clearing afterward resets `material_index` to `0`).
- **Buildify roof cleanup:** Remove orphaned old roof/parapet/HVAC faces inside `BFY_*` footprints so they do not form black overhanging caps.
- **Exact ground contact:** Use `ray_cast` onto the road mesh surface for the character, crosswalk, and street props so nothing floats.
- **Free tool references:**
  - Blender: https://www.blender.org/
  - BlenderGIS: https://github.com/domlysz/BlenderGIS
  - Buildify 1.0 by Pavel Oliva (free / `$0+` on Gumroad)
  - MCP for Blender: https://github.com/ahujasid/mcp-for-blender
  - Blender Distribute Points on Faces docs: https://docs.blender.org/manual/en/5.1/modeling/geometry_nodes/point/distribute_points_on_faces.html
  - Blender Render Passes docs: https://docs.blender.org/manual/en/latest/render/layers/passes.html
