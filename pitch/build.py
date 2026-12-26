"""Rebuild the proposal on macOS using ReportLab, Pillow and Avenir Next."""
from io import BytesIO
from PIL import Image
from reportlab import rl_config
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path
import argparse
for name, i in [('Bold', 0), ('Demi', 2), ('Med', 5), ('Reg', 7), ('Heavy', 8)]:
    fm.registerFont(TTFont(name, '/System/Library/Fonts/Avenir Next.ttc', subfontIndex=i))
root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description='Rebuild a Smoodh proposal with the local design assets.')
parser.add_argument('--brief', action='store_true', help='omit the comparison and tether pages')
parser.add_argument('--output-dir', type=Path, default=root / 'build', help='destination folder (default: build/)')
args = parser.parse_args()
name = 'Smoodh-Cap-Proposal.pdf' if args.brief else 'Smoodh-Cap-Visual-Pitch.pdf'
out = args.output_dir / name
out.parent.mkdir(parents=True, exist_ok=True)
W, H = (660, 880)
rl_config.useA85 = False
c = canvas.Canvas(str(out), pagesize=(W, H), pageCompression=1)
c.setTitle('Smoodh Chocolate 150 mL | A cap that turns before the bottle twists')
c.setAuthor('Independent consumer proposal')
c.setSubject('Opening resistance and a proposed grip trial for Parle Agro' if args.brief
             else 'Opening resistance, an eight-grip cap and a one-piece tether concept for Parle Agro')
ink = '#341B23'
cocoa = '#401C27'
bg = '#FFFAF6'
pink = '#FFBCCD'
cream = '#FFF7F0'
mid = '#6B5257'
accent = '#992345'
rule = '#E4D1CB'
light = '#F9E1E1'

def rect(x, y, w, h, col):
    c.setFillColor(HexColor(col))
    c.rect(x, H - y - h, w, h, fill=1, stroke=0)

def line(x, y, x1, y1, col=rule, sw=0.8):
    c.setStrokeColor(HexColor(col))
    c.setLineWidth(sw)
    c.line(x, H - y, x1, H - y1)

def text(x, y, s, sz=12, ft='Med', col=ink, anchor='left', spacing=0):
    width = fm.stringWidth(s, ft, sz) + (len(s) - 1) * spacing
    if anchor == 'right':
        x -= width
    if anchor == 'center':
        x -= width / 2
    if x < 0 or x + width > W:
        print('outside', s)
    t = c.beginText(x, H - y)
    t.setFont(ft, sz)
    t.setCharSpace(spacing)
    t.setFillColor(HexColor(col))
    t.textOut(s)
    t.setCharSpace(0)
    c.drawText(t)
    return width

def para(x, y, s, w, sz=12, dy=16.5, ft='Med', col=ink):
    ln = ''
    lines = []
    for phrase in s.split('|'):
        for word in phrase.split():
            test = (ln + ' ' + word).strip()
            if fm.stringWidth(test, ft, sz) > w and ln:
                lines.append(ln)
                ln = word
            else:
                ln = test
        lines.append(ln)
        ln = ''
    for i, t in enumerate(lines):
        text(x, y + i * dy, t, sz, ft, col)
    return y + len(lines) * dy

def small(x, y, s, col=accent, sz=9, anchor='left'):
    return text(x, y, s, sz, 'Bold', col, anchor, 1.23)

def mockup(path):
    """Embed opaque mockups as full-resolution JPEG streams to keep the PDF small."""
    stream = BytesIO()
    with Image.open(path) as source:
        source.convert('RGB').save(stream, 'JPEG', quality=94, optimize=True)
    stream.seek(0)
    return ImageReader(stream)

def frame(file, x, y, w, h, offset=0):
    c.saveState()
    p = c.beginPath()
    p.rect(x, H - y - h, w, h)
    c.clipPath(p, stroke=0)
    c.drawImage(file, x, H - y - (w + h) / 2 + offset, w, w)
    c.restoreState()

