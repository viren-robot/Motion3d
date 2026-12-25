---
description: Writes a motion3d shot plan, titles and narration timings for a described video
argument-hint: <description of the video>
allowed-tools: Read, Grep, Glob, LS
---

Plan a 3D video for the motion3d renderer from this description:

$ARGUMENTS

Follow the motion3d-studio skill. Read any project files the user points to with Read, Grep, Glob or LS, if they help. Do not run commands.

Write the plan in these sections:

1. **Shot plan:** a table with shot number, name, start time, duration and purpose. Each shot name should match a scene file, such as `scenes/shot-01-orbit.js`.
2. **Scene notes:** for each shot, the layout, materials, lights, camera keyframes and any sculpting or shader effect.
3. **Titles:** each title or lower-third with its template (title-card, lower-third or end-card), text, subtitle, start time, duration and fades.
4. **Transitions:** where dips to colour go, with colour and duration.
5. **Narration timings:** each voiceover cue with its time, its text and its estimated length. Use about 2.5 words per second.
6. **Export:** a suggested preset, and the 720p draft for previews.
7. **Open questions:** anything the user must decide.

Keep the total duration equal to the sum of the shot durations, and say so at the end.
