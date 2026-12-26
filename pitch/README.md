# Proposal materials

- [Four-page visual proposal](Smoodh-Cap-Visual-Pitch.pdf) includes the customer photos, grip comparison, pilot plan and an annotated close-up of the proposed tether.
- [Two-page technical brief](Smoodh-Cap-Proposal.pdf) focuses on opening resistance and the original grip trial.
- [Sample outreach](outreach.md) presents the customer report and a request for a comparison trial.
- [Bottle stamp](../evidence/details/bottle-stamp.jpg) preserves the visible print for a quality enquiry. The full batch number is unclear.

## How the three designs relate

Compare the round reference (A) and eight-grip cap (B) first. [Concept C](https://smoodh-cap-comparison.vercel.app/tether/) adds a permanent, one-piece tether to B. A separate B/C comparison would show how the tether affects opening and reclosing.

The [supplied mockup](../design/tether/closeup.png) shows the two straps on a round cap partway through the flip. The proposed 180° catch and strap dimensions are design targets. No physical prototype has been tested.

## Rebuild the PDFs

The checked-in PDFs are ready to read. The optional [source script](build.py) uses Python 3, ReportLab, Pillow and the Avenir Next font collection installed on macOS. From the repository root, run these commands in a Python environment with the font available.

```sh
python3 -m pip install reportlab pillow
python3 pitch/build.py
python3 pitch/build.py --brief
```

Both outputs go to `build/` by default. Use `--output-dir` to choose a different folder. The script embeds the mockups as JPEGs at their original resolution. The older technical brief uses smaller cap renders, so rebuilding it may produce a larger file.
