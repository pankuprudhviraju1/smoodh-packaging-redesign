# Concept C · Twin-strap flip cap

Open [the parked view](C-parked.glb) or [the closed view](C-closed.glb) in a GLB viewer. Each file is a static illustration. The cap turns through 180° in the concept, leaving the mouth clear while the collar stays on the bottle.

| Feature | Design intent |
| --- | --- |
| Ivory shell | Carry over the eight rounded grips and moulded direction arrow. |
| Grey collar | Keep the cap captive under the neck bead after opening. |
| Rose straps | Leave two thicker flexible connections, one to either side of the stop. Each root spans 31.5° of the rim. |
| Amber marker | Indicate where a catch could hold the cap in the parked position. |
| Translucent blue neck | Show how the closure sits on the bottle. |

The two roots together occupy 63° of 360°, or **17.5% of the circumference**. The 14.5° space between the roots is excluded. This ratio describes angular coverage only. It gives no estimate of the amount of plastic saved.

The colours separate features of a proposed one-piece closure. The five meshes are visual groups, including the bottle neck. They are unsuitable for printing as working parts. The two strap profiles are drawn independently. Their folded length, extension, fatigue life, opening force, tamper evidence, seal, retention, interference and catch engagement still require engineering and physical tests. All sizes are illustrative.

## Rebuild and check

In this folder, use Node.js 22 or later. No installed packages are required.

```sh
node generate-tether.cjs
node generate-tether.cjs --check
```

The first command replaces both GLB files in the working directory. The second reads the files and checks their binary structure, mesh count, finite coordinates, index bounds, unit normals and combined root fraction. These checks cover file integrity only.
