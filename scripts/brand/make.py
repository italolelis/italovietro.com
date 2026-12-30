#!/usr/bin/env python3
"""Draws the cup-block mark (ADR-0008) and every file made from it.

    python3 scripts/brand/make.py <path to a Chrome or chrome-headless-shell>

The shapes are here once. Run it again after changing one, and commit what it writes:
  assets/images/logo.svg       the header's, one path in currentColor, with the server lights
  assets/images/logo.png       180px, the one structured data points to
  static/images/logo.svg       the favicon: its own colours, no lights, which blur at 16px
  static/*.png, favicon.ico    the icons an older browser, a phone or a tablet asks for
  static/safari-pinned-tab.svg one colour, by Apple's rule
  static/images/og-card.jpg    the preview card of a shared link
It needs only the standard library and the browser, which does the drawing.
"""
import base64, os, re, struct, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CLAY, PAPER = '#a84826', '#f3efe9'

def rect(x, y, w, h, r):
    return f'M{x+r} {y}h{w-2*r}a{r} {r} 0 0 1 {r} {r}v{h-2*r}a{r} {r} 0 0 1-{r} {r}h-{w-2*r}a{r} {r} 0 0 1-{r}-{r}v-{h-2*r}a{r} {r} 0 0 1 {r}-{r}z'

def dot(x, y, r):
    return f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0-{2*r} 0z'

# Two leaves of a cobogó for steam, three stacked servers for the cup, and its handle.
CUP = ('M41.5 36Q18 36 18 12Q41.5 12 41.5 36z' 'M45.5 36Q45.5 12 69 12Q69 36 45.5 36z'
       + rect(17, 42, 53, 12.5, 2.5) + rect(17, 58.5, 53, 12.5, 2.5)
       + 'M19.5 75H67.5Q70 75 70 77.5Q70 88 59 88H28Q17 88 17 77.5Q17 75 19.5 75z'
       + 'M74 42.5h1a14.2 14.2 0 0 1 0 28.5h-1v-8.5h1a5.8 5.8 0 0 0 0-11.5h-1z')
LIGHTS = dot(25, 48.25, 2.7) + dot(25, 64.75, 2.7) + dot(25, 81.5, 2.7)
SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%s>%s</svg>\n'
LEAF = 'M9 9Q46 9 46 46Q9 46 9 9Z'
# Even-odd, so what is inside the block is a hole and a light inside a server is clay again.
HEADER = SVG % (' aria-hidden="true"', f'<path fill="currentColor" fill-rule="evenodd" d="{rect(0,0,100,100,15)}{CUP}{LIGHTS}"/>')
MONO = SVG % ('', f'<path fill-rule="evenodd" d="{rect(0,0,100,100,15)}{CUP}"/>')
def icon(radius, inset=0):
    s = 1 - 2 * inset / 100
    return SVG % ('', f'<rect width="100" height="100" rx="{radius}" fill="{CLAY}"/><path fill="{PAPER}" transform="translate({inset} {inset}) scale({s:g})" d="{CUP}"/>')

def write(path, data):
    path = os.path.join(ROOT, path)
    with open(path, 'wb') as f:
        f.write(data if isinstance(data, bytes) else data.encode())
    print(f'{os.path.relpath(path, ROOT)}  {os.path.getsize(path)} bytes')

def draw(html, w, h, kind='png', quality=.88):
    """What the browser makes of an SVG on a canvas, as the bytes of an image."""
    uri = 'data:image/svg+xml;base64,' + base64.b64encode(html.encode()).decode()
    page = f'''<body><script>const i=new Image;i.onload=()=>{{const c=document.createElement('canvas');c.width={w};c.height={h};
c.getContext('2d').drawImage(i,0,0,{w},{h});document.body.textContent='@@'+c.toDataURL('image/{kind}',{quality})+'@@'}};i.src='{uri}'</script>'''
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'p.html')
        with open(p, 'w') as f:
            f.write(page)
        out = subprocess.run([sys.argv[1], '--headless', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=5000', '--dump-dom', 'file://' + p],
                             capture_output=True, text=True, timeout=60).stdout
    return base64.b64decode(re.search(r'@@data:image/\w+;base64,(.*?)@@', out)[1])

def ico(images):
    """PNGs in an .ico, which every browser since Internet Explorer 11 reads."""
    head, body, at = struct.pack('<3H', 0, 1, len(images)), b'', 6 + 16 * len(images)
    for size, png in images:
        head += struct.pack('<4B2H2I', size, size, 0, 0, 1, 32, len(png), at + len(body))
        body += png
    return head + body

def card():
    font = base64.b64encode(open(os.path.join(ROOT, 'static/fonts/wix-madefor-display-v12.woff2'), 'rb').read()).decode()
    leaves = ''.join(f'<path d="{LEAF}" transform="rotate({a} 50 50)"/>' for a in (0, 90, 180, 270))
    cells = ''.join(f'<g transform="translate({x*105} {y*105})">{f"""<path d="{CUP}"/>""" if (x, y) == (2, 2) else leaves}</g>' for x in range(5) for y in range(6))
    joints = ''.join(f'M{x*105} 0V630' for x in range(1, 5)) + ''.join(f'M0 {y*105}H525' for y in range(1, 6))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><defs><style>@font-face{{font-family:W;src:url(data:font/woff2;base64,{font});font-weight:400 700}}text{{font-family:W}}</style>
<linearGradient id="s" x2="0" y2="1"><stop stop-color="#d3dfe2"/><stop offset=".6" stop-color="#f0e6dc"/><stop offset="1" stop-color="#eed9cd"/></linearGradient></defs>
<rect width="1200" height="630" fill="{PAPER}"/><text x="80" y="318" font-size="92" font-weight="600" letter-spacing="-3" fill="#33261f">Italo Vietro</text><text x="84" y="382" font-size="34" fill="#66554a">italovietro.com</text>
<g transform="translate(700 0)"><rect width="525" height="630" fill="#bd6546"/><path d="{joints}" stroke="#9c4526" stroke-width="3"/><g fill="url(#s)">{cells}</g></g></svg>'''

write('assets/images/logo.svg', HEADER)
write('static/images/logo.svg', icon(15))
write('static/safari-pinned-tab.svg', MONO)
write('assets/images/logo.png', draw(icon(15), 180, 180))
write('static/favicon-16x16.png', p16 := draw(icon(15), 16, 16))
write('static/favicon-32x32.png', p32 := draw(icon(15), 32, 32))
write('static/favicon.ico', ico([(16, p16), (32, p32), (48, draw(icon(15), 48, 48))]))
# A phone rounds or cuts the corners itself, and may cut a tenth from each side.
write('static/apple-touch-icon.png', draw(icon(0, 6), 180, 180))
write('static/android-chrome-192x192.png', draw(icon(0, 10), 192, 192))
write('static/android-chrome-512x512.png', draw(icon(0, 10), 512, 512))
write('static/mstile-150x150.png', draw(icon(0, 10), 270, 270))
write('static/images/og-card.jpg', draw(card(), 1200, 630, 'jpeg'))