def cap(x, y, w, name='grip', shadow=True):
    h = w * 17 / 18
    if shadow:
        c.saveState()
        c.translate(x + w * 0.51, H - y - h * 0.938)
        c.scale(w * 0.435, h * 0.077)
        c.radialGradient(0, 0, 1, [Color(0.1, 0.02, 0.06), Color(0.16, 0.033, 0.072), HexColor(cocoa)], [0, 0.45, 1], extend=False)
        c.restoreState()
    c.drawImage(str(root / 'design' / 'renders' / (name + '.png')), x, H - y - h, w, h, mask='auto')

def head(n, dark=True):
    fg, sc = (cream, pink) if dark else (ink, accent)
    text(36, 36, 'SMOODH', 15, 'Heavy', fg, spacing=0.3)
    text(120, 35, 'Chocolate flavoured milk   /   150 mL', 10.4, 'Demi', fg)
    small(624, 35, 'PARLE AGRO     /     0' + str(n), sc, 9, 'right')
    line(36, 53, 624, 53, '#76404D' if dark else rule)

def cite(x, y, s, href):
    w = text(x, y, s, 9.3, 'Demi', accent)
    line(x, y + 2, x + w, y + 2, accent, 0.45)
    c.linkURL(href, (x, H - y - 3, x + w, H - y + 10), relative=0, thickness=0)
    return w


# First page: customer experience and photographs
rect(0, 0, W, H, bg)
rect(0, 0, W, 355, cocoa)
head(1)
small(36, 87, 'CONSUMER DESIGN PROPOSAL', pink)
text(34, 136, 'The cap should', 37, 'Heavy', cream, spacing=-1.05)
text(34, 177, 'turn before the', 37, 'Heavy', cream, spacing=-1.05)
text(34, 218, 'bottle twists.', 37, 'Heavy', pink, spacing=-1.05)
para(36, 256, 'Measure the twist needed to release the cap. Then test eight rounded grips that give fingertips a surface to push against.', 288, 13.7, 19, 'Med', cream)
cap(337, 55, 289)
text(482, 339, 'Proposed cap   /   Concept rendering', 9.5, 'Demi', pink, 'center')
text(36, 398, 'Why I’m raising this', 24, 'Bold', ink, spacing=-0.45)
para(36, 426, 'I’ve struggled to open every Smoodh Chocolate bottle I’ve bought and resorted to using my teeth. On this one, I separated the lower ring with my fingernails. I still couldn’t turn the cap by hand, and the bottle twisted as I tried.', 580, 13.6, 18.3)
data = [('gap', 'The gap', 'The cap is still on the neck, visibly apart from the lower ring.'), ('dent', 'The crease', 'The shoulder looks creased. The sleeve could account for some of the distortion.'), ('uncapped', 'After opening', 'The ring stays below the threads. The inner sealing surface of the cap is out of view.')]
for i, (pic, title, copy) in enumerate(data):
    x = 36 + 200 * i
    frame(str(root / 'evidence' / 'details' / (pic + '.jpg')), x, 489, 188, 137)
    text(x, 649, title, 14, 'Bold', ink)
    para(x, 668, copy, 184, 11.35, 14.7, 'Med', mid)
line(36, 728, 624, 728)
small(36, 754, 'REQUEST FOR PACKAGING AND QUALITY TEAMS')
para(36, 778, 'Please check unopened bottles from the same production run, then compare the current cap with the grip concept under matched opening resistance.', 586, 13.6, 18.2, 'Demi')
line(36, 820, 624, 820)
text(36, 842, 'Photographed pack', 10, 'Bold', ink)
text(144, 842, '16/10/26 07:50:49     /     13/04/27', 10.4, 'Demi', ink)
text(36, 858, 'The batch number overlaps the printed flavour name. These observations come from one consumer.', 10, 'Med', mid)
c.showPage()

