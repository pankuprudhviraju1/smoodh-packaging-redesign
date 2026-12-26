# Interactive cap comparison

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

These steps do not deploy a site. The linked demo is a standalone production snapshot.
