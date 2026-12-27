"""Cuts, mixes and packs the recorded sounds into index.html.

Every recording is CC0 and comes from the npm package game-sound-effects 0.2.6 (see SOUNDS.md).
  npm pack game-sound-effects@0.2.6 && tar xzf game-sound-effects-0.2.6.tgz
  python3 tools/make-sounds.py package/public/sounds      (needs ffmpeg and numpy)
"""
import base64, json, os, re, subprocess, sys, tempfile
import numpy as np

SR = 32000
ROOT = sys.argv[1]
PAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
SHORT = {'o': 'opengameart/', 'f': 'freesound/', 'r': 'rpg-audio/', 'i': 'impact-sounds/'}


def P(name, start=0, end=None, rate=1, gain=1, at=0, hp=70, lp=15000, fade=.03, rise=0):
    """One piece of a recording: cut, speed (which also moves the pitch), loudness and when it starts.
    rise and fade are the seconds it takes to come in and die away."""
    return dict(name=name, start=start, end=end, rate=rate, gain=gain, at=at, hp=hp, lp=lp, fade=fade, rise=rise)


def n(pattern, *ids, **k):
    return [[P(pattern % i, **k)] for i in ids]


W3 = 'o:whoosh-3'  # a staff swung round and round: one swing is about .55 s to 1.5 s
SETS = {
    # sword: the rush of air first, a faint blade on top
    'swing': [[P(W3, a, a + .72, r, 1, hp=180, rise=.07, fade=.08), P('r:' + k, .1, .5, 1.15 * r / 2.6, .3, .02, 1500)]
              for a, r, k in [(.98, 2.3, 'knifeSlice'), (2.11, 2.6, 'knifeSlice2'), (3.22, 2.15, 'knifeSlice'), (4.33, 2.45, 'knifeSlice2')]],
    'heavy': [[P(W3, a, a + .75, r, 1, hp=90, rise=.09, fade=.1)] for a, r in [(.95, 1.6), (2.08, 1.75), (3.2, 1.5)]],
    'blaze': [[P(W3, a, a + .72, 2, 1, hp=150, rise=.07, fade=.08), P('o:campfire-1', b, b + .7, 1.2, .8, 0, 120, fade=.25)] for a, b in [(.98, 1), (2.11, 5), (3.22, 9)]],
    # blade on an animal: a body thump, a wet cut and a small slap
    'hit': [[P('i:impactPunch_heavy_00%d' % i, 0, .35, 1.25, 1), P(c, s, s + .4, 1.05, .9, .005, 150), P('o:slap-1', 0, .15, 1, .25, 0, 600)]
            for i, c, s in [(0, 'f:chop_food-4', .06), (1, 'f:chop_food-5', .02), (2, 'f:chop_food-6', .04), (3, 'f:chop_food-4', .06)]],
    'slice': [[P('r:knifeSlice', .2, .5, 1.1, 1, hp=700)], [P('r:knifeSlice2', .2, .5, 1.1, 1, hp=700)], [P('r:knifeSlice', .2, .5, 1.25, 1, hp=700)]],
    # axe on a trunk
    'chop': [[P('o:wood_chop-1', 0, .45, 1, 1), P(k, 0, .24, r, .8), P('r:chop', 0, .22, r, .5)]
             for k, r in [('o:wood_chop-2', 1), ('o:wood_chop-4', 1), ('o:wood_chop-2', .9), ('o:wood_chop-4', .92)]],
    'timber': [[P('o:twig_snap-1', 0, .33, .55, .9), P('o:twig_snap-2', 0, .59, .7, .7, .3), P('o:leaves-4', 0, 2.1, .85, .9, .5), P('o:ground_slam-2', 0, .44, .75, 1.2, 1.25), P('o:wood_chop-4', 0, .24, .6, .7, 1.27)],
               [P('o:twig_snap-1', 0, .33, .6, .9), P('r:creak2', 0, .86, .6, .5, .1), P('o:leaves-5', 0, 1.37, .8, .9, .55), P('o:ground_slam-5', 0, .38, .7, 1.2, 1.3), P('o:twig_snap-2', 0, .59, .8, .5, 1.35)]],
    'rock': [[P('i:impactMining_00%d' % i, 0, .8, 1.1, 1), P('o:hammer-4', 0, .19, .9, .3)] for i in (0, 1, 3)],
    'smash': [[P('i:impactMining_002', 0, .8, .85, 1), P('o:ground_slam-5', 0, .38, .9, 1), P('i:impactPlate_heavy_00%d' % i, 0, .5, .7, .4, .08)] for i in (0, 2)],
    # feet
    'grass': [[P('i:footstep_grass_00%d' % i, 0, .4, 1, .6), P('o:leaves-3', s, s + .22, 1, .7, .01, 500)] for i, s in enumerate((.02, .16, .3, .1, .24))],
    'wood': n('i:footstep_wood_00%d', 0, 1, 2, 3, 4), 'stone': n('r:footstep0%d', 0, 2, 4, 6, 8), 'snowy': n('i:footstep_snow_00%d', 0, 1, 2, 3, 4),
    'sandy': [[P('i:footstep_carpet_00%d' % i, 0, .18, .8, .8), P('i:footstep_snow_00%d' % i, 0, .3, .8, .35, 0, 500)] for i in range(3)],
    'ladder': [[P('i:footstep_wood_001'), P('r:creak3', gain=.4, at=.03)], [P('i:footstep_wood_003'), P('r:creak3', gain=.4, rate=1.15, at=.03)]],
    'paddle': [[P('o:swim-1', .2, .5)], [P('o:swim-1', .5, .85)], [P('o:splash-4', 0, .31, hp=200)]],
    'splash': [[P('o:splash-2'), P('o:splash-3', 0, .9, 1.1, .7)], [P('o:splash-5'), P('o:splash-3', .4, 1.5, 1.1, .7)]],
    'rustle': [[P('o:leaves-1')], [P('o:leaves-3')], [P('o:leaves-2', 0, .8)]],
    # things
    'coin': [[P('r:handleCoins', .085, .45, hp=900)], [P('r:handleCoins2', hp=900)], [P('r:handleCoins', .085, .45, 1.15, hp=900)]],
    'keys': [[P('o:chain-4', hp=700)], [P('o:chain-3', 0, .4, 1.15, hp=700)]],
    'log': [[P('i:impactWood_light_00%d' % i), P('o:hammer-2', gain=.3)] for i in (0, 2, 4)],
    'eat': [[P('o:eat-1')], [P('o:eat-2')], [P('o:eat-4')]], 'gulp': [[P('o:drink-1', 1.4, 2.1)], [P('o:drink-5')]],
    'sizzle': [[P('f:frying_sizzle-2', a, a + 1.1, fade=.7)] for a in (2, 9)],
    'hammer': n('o:hammer-%d', 1, 2), 'creak': [[P('r:doorOpen_2', 0, .9)], [P('r:creak2')]], 'cloth': n('r:cloth%d', 1, 4),
    'hurt': [[P('i:impactPunch_medium_001', gain=.9), P('f:gasp-1', .03, .45, r, .7, .04, 150)] for r in (.95, 1.08)] + [[P('i:impactPunch_medium_003', gain=.9), P('f:gasp-2', .02, .45, 1, .7, .04, 150)]],
    # magic you can almost believe: real fire, thunder, ice and wind
    'fireball': [[P(W3, a, a + .8, 1.1, 1, hp=80, rise=.1, fade=.2), P('o:campfire-1', b, b + 1.1, 1, 1, 0, 120, fade=.4)] for a, b in [(.95, 2), (3.2, 7)]],
    'burst': [[P('f:firework-1', 0, .9, .8, 1, fade=.4), P('o:ground_slam-1', gain=.8), P('o:campfire-1', 3, 4, 1, .5, .08, 200, fade=.6)], [P('f:firework-3', 0, 1, .85, 1, fade=.4), P('o:ground_slam-3', gain=.8), P('o:campfire-1', 6, 7, 1, .5, .08, 200, fade=.6)]],
    'charge': [[P('o:electric-1', 1.2, 1.9, 1.1)]],
    'zap': [[P('o:electric-1', 2.95, 3.5, 1.2, .9, 0, 300, fade=.3), P('f:firework-3', 0, .8, 1.2, 1, .02, fade=.3), P('o:thunder-1', .5, 3, 1, 1.2, .05, 50, fade=.9)]],
    'frost': [[P('o:ice-2')]], 'gust': [[P('o:whoosh-1', 0, 1.7, .55, .8, 0, 150, 7000, .8), P(W3, .5, 1.55, .7, .8)]],
    'pop': [[P('o:squish-1', gain=.8), P('i:impactSoft_heavy_000', 0, .3, 1.3)], [P('o:squish-5', gain=.8), P('i:impactSoft_heavy_002', 0, .3, 1.3)]],
    'spud': [[P(W3, .98, 1.7, 1.9, 1, hp=120, rise=.06, fade=.08), P('o:pop-3', gain=.7)], [P(W3, 2.11, 2.83, 2.1, 1, hp=120, rise=.06, fade=.08), P('o:pop-1', gain=.7)]],
    'hatch': [[P('o:eat-2', 0, .8, .8, 1), P('o:twig_snap-1', 0, .33, 1, .7, .35), P('o:roar-5', 0, .76, 2.1, .5, .8, 200)]],
    # creatures
    'roar': [[P('o:roar-1', 0, 2.2, .9), P('o:roar-3', 0, 2.2, 1, .7)], [P('o:roar-2', 0, 2.7, 1), P('o:roar-1', 0, 1.6, .75, .7)]],
    'breath': [[P('o:whoosh-1', 0, 2.3, .8, .7, 0, 150, 8000, .8), P('o:campfire-1', 8, 10, .8, 1, .05, 100, fade=.8)]],
    'snore': [[P('f:snore-2', 1.45, 3.1, .6, 1, 0, 60, 3500, .2)], [P('f:snore-2', .1, .9, .6, 1, 0, 60, 3500, .2)]],
    'flap': [[P('o:wing_flap-2', .07, .35, .6, 1, hp=60)], [P('o:wing_flap-2', .07, .35, .7, 1, hp=60)]],
    'squawk': [[P('o:roar-5', 0, .76, 1.9, hp=200)], [P('o:roar-4', 0, .6, 2, hp=200)]],
    'troll': [[P('o:roar-4', 0, .8, 1.05)], [P('o:roar-5', 0, .76, .95)], [P('o:zombie-4', 0, .83, .8)], [P('o:zombie-2', .2, 1.1, .85)]],
    'slime': [[P('o:squish-3'), P('o:bubbles-3', gain=.6)], [P('o:squish-4'), P('o:bubbles-5', gain=.6)], [P('o:squish-5', rate=.8), P('o:bubbles-2', gain=.6)]],
    'boar': [[P('f:pig-2', 0, .8, .9)], [P('f:pig-3', 0, .9, .9)], [P('f:pig-4', 0, .8, .85)]],
    'deer': [[P('o:sheep-2', .2, .85, .8)], [P('o:breath-1', 0, .43, .9)]],
    'cackle': [[P('o:laugh-1')], [P('o:laugh-2')]], 'hiss': [[P('o:hiss-1')], [P('o:hiss-3', rate=.9)]],
    'groan': [[P('o:zombie-1')], [P('o:zombie-3', rate=.85)], [P('o:zombie-5', rate=.85)]],
    'golem': [[P('o:roar-3', 0, 1.2, .8, fade=.4), P('i:impactMining_00%d' % i, 0, .9, .7, .8)] for i in (0, 4)],
    'quake': [[P('o:thunder-1', .5, 3.2, .75, 1, 0, 35, 900, 1), P('o:ground_slam-1', 0, .45, .6, .5), P('i:impactMining_001', 0, .9, .6, .4, .5)]],
    'drip': [[P('f:drip-4', .02, .3, 1, hp=500)], [P('f:drip-4', 3.05, 3.4, 1, hp=500)], [P('f:drip-1', 0, .25, hp=500)]],
    'bird': [[P('o:bird-1', 0, 1.8, hp=1000, fade=.3)], [P('o:bird-2', 1.1, 3, hp=1000, fade=.3)], [P('o:bird-3', 1.5, 3.4, hp=1000, fade=.3)], [P('o:bird-4', hp=1000, fade=.2)], [P('o:bird-5', .35, 2.4, hp=1000, fade=.2)], [P('o:bird-1', 2.6, 4.2, hp=1000, fade=.3)]],
    'owl': [[P('f:owl-2', 0, 3, hp=200, fade=.3)], [P('f:owl-1', .3, 2, hp=300, fade=.3)]], 'frog': n('o:frog-%d', 1, 2, 3, hp=250),
    'wolf': [[P('f:wolf_howl-1', .3, 5, hp=250, fade=.6)], [P('f:wolf_howl-2', 0, 4.6, hp=200, fade=.6)]],
}
# sounds that never stop, a little longer than their loop so the game can melt the end into the start
BEDS = {'wind': [P('o:wind-4', 1, 11, hp=80)], 'water': [P('o:water_flow-2', 0, 8.7, hp=120)], 'fire': [P('o:campfire-1', .5, 9.5, hp=140)],
        'crickets': [P('o:crickets-2', 0, 9.5, hp=1500), P('o:crickets-1', .4, 9.9, gain=.5, hp=1500), P('o:crickets-2', 1.5, 9.5, .93, .6, 0, 1500), P('o:crickets-2', 0, 1.8, 1.04, .6, 7.8, 1500)]}
