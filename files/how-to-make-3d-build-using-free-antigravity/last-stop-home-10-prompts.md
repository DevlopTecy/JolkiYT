# LAST STOP HOME: a night bus game in 10 prompts

**How to use:** paste the prompts one at a time, in order, into an AI that can write and run code. Start the next one only when the last one works. Keys **0 to 9** switch between graphics levels, so you can compare.

**The game:** you ride a night bus home in the rain, head against the window. Guide one raindrop down the glass, merging others to make it bigger. Stay awake enough to hear your stop, and ring the bell in time.

**End every prompt from 2 to 10 with this line:**
> Take a screenshot of the same moment at the old and new LEVEL and look at both. If the difference is not clear at phone size, make it stronger. If gameplay, controls or positions changed, fix that. Then show me both.

---

## Prompt 1: The game, plain (LEVEL 0)

Build a browser game with three.js as one HTML file, upright 1080x1920, also playable on a wide screen.

**View:** inside a bus, seat by the left window, camera from the aisle side behind the rider's shoulder. Rider and window stay in view.
**Drop:** left/right arrows, A/D or finger drag steer one drop on the glass. Touching small drops merges them and adds size and points. Big drops run faster and are harder to steer. A drop that reaches the bottom is banked and a new one starts.
**Bus:** cruises at 8.3 m/s, brakes gently over 4 s, waits 4 s, pulls away at 1.2 m/s². Drops run backward while cruising, lean forward when braking, fall straight down when stopped.
**Sleep:** a meter fills slowly. Full means the eyes close and sound muffles. Tap Space or the screen twice to wake.
**Stops:** four stops with generic names. Yours is the fourth. Its announcement is soft. Press B or the bell button while approaching it.
**Win:** ring in time and get off. **Lose:** miss it and ride to the depot. Show score and restart. A run lasts about 3 minutes.

Use plain shapes and flat colors. Seed all randomness. Put every later visual upgrade behind one number, LEVEL 0 to 9, switched live. Render to an HDR buffer with one tone mapping step at the end. Write a script that plays to a chosen moment, freezes and takes a screenshot at any LEVEL. Play a full win and a full loss, then show me LEVEL 0.

---

## Prompt 2: Fill the world (LEVEL 1)

The world is empty. Build it with seeded, instanced parts.
**Inside:** seats, a scratched handrail, window seal, ventilation slot, hand straps, two other passengers as dark shapes far ahead.
**Outside:** shopfronts and houses of different widths with generic signs (TEA, BOOKS, BAKERY, FLOWERS, PHARMACY), a tea stall, parked bicycles, a petrol-station canopy, trees, puddles, shelters with bench and lamp, then a steel bridge, a black river and a far city.
Three depth layers. The route is built once from start to end and never wraps. Nothing may hide the player's drop. Report instance and draw-call counts.

## Prompt 3: The rider and real surfaces (LEVEL 2)

Build the rider: an adult, seated, black wavy hair to the jaw, a few strands pressed on the glass, dark charcoal jacket, soft hood down, deep teal knitted muffler, white earphone wire, canvas backpack on the lap held with both arms. Keep the face in three-quarter profile, never a close frontal view. Add soft skin shading and separate lashes.
Replace flat colors with materials that have color, normal, roughness and occlusion from one shared height map: fabric weave, knit loops, worn seat, scratched steel, wet road. Glass gets faint scratches, wipe marks, corner dust and fingerprints.

## Prompt 4: Light that makes sense (LEVEL 3)

Night, one lamp at a time doing the work. Street lamps 2200 K, shop windows 2700 to 3200 K, one pharmacy 5500 K, dim cool ceiling light. No two equal, inverse square falloff, every light has a visible source.
Lamps sweep across the face from front to back as the bus passes. The far side of the face stays in shadow. Keep one table of lamps that glass, skin, rain and interior all read. Sharp shadows near the camera. Fade lights in and out so nothing pops.

## Prompt 5: Nothing floats (LEVEL 4)

Add ambient occlusion in two sizes, about 0.5 m and 5 cm, on indirect light only. Add contact shadows under arms, backpack, hair, temple against the glass and objects in shelters. The temple must touch the glass, not float or pass through. No halos around edges. Show the occlusion alone, then the final picture.

## Prompt 6: The glass and the drops (LEVEL 5)

This is the most important level.
Up to 6,000 drops, 1 to 8 mm, mostly small. About 60 runners that stick, run, merge and leave clean tracks. Motion follows gravity, air flow and braking.
Each drop is a lens: it shows the outside upside down, with a dark edge and one highlight. Render the outside into its own texture for this.
The face reflects in the glass where the outside is dark and fades where it is bright.
Drops cast small moving shadows and bright spots onto the cheek.
The player's drop must stay easy to find by a brighter rim, without looking like a game icon.

## Prompt 7: Glow and reflections outside (LEVEL 6)

Lamp cores, windows and signs glow using values above 1 in the HDR buffer. Add a tight glow plus a faint wide one, and a soft warm ring around lamps. Leave many windows dark. Add broken reflections on the wet road. Only light sources glow. If the picture turns milky, lower bloom and exposure.

## Prompt 8: Light in the air (LEVEL 7)

Add thin wet haze, soft cones under lamps, steam at the tea stall and mist over the river. Beams stop behind objects. Haze thicker near the ground, drifting slowly. Contrast on the rider and the player's drop stays.

## Prompt 9: Weather, motion and sound (LEVEL 8)

**Picture:** rain visible mainly near lamps, none under shelters. Motion blur outside, rider and player's drop sharp. Head and body lag behind braking and starting. Engine vibration under 2 mm, road bumps at uneven times, breathing 14 a minute, slow blinks. Rain stops after the third stop. On the bridge the wind sweeps old drops away and the city opens across the river.
**Sound, made in code:** roof drumming, ticks on glass, hiss on the road, engine pitch following speed, brake hiss, doors, two bells, quiet voices without words. No music. Muffle sound as sleep rises. Volume and mute controls.
The player's drop must still be controllable when the rain ends: it is the last one left.

## Prompt 10: Make it look filmed (LEVEL 9)

Final pass: shallow depth of field on the glass and face, round bokeh, AgX tone mapping, petrol shadows, amber highlights, soft vignette, fine changing grain.
Palette: #0C1116 night, #2A3038 jacket, #FFB366 lamps, #9FC1CC cold window, #7A4A24 interior, #1F7A6E muffler only.
Ending: after a win the rider opens both eyes, one slow blink, and a breath fogs a small oval on the glass.
Then compare LEVEL 9 with what a real photo from a rainy night bus would show. List the five biggest differences and fix them one at a time.
Play from start to finish by win and by loss, try touch and keyboard, check the console. Show LEVEL 0 and LEVEL 9 side by side and the frame rate at every LEVEL. Aim for at least 50 fps at LEVEL 9, with automatic lower settings for slow devices.
