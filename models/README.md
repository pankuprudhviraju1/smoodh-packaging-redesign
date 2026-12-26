# Regenerate the grip samples

Use Node.js 22.2 or newer. No package installation is required. From the directory containing `generate.cjs`, run the following commands to check the meshes and write the samples to a fresh directory.

```sh
node generate.cjs --check
mkdir -p ../build/samples
cd ../build/samples
node ../../models/generate.cjs --render
```

Without a flag, the script writes just `A-round.stl` and `B-eight-grips.stl`. The `--render` flag also writes `round.png`, `grip.png` and `top.png`. These commands overwrite matching filenames in the current working directory. The read-only `--check` option regenerates both meshes in memory and compares their SHA-256 hashes against the original binary STL exports.

The previews use a denser mesh and include a lower ring for context. Rendered pixels can differ from earlier illustrations. Both STLs are solid tactile samples in illustrative millimetres. They have no internal threads, sealing surface or tamper band. Keep them away from food and use them only for comparing how the exterior feels.

| Model | Diameter across tips | Height | Triangles |
| --- | ---: | ---: | ---: |
| A · Round reference | 30.0 mm | 14.0 mm | 64,800 |
| B · Eight grips | 33.6 mm | 14.16 mm | 104,544 |

The proposed cap has a 15 mm base radius, eight lobes that add up to 1.56 mm and three ribs per lobe that add up to another 0.24 mm. These values are design choices. The source photographs do not establish the production dimensions.

## Tethered cap

[Concept C](tether/) has two GLB models for inspecting the tether in its closed and parked positions. The [3D viewer](https://smoodh-cap-comparison.vercel.app/tether/inspect.html) lets you turn the models. These are presentation studies only. The STL archive continues to contain just the two grip samples.