used = {}


def cut(p):
    folder, name = p['name'].split(':')
    path = SHORT[folder] + name + '.mp3'
    used[path] = 1
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, path), '-ac', '1', '-af', f"highpass=f={p['hp']},highpass=f={p['hp']},lowpass=f={p['lp']}", '-ar', str(round(SR / p['rate'])), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    r = SR / p['rate']
    x = x[int(p['start'] * r):int(p['end'] * r) if p['end'] else None]
    a, b = min(len(x) // 2, int(p['rise'] * SR) or (60 if not p['start'] else 200)), min(len(x) // 2, int(p['fade'] * SR))
    x[:a] *= np.linspace(0, 1, a)
    x[len(x) - b:] *= np.linspace(1, 0, b) ** 1.5
    return x / (abs(x).max() or 1) * p['gain']


def mix(parts, bed=False):
    L = [(int(p['at'] * SR), cut(p)) for p in parts]
    o = np.zeros(max(a + len(x) for a, x in L))
    for a, x in L:
        o[a:a + len(x)] += x
    if bed:
        return np.tanh(o * .13 / np.sqrt((o ** 2).mean()))
    k = 1600  # even out how loud each one feels, keeping sharp knocks sharp
    e = np.sqrt(np.convolve(o ** 2, np.ones(k) / k, 'same').max())
    o = np.tanh(o * min(.3 / e, 1.25 / abs(o).max()))
    q = np.nonzero(abs(o) > .003)[0]
    return o[max(0, q[0] - 30):q[-1] + 200]


def pack(x, rate):
    with tempfile.TemporaryDirectory() as d:
        f = d + '/a.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', rate, f], input=x.astype(np.float32).tobytes(), check=True)
        return base64.b64encode(open(f, 'rb').read()).decode()


out = {}
for name, takes in SETS.items():
    out[name] = [pack(mix(t), '40k') for t in takes]
for name, parts in BEDS.items():
    out[name] = [pack(mix(parts, True), '32k')]
page = open(PAGE, encoding='utf8').read()
tag = '<script type="application/json" id="recordings">' + json.dumps(out, separators=(',', ':')) + '</script>'
page = re.sub(r'\n?<script type="application/json" id="recordings">.*?</script>', '', page, flags=re.S)
page = page.replace('</body>', tag + '\n</body>') if '</body>' in page else page.rstrip('\n') + '\n' + tag + '\n'
open(PAGE, 'w', encoding='utf8').write(page)
print(len(out), 'sounds,', sum(map(len, out.values())), 'takes,', len(tag) // 1024, 'KB')
json.dump(sorted(used), open(os.path.join(tempfile.gettempdir(), 'used-sounds.json'), 'w'))
