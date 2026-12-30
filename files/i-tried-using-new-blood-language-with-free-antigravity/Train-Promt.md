# Train-Promt

## LEVEL 1 — Procedural instancing

My world is too empty. Fill it using procedural instancing. The setting is [a big city avenue]. Split the buildings or objects into small parts (for a city: wall panels, window frames, ledges, balconies, pipes, lamps, signs, wires) and draw each part type as one InstancedMesh. Write rules that place thousands of copies with a seed: vary height, width, spacing, rotation and color, but follow how the real place is built. Lamps stand in a line, pipes run down walls, signs hang above doors. Build three layers of depth: detailed near me, simpler behind, plain silhouettes far away with a little haze. Round off the hard edges on the objects closest to the camera. Nothing may block the path or the camera. Tell me the number of copies and draw calls when you're done.
(End with: "Take a screenshot of the same moment with the old LEVEL and the new one, and look at both yourself. If a stranger couldn't see the difference in half a second, make it stronger. If anything else changed, fix it. Then show me both.")

## LEVEL 2 — PBR textures

Replace every flat color with PBR materials. For each surface I can see ([brick, concrete, painted metal, asphalt, glass]) make a seamless set: color, normal, roughness and ambient occlusion. Generate all maps of one material from the same height data, so cracks and joints line up in every map. Use real sizes. A brick is 21 cm wide, a paving stone about 40 cm. Check them against the height of a door. Hide the repetition: blend in large soft stains, dirt near the ground, rust under metal edges, and shift the color a little per object. Real surfaces are darker than you think: asphalt about 0.05 to 0.1, concrete about 0.3, nothing above 0.8. Metalness is 0 or 1, not in between. Turn on anisotropic filtering, so the ground stays sharp in the distance. Give the main object, [my car], the most detail: panel gaps, scratches on the edges, dirt low down.

## LEVEL 3 — One light that makes sense

Light the scene like a real place at [dusk, just after sunset]. Right now everything is equally bright, and that is why it looks fake. Pick one main light and give it a direction, a color and shadows. Use cascaded shadow maps, so shadows are sharp near me and don't flicker far away. Light the shadows with the sky, not with a flat ambient color: render the sky into a small cubemap, run it through PMREM and use it as the environment map. Make the main light and the sky different colors, one warm and one cool. Add height fog in the color of the sky at the horizon, so far things fade. The picture needs a clear bright area, a clear dark area, and the main object must stand out from what is behind it.
(End with the screenshot comparison rule above.)

## LEVEL 4 — Ambient occlusion

Things look like they float. Add ground truth ambient occlusion (GTAO) from the depth and normal buffers. Use two sizes: about one meter for corners and the space under objects, about 15 cm for small gaps. Darken only the sky light. Never darken direct light, lamps or anything that glows. Blur it with a filter that respects edges, so there are no halos around objects. Add a soft contact shadow under [my car] and every moving object. Show me the occlusion alone in black and white, then the finished picture.

## LEVEL 5 — Planar reflections

It has just rained. Turn the ground into a mirror using planar reflections. Render the scene a second time from a camera mirrored below the ground, at half resolution, and read that picture in the ground shader. Use the roughness map: puddles about 0.05 and flat, damp ground about 0.4 and darker, dry ground about 0.9. Puddles collect in low spots and along edges, with soft borders. Sharp in the puddles, blurred and stretched towards me on damp ground, almost nothing on dry ground. Stronger at a flat angle (Fresnel). Bend the reflection slightly with the ground's normal map. Wet ground gets darker, never white. If it looks like ice, the reflection is too strong. Every object must appear upside down exactly below itself. Check that with a screenshot.
(End with the screenshot comparison rule above.)

## LEVEL 6 — Emissive bloom

Switch the lights on. Make it night and let [signs, windows, lamps, tail lights, engines] light the scene. Give those materials emissive values well above 1 in the HDR buffer: a window about 2, a lamp about 10, a tail light about 6. Put real lights at the brightest ones, so they color the walls and the ground around them. Only use the nearest 30 or so and fade them in and out by distance, so nothing pops. Add bloom with a chain of smaller and smaller blurs: a small tight glow plus a wide faint one. Only bright values may glow. Leave about half the windows dark. Use three light colors at most: [warm amber, red, a little cyan]. If the picture turns into a white fog, lower the exposure and the bloom, not the number of lights.

## LEVEL 7 — Volumetric light

Make the light visible in the air. Add volumetric light with a thin mist. March along each view ray in 24 to 32 steps at half resolution, and stop at the depth buffer so beams go behind objects. Lamps get soft cones, headlights get two beams, and the far end of the scene gets a glow. Move the start of each ray with blue noise and then blur the result with respect to edges, so no steps are visible. Make the mist thicker near the ground and slightly uneven, and let it drift slowly. The mist should add depth. If the main object loses contrast, use half as much.
(End with the screenshot comparison rule above.)

## LEVEL 8 — Weather and speed

The picture is still too clean and too still. Add movement in the air and motion blur. Add [light rain, or dust, snow, leaves] as a few thousand GPU instances moved in the vertex shader, wrapped in a box around the camera. Thin and faint, brighter near lamps, leaning with my speed. Where it lands, show it: small ripples in puddles, tiny splashes, spray behind [my car]. Add motion blur per pixel: work out where each pixel was one frame ago from the depth and the last camera matrix, also for moving objects, and blur along that line with 12 or more samples. [My car] and the far distance stay sharp. Give the camera weight: it follows with a small delay and shakes very slightly at high speed. Keep it subtle. I should notice it only when you turn it off.

## LEVEL 9 — Color grading

Make it look like it was filmed. Do this last, in one final pass. ACES filmic tone mapping, with the exposure set for the main object, not for the lamps. Color grading: [teal] in the shadows, [amber] in the bright parts, slightly less saturation overall. Protect the color of the main object. Small lens flaws: a soft vignette, fine grain that changes every frame, a tiny bit of color fringing in the corners only. Then compare LEVEL 9 with a real photo of [a rainy city street at night]. List the five biggest differences you can see, fix them one at a time, and show me a screenshot after each fix. At the end, show me LEVEL 0 and LEVEL 9 side by side, and tell me the frame rate at every LEVEL.
(End with the screenshot comparison rule above.)
