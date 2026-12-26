# Smoodh interactive demos

## Concept C · Twin-strap cap

[Try the motion demo](https://smoodh-cap-comparison.vercel.app/tether/) · [Inspect both poses in 3D](https://smoodh-cap-comparison.vercel.app/tether/inspect.html)

- [Motion page](tether/index.html) draws the opening sequence in inline SVG. Play, pause, scrub the slider or choose a step. With the slider focused, use the arrow keys to step through the motion or Home and End to jump between the extremes. The bottle mockup loads only when selected.
- [3D page](tether/inspect.html) uses WebGL 2 to display the two illustrated [GLB files](../models/tether/). Drag or use the arrow keys to rotate. Switch between closed and parked, zoom or reset the camera. Static previews appear if 3D rendering is unavailable.
- Both pages use inline scripts pinned by SHA-256 in their content security policies. After editing a script, update its hash using the exact contents between the script tags, including the leading and trailing newline. The repository test checks both hashes.
- On the production host the optional image and 3D assets load from the public GitHub repository. To load the 3D files from disk instead, serve the repository root on localhost and open `/demo/tether/inspect.html`.

The two strap paths and the latch are schematic. The [design notes](../docs/tether.md) list the unresolved geometry. See the [test plan](../docs/test-plan.md) for a separate comparison with the untethered eight-grip cap.

## Concepts A and B · Grip comparison

[Open the live comparison](https://smoodh-cap-comparison.vercel.app/)

Move the slider to see the two caps turn and lift off. The lower rings stay on the necks. The slider represents position only. The drawing does not model friction, torque or the exact timing of tamper-band separation.

- [index.html](index.html) is the complete static export hosted on Vercel. It contains an iframe with a scripts-only sandbox, a no-referrer policy and two content security policies.
- [src/comparison.html](src/comparison.html) is the editable component. It draws both caps in SVG and uses a native range input. The surrounding export supplies shared styles and browser helpers.
- The export references Lucide and Floating UI on unpkg. There is no backend, API key or sign-in requirement.

## Preview or edit

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory demo` and visit [the preview](http://127.0.0.1:8000/).

To try a change, edit the component, keeping its root ID and single script element. The following commands produce a local copy and serve it on a different port. The original export stays untouched.

```sh
python3 demo/export.py
python3 -m http.server 8001 --bind 127.0.0.1 --directory build/demo
```

Check the [edited preview](http://127.0.0.1:8001/) with a mouse and keyboard. Move the thumb from the closed position to the far end. Confirm that the status label updates, both caps clear the neck, and the rings remain in place. On a narrow screen, check that both drawings and captions fit.

These steps do not deploy a site. Both demos are static snapshots. Changes to HTML in GitHub need a fresh deployment to appear on the live site.
