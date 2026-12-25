# motion3d-guide

A Claude Code plugin that helps you plan 3D videos for the [motion3d renderer](../renderer/README.md). It contains documentation only: no programs, no scripts and no installers.

## What it gives you

- **Skill `motion3d-studio`:** guidance on shots, scene layout, materials, lights, camera keyframes, sculpting, titles, transitions, export presets and voiceover timings.
- **Command `/motion3d-guide:plan-video <description>`:** writes a shot plan, titles and narration timings from a description. It reads files with Read, Grep, Glob and LS, and it does not run commands.

## Install

Run these in Claude Code, by hand:

```
/plugin marketplace add viren-robot/Motion3d
/plugin install motion3d-guide@motion3d
```

The plugin folder is `motion3d-guide/`.

## Render the video

The plugin only plans. To render a plan, follow the [renderer README](../renderer/README.md), which covers installing the renderer and writing the spec.

## Privacy

The plugin reads only the files you point it to, and sends nothing. See [PRIVACY.md](PRIVACY.md).

## Licence

MIT.
