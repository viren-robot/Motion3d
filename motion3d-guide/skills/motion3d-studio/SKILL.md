---
name: motion3d-studio
description: Plans a 3D video for the motion3d renderer, covering shots, scene layout, materials, lights, camera keyframes, sculpting, titles, transitions, export presets and voiceover timings. Use when the user wants to plan, storyboard or outline a motion3d video.
allowed-tools: Read, Grep, Glob, LS
---

# motion3d studio: planning 3D videos

Use this skill to plan a video. Do not run commands and do not install anything. Write a plan the user can use with the motion3d renderer.

## Workflow

1. Confirm the goal: length, audience, aspect ratio and whether there is narration.
2. Pick an export preset (see below).
3. Break the video into shots. Give each shot a name, a start time, a duration and a one-line purpose.
4. For each shot, describe the scene: layout, materials, lights, camera keyframes and any sculpted or animated objects.
5. Add titles, lower-thirds, end cards and transitions on the timeline.
6. Write voiceover cues with their times and estimated lengths.
7. Check that the total duration matches the sum of the shot durations.

## Shots

- Keep each shot to one idea. Aim for 3 to 8 seconds per shot in a short piece.
- Name each shot in the form `shot-01-orbit`, so the scene file can match it.
- Give the scene file a path such as `scenes/shot-01-orbit.js`.

## Scene layout

- **Grid:** equal spacing in rows and columns. Good for comparing items.
- **Circle:** items on a ring around the origin. Good for showing options or a loop.
- **Single hero:** one central object with space around it. Good for product or title moments.
- Keep the floor and the backdrop simple, so the subject reads clearly.

## Materials

- **Glossy:** a smooth, coloured surface with a clear coat. Use it for hero objects.
- **Metal:** strong reflections with a low roughness. Use it for hardware or accents.
- **Glass:** transparent and refracting. Use it sparingly, because it is slow to render.
- **Matte:** rough and non-reflective. Use it for floors and background objects.
- **Custom shader with UVs:** a ShaderMaterial that uses texture coordinates and a time value. Plan its effect in words, such as a moving gradient or a pulse, and say which UVs it needs.

## Lights and shadows

- Use a three-point setup: a key light that casts shadows, a fill light and a rim light.
- Place the key light above and to the side of the subject, so its shadow falls on the floor.
- Plan one shadow-casting light per shot. More lights make the render slower.

## Camera keyframes

- Give each keyframe a time, a position, a point to look at and, when needed, a field of view.
- Use at least two keyframes per moving shot. Space them so the motion feels smooth.
- Hold the camera still for a moment at the start and end of a shot, so each shot can be read.

## Sculpting and noise deformation

- Sculpt a sphere or other smooth mesh with slow noise, to make an organic shape that breathes.
- Use a brush to push a small area of the surface, when one part needs emphasis.
- Keep the amplitude small, so the shape stays recognisable.

## Titles, lower-thirds and end cards

- **Title card:** a centred title with an optional subtitle. Use it at the start.
- **Lower-third:** a short caption in the bottom-left. Use it to name a material, a step or a speaker.
- **End card:** a closing message. Hold it for at least 3 seconds.
- Give every title a start time, a duration, a fade-in and a fade-out.

## Transitions

- **Dip to colour:** the picture fades to a solid colour and back. Pick the colour that suits the mood, such as black for drama or white for a clean feel. Use 0.4 to 0.8 seconds.
- Use the same transition throughout a video, to keep it consistent.

## Export presets

| Preset | Size | Frame rate | Use |
| --- | --- | --- | --- |
| 16:9 | 1920×1080 | 30 fps | Standard video and presentations |
| 4K | 3840×2160 | 30 fps | Final master, slow to render |
| 9:16 | 1080×1920 | 30 fps | Vertical short video |
| square | 1080×1080 | 30 fps | Social feeds |
| 720p draft | 1280×720 | 24 fps | Fast previews |

Plan with the 720p draft while working, then choose the final preset.

## Voiceover timings

- Use local voices only. Plan for a local engine, or for an audio file the user supplies. Never plan a cloud voice service.
- Estimate speech at about 2.5 words per second, and leave a pause of at least 0.5 seconds between cues.
- Put each cue at a time, with its text beside it, and make sure it ends before the next shot starts.
- Leave room for the voice in the shot duration. A shot should be a little longer than its narration.

## Output format

Give the user a plan with these sections:

1. **Overview:** title, length, preset and a one-paragraph summary.
2. **Timeline table:** start, duration, shot name and purpose for each shot.
3. **Per-shot notes:** layout, materials, lights, camera keyframes and effects.
4. **Titles and transitions:** text, start, duration and transition type.
5. **Voiceover cues:** time, text and estimated length.
6. **Open questions:** anything the user must decide before rendering.
