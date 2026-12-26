# Proposal materials

- [Visual proposal](Smoodh-Cap-Visual-Pitch.pdf) includes the customer photos, full-bottle comparison, cap close-up and pilot plan.
- [Technical brief](Smoodh-Cap-Proposal.pdf) is the two-page version without the mockup spread.
- [Sample outreach](outreach.md) presents the customer report and a request for a comparison trial.
- [Bottle stamp](../evidence/details/bottle-stamp.jpg) preserves the visible print for a quality enquiry. The full batch number is unclear.

## Rebuild the PDFs

The checked-in PDFs are ready to read. The optional [source script](build.py) uses Python 3, ReportLab and the Avenir Next font collection installed on macOS. From the repository root, run these commands in a Python environment with the font available.

```sh
python3 -m pip install reportlab
python3 pitch/build.py
python3 pitch/build.py --brief
```

Both outputs go to `build/`. The rebuilt files embed the full-resolution renders and mockups, so their size can differ from the compressed copies here.
