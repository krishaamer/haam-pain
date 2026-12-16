"""Create a self-contained field kit. Keep all generated files outside the site."""
import argparse
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
parser.add_argument("--private-map", type=Path, help="Local HAAM-WTP.html, never executed")
args = parser.parse_args()
out = args.output.resolve()
if out.is_relative_to(root) or out.suffix != '.html':
    parser.error("Choose an HTML file outside the repository.")

def read(name):
    return (root / name).read_text(encoding="utf-8")

data = [json.loads(read(f'data/wtp-{key}.json')) for key in ('pilots','sources','map')]
if args.private_map:
    # Parse the original JSON literal only. Never copy or execute the supplied HTML.
    payload = args.private_map.read_text(encoding='utf-8').split('const R=',1)[1]
    rows = json.JSONDecoder().raw_decode(payload)[0]
    projects = data[2]
    names = {p['name'] for p in projects['public']}
    fits = {'C':'Same category','A':'Adjacent','F':'Fork','I':'Supporting work',
            'P':'Private context','?':'Verify scope'}
    for r in rows:
        if r['name'] in names:
            continue
        if not set(r['keys']).issubset(data[1]):
            parser.error('Unrecognized source in private map.')
        projects['public'].append(dict(name=r['name'],area=r['sector'],private=True,
            fit=fits[r['flag']],archived=r['archived'],buyer=r['buyer'],test=r['test'],sources=r['keys']))
    if len({r['name'] for r in projects['public']}) != 451 or len(projects['public']) != 451:
        parser.error('Expected 451 unique entries in the December snapshot.')
    projects['other'] = []

def script(text):
    return '<script>' + text.replace('</script',r'<\/script') + '</script>'

html = read('wtp/index.html').replace('href="/','href="https://pain.haam.co/')
html = html.replace('<link rel="stylesheet" href="https://pain.haam.co/wtp/style.css">',
                    '<style>' + read('wtp/style.css') + '</style>')
html = html.replace('<script src="/wtp/model.js"></script>',
                    script('window.kit=' + json.dumps(data).replace('<',r'\u003c')) + script(read('wtp/model.js')))
html = html.replace('<script src="/wtp/app.js"></script>',script(read('wtp/log.js')) + script(read('wtp/app.js')))
with out.open('x',encoding='utf-8') as output:
    output.write(html)