# Optional comparison spread
if not args.brief:
    rect(0, 0, W, H, bg)
    head(2, False)
    text(35, 99, 'How the new cap would look', 30.8, 'Heavy', ink, spacing=-0.94)
    hero = root / 'design' / 'mockups' / 'Smoodh-Cap-Comparison.png'
    close = root / 'design' / 'mockups' / 'Smoodh-Cap-Closeup.png'
    h = 588 * 1122 / 1402
    c.drawImage(mockup(hero), 36, H - 122 - h, 588, h)
    small(36, 622, 'GRIP DETAIL')
    text(624, 622, 'Fine ridges on the left, eight rounded grips on the right', 10.8, 'Demi', mid, 'right')
    c.saveState()
    framepath = c.beginPath()
    framepath.rect(36, H - 636 - 168, 588, 168)
    c.clipPath(framepath, stroke=0)
    c.drawImage(mockup(close), 36, H - 636 - 392 + 69, 588, 392)
    c.restoreState()
    line(36, 823, 624, 823)
    text(36, 843, 'Both comparisons are AI mockups based on consumer photos and the proposed cap model.', 10.2, 'Demi', ink)
    text(36, 859, 'The label details and cap fit are illustrative. The original photographs on page 1 document the reported issue.', 10, 'Med', mid)
    c.showPage()

# Grip geometry and proposed trial
rect(0, 0, W, H, bg)
head(2 if args.brief else 3, False)
text(35, 99, 'What makes the first turn hard?', 30.8, 'Heavy', ink, spacing=-0.94)
para(36, 127, 'The lower ring provides tamper evidence. Even after its links break, friction at the seal or threads can resist turning. The photos can’t distinguish a tight cap from a grip problem, or tell us how much each contributed.', 580, 12.9, 17.5)
rect(0, 188, W, 228, light)
small(36, 214, 'GRIP COMPARISON', accent)
cap(26, 232, 147, 'round', False)
cap(176, 232, 147, 'grip', False)
text(99.5, 385, 'Round reference' if args.brief else 'A   /   Round reference', 11.3, 'Bold', ink, 'center')
text(249.5, 385, 'Eight grips' if args.brief else 'B   /   Eight grips', 11.3, 'Bold', ink, 'center')
text(99.5, 401, 'Fine vertical ribs', 10, 'Med', mid, 'center')
text(249.5, 401, 'Three ribs per grip', 10, 'Med', mid, 'center')
text(338, 218, 'A wider edge for leverage', 18, 'Bold', ink, spacing=-0.45)
para(338, 242, 'Try eight rounded lobes, spaced 45° apart, with an anticlockwise arrow on top. Keep the existing neck, threads, seal and tamper band in the first trial.', 283, 12, 16.2, 'Med', ink)
para(338, 321, 'With a 12% larger radius at the tips, fingers need about 11% less sideways force there for the same torque. The bottle still has to resist the same twist.', 284, 12, 16.2, 'Med', ink)
text(338, 398, 'Illustrative geometry only. Actual grip and effort will vary.', 9.75, 'Demi', accent)
text(35, 455, 'A pilot to find the cause', 23, 'Bold', ink, spacing=-0.5)
rows = [('01', 'Measure the twist', 'Sample unopened packs across three batches and capping heads, both chilled and at room temperature. Record torque against angle. Match the trace to first movement, band break and drag as the cap unscrews.'), ('02', 'Check the fit', 'If resistance is high, check capper settings, seal compression and thread fit against approved limits. If the band alone resists, review its links. Resolve production issues before changing tooling.'), ('03', 'Test both hands', 'Ask 30 people with varied grip strength to try both caps in random order on matched packs, dry and with condensation. Track unaided first-try success, slips, creases and spills. Stop at discomfort.'), ('04', 'Decide on tooling', 'Advance only if first-try success improves without more bottle damage or spills. Verify seal integrity, shelf life, tamper evidence, transport performance, resin cost and line compatibility.')]
for i, (n, title, copy) in enumerate(rows):
    y = 472 + 76 * i
    line(36, y, 624, y)
    text(36, y + 25, n, 11, 'Bold', accent)
    text(61, y + 25, title, 12.7, 'Bold', ink, spacing=-0.19)
    para(205, y + 22, copy, 419, 11.45, 14.6, 'Med', ink)
