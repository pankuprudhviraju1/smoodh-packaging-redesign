# Smoodh packaging redesign

**Can the cap turn before the bottle twists?** An independent study of the first turn on a [150 mL Smoodh Chocolate bottle](https://www.parleagro.com/brand/16).

**[Open the tethered cap](https://smoodh-cap-comparison.vercel.app/tether/)** · [Rotate it in 3D](https://smoodh-cap-comparison.vercel.app/tether/inspect.html) · [Compare the grips](https://smoodh-cap-comparison.vercel.app/) · [Read the four-page pitch](pitch/Smoodh-Cap-Visual-Pitch.pdf)

The original idea was to help the fingers grip the lid. The latest version adds a way to keep it with the bottle once it opens. Each change needs its own test.

<a href="https://smoodh-cap-comparison.vercel.app/"><img src="design/mockups/Smoodh-Cap-Comparison.png" width="720" alt="Two Smoodh Chocolate bottles. The current cap has fine vertical ridges. The proposed white cap has eight rounded grips and a raised opening arrow."></a>

*AI-generated comparison based on my bottle photos and the cap models. The proposed cap has yet to be manufactured or tested.*

## Concept C · The cap stays attached

<a href="https://smoodh-cap-comparison.vercel.app/tether/inspect.html"><img src="design/tether/C-parked.png" width="680" alt="The cap flipped fully to the right of the neck. Rose bands join it to the lower ring and the amber marker locates the proposed catch."></a>

**Twist → flip → park.** Mould the eight-grip cap, two flexible straps and the lower retention ring in one piece. The thin tamper links break on first opening. The ring can turn under the neck bead while both thicker straps stay joined. Once the threads clear, the straps form a dual-band living hinge. A catch between the straps would hold the cap back at **180°** while drinking.

The proposed roots together cover **15–20% of the rim**. This model uses 17.5% total, or 31.5° per strap. The colours highlight the separate functions of a single moulding. The biggest unknown is how to give the straps enough slack to lift clear without making the first twist harder. The [mechanism notes](docs/tether.md) explain the geometry and how to test it.

[See the tether on the bottle](design/tether/closeup.png) · [Compare closed and parked views](models/tether/) · [Read the B/C test plan](docs/test-plan.md#4-test-retention-separately)

The supplied bottle mockup shows a round cap partway through opening. The 3D study combines its tether with the eight-grip exterior. Retention, the locking angle, the seal and any reduction in litter remain unverified.

## Where the idea came from

I kept struggling to open the ₹20 chocolate milk bottle. On the bottle shown below, I separated the lower tamper ring with my fingernails. The cap still resisted, and the shoulder twisted under my hand. I had even resorted to using my teeth. A drink should be easy to open by hand.

That experience raised two questions. **How much torque does the cap need to release?** And **can someone apply that torque comfortably while keeping the bottle steady?** A design change that helps the turning hand might leave the holding hand with exactly the same problem.

| Cap and ring | Shoulder | Neck after opening |
| --- | --- | --- |
| [![Visible gap between cap and lower ring](evidence/details/gap.jpg)](evidence/photos/IMG_3898.jpg) | [![Crease near the shoulder on the brown sleeve](evidence/details/dent.jpg)](evidence/photos/IMG_3896.jpg) | [![Exposed neck threads with the ring still in place](evidence/details/uncapped.jpg)](evidence/photos/IMG_3902.jpg) |
| A gap is visible while the cap is still on. | The crease could involve the sleeve, the bottle wall or both. | The ring remains below the screw threads. |

These are three views of one consumer experience. The photos establish neither a production defect nor how common the problem is. They also cannot tell us the cap’s original tightness. [Browse all 12 photographs and the evidence notes](evidence/README.md).

## Concepts A and B · Testing grip

Give fingertips a surface to push against by changing the outside of the cap. Start with the same neck, thread profile, seal and tamper band in a functional trial. That keeps the grip change separate from any change in opening resistance.

| Round reference | Eight-grip concept | Top view |
| --- | --- | --- |
| [![Rendering of round cap A](design/renders/round.png)](models/A-round.stl) | [![Rendering of scalloped cap B](design/renders/grip.png)](models/B-eight-grips.stl) | ![Raised counterclockwise arrow and eight lobes](design/renders/top.png) |
| Fine vertical ribs | Three short ribs on each rounded lobe | Eight lobes spaced 45° apart |

- **Rounded lobes** give the thumb and fingers broader contact surfaces. Check whether they reduce slipping under condensation.
- **Groups of three ribs** add texture where the fingers meet the widest points. Check for pressure marks and discomfort.
- **A raised anticlockwise arrow** indicates the opening direction without adding ink.
- **A slightly wider outer edge** increases the lever arm when a finger bears on a lobe tip.

[See the close-up mockup](design/mockups/Smoodh-Cap-Closeup.png) · [Read the image prompts](design/mockups/prompts.txt)

### What the geometry predicts

The photos had no scale. I chose **30.0 mm** for the round model and **33.6 mm** across the proposed tips. Those dimensions describe the digital samples only.

For a tangential force at the edge, torque equals force times radius. At the same torque, the ideal force ratio is **15.0 / 16.8 = 0.893**. At a lobe tip that works out to about **10.7% less tangential force**. Between lobes, the radius returns to 15 mm and that leverage advantage disappears.

Whether people actually find the cap easier or more comfortable to turn still needs testing. The required opening torque and the counter-torque on the bottle stay the same in this comparison. The [test plan](docs/test-plan.md) explains how to separate these effects.

## What would change the recommendation?

| Finding on unopened production bottles | Next step |
| --- | --- |
| High resistance before the cap starts moving | Check capper settings, sealing contact and thread fit against the approved specification. |
| A large peak when the ring separates | Inspect the band links and verify tamper evidence after any adjustment. |
| Torque within specification but frequent slipping | Compare the two exterior shapes at matched opening resistance. |
| Both designs still twist the shoulder | Test a firmer holding area as a separate bottle change. |

The proposed pilot pairs a torque test across three production batches with a randomised comparison by 30 people. The main outcome is **unaided first-try opening**. Record spills, discomfort, slips and bottle damage alongside it. No trials have been conducted.

## Explore the project

| Resource | What it contains |
| --- | --- |
| [Tether demo](https://smoodh-cap-comparison.vercel.app/tether/) | Move between sealed, lifted, flipped and parked positions. Switch to the close-up bottle illustration. |
| [3D viewer](https://smoodh-cap-comparison.vercel.app/tether/inspect.html) | Inspect the two illustrated poses of the [one-piece tether](models/tether/). |
| [Grip comparison](https://smoodh-cap-comparison.vercel.app/) | Move the slider from closed to lifted off. Watch the band remain on the neck. The motion is schematic. |
| [Demo source](demo/) | Static pages, the SVG and JavaScript source, and local preview instructions. |
| [Evidence](evidence/) | Full-resolution JPEG copies with camera and location metadata removed, plus detail crops. |
| [Models](models/) | [Printable grip samples (ZIP)](models/Smoodh-Grip-Samples.zip), the [print guide](models/print-guide.txt) and the [model generator](models/generate.cjs). |
| [Pitch materials](pitch/) | [Four-page visual pitch](pitch/Smoodh-Cap-Visual-Pitch.pdf), [two-page technical brief](pitch/Smoodh-Cap-Proposal.pdf) and [sample outreach](pitch/outreach.md). |
| [Testing](docs/test-plan.md) | Proposed measurements, comparison method and decision criteria. |

### Run locally

Both demos run in a browser. From the repository root, start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory demo
```

Open the [tether demo](http://127.0.0.1:8000/tether/) or the [grip comparison](http://127.0.0.1:8000/). The motion diagram works offline. The bottle mockup and 3D assets use the public GitHub files in this setup. No API key, database or build step is needed.

To check the exported demo and the 3D files, run the following from the repository root using Python 3 and Node.js 22.2 or later.

```sh
python3 tests/verify.py
node models/generate.cjs --check
(cd models/tether && node generate-tether.cjs --check)
```

**Printing** — The STL files are solid grip samples. They have no threads, seal or tamper band. Use them for tactile comparisons only. Keep them away from food and small children. The ring in the renders illustrates how the design could sit on the bottle.

## Background and credits

[Mecmesin’s guide to closure torque](https://www.closuretesting.com/methods/closure-torque) explains the distinction between initial release, running resistance and breaking the band links. [Research on two-handed bottle opening](https://doi.org/10.3390/ijerph19031423) informed the decision to study the hand holding the bottle as well as the one turning the cap. That study examined water bottles and provides no measurements for Smoodh.

I documented the opening problem and photographed the bottle. I used AI assistance to explore the design, write the code, generate the mockups and prepare the proposal. The photographs and the generated comparisons are kept in separate folders.

This is an independent consumer project. Parle Agro has not commissioned or endorsed it. The Smoodh name, packaging artwork and other brand marks belong to their respective owners.