line(36, 776, 624, 776)
para(36, 796, 'If the shoulder still folds, test a firmer grip area below the neck separately. Compare how much the shoulder deforms at the same torque.', 585, 11.8, 15.7, 'Demi', accent)
line(36, 827, 624, 827)
text(36, 848, 'Technical background', 9.3, 'Bold', ink)
cite(152, 848, 'Mecmesin on closure torque', 'https://www.closuretesting.com/methods/closure-torque')
cite(304, 848, 'Research on two-handed opening', 'https://www.mdpi.com/1660-4601/19/3/1423')
cite(491, 848, 'Parle Agro product details', 'https://www.parleagro.com/brand/16')
text(36, 866, 'These sample sizes and dimensions are for an initial trial. The models illustrate the exterior only. Performance remains untested.', 9.4, 'Med', mid)
c.showPage()

if not args.brief:
    rect(0, 0, W, H, bg)
    head(4, False)
    small(36, 82, 'CONCEPT C    /    ONE-PIECE TETHER')
    text(35, 121, 'A cap that stays with the bottle', 30.8, 'Heavy', ink, spacing=-0.94)
    para(36, 150, 'Give the eight-grip cap a permanent tether so there’s no loose cap to hold. Mould the cap, two thick, flexible straps and the lower retention ring as one piece.', 588, 12.9, 17.5)

    # Show the neck and hinge at the original aspect ratio. The mockup shows a partial flip.
    c.saveState()
    window = c.beginPath()
    window.rect(36, H - 190 - 346, 588, 346)
    c.clipPath(window, stroke=0)
    c.drawImage(mockup(root / 'design' / 'tether' / 'closeup.png'), 36, H - 190 - 784 + 136, 588, 784)
    c.restoreState()

    text(53, 306, 'Retention ring', 12, 'Bold', ink)
    text(486, 243, 'Flexible straps', 12, 'Bold', ink)
    for start, knee, baseline, x, y in [(53, 131, 315, 194, 383), (570, 462, 252, 399, 352)]:
        line(start, baseline, knee, baseline, accent, 1)
        line(knee, baseline, x, y, accent, 1)
        c.setFillColor(HexColor(accent))
        c.setStrokeColor(HexColor(cream))
        c.circle(x, H - y, 3.7, fill=1, stroke=1)
    text(36, 553, 'Mockup of the tether on a round cap, partway through the flip. Concept C would use the eight-grip exterior.', 10, 'Med', mid)

    steps = [
        ('Twist', 'On the first twist, the tamper links break. The ring turns with the cap below the neck bead.'),
        ('Flip back', 'Once the cap clears the threads, both straps bend together as a dual-band living hinge.'),
        ('Hold at 180°', 'A catch would hold the cap clear of the drinker’s face. Release it to reclose the bottle.'),
    ]
    for i, (title, body) in enumerate(steps):
        x = 36 + 201 * i
        line(x, 578, x + 186, 578)
        text(x, 605, f'0{i + 1}', 11, 'Bold', accent)
        text(x + 24, 605, title, 16.4, 'Bold', ink, spacing=-0.25)
        para(x, 629, body, 185, 11.9, 16)
    rect(0, 713, W, 107, cocoa)
    small(36, 738, 'HINGE TARGET', pink)
    para(36, 760, 'Join 15% to 20% of the circumference across both strap roots. At 17.5% total, each of two equal roots spans 31.5°.', 248, 12, 16.5, 'Med', cream)
    small(321, 738, 'TEST THE TETHER SEPARATELY', pink)
    para(321, 760, 'Test A and B for grip first. Compare B and C for opening torque and leaks after reclosing. Check C for hinge fatigue, cap retention and face clearance.', 303, 12, 16.5, 'Med', cream)
    text(36, 850, 'Design targets only. No physical prototype has been tested.', 10.4, 'Demi', mid)
    cite(493, 850, 'Explore the tether in motion', 'https://smoodh-cap-comparison.vercel.app/tether/')
    c.showPage()
c.save()
print(out)
