import json,re
m=json.load(open('/home/claude/sk2/meta.json'));b=json.load(open('/home/claude/sk3/meta.json'))['gent'];R=json.load(open('/home/claude/sk3/rods.json'))
S={'cap':.45,'girl':.44,'gent':.455,'fox':.45,'gon':.45,'tug':.46};N={'cap':.43,'girl':.42,'gent':.4375,'fox':.43,'gon':.43,'tug':.44}
q=N['gent']/S['gent'];f=lambda v,k:[round(x*k,2) for x in v]
m['gent']['far']=f(b['far'],q);m['gent']['near']=f(b['near'],q)
for k in m:
    k2=N[k]/S[k];r=R[k];m[k]['rod']=f(r['rod'],k2);m[k]['tip']=f(r['tip'],k2);m[k]['flt']=f(r['flt'],k2);m[k]['wl']=round(r['wl']*k2,2);m[k]['ch']=[f(c['b'],k2)+f(c['at'],k2) for c in r['charms']]
# The new floats: the girl's lily a tenth smaller, the fox's acorn and the boatman's tugboat from cutfloat.py.
m['girl']['flt']=f(m['girl']['flt'],.9);m['girl']['wl']=round(m['girl']['wl']*.9,2)
z=.235/S['fox'];m['fox']['flt']=f([-60,-8,120,168],z);m['fox']['wl']=round(142*z,2)
T=json.load(open('/home/claude/sk3/tug.json'));z=.158/S['tug'];m['tug']['flt']=f(T['box'],z);m['tug']['wl']=round(T['wl']*z,2)
json.dump(m,open('/home/claude/sk3/box.json','w'))
s=open('/home/claude/sk2/gen.py').read()
s=s.replace("/home/claude/sk2/meta.json","/home/claude/sk3/box.json").replace("open('/home/claude/sk2/anglers.js','w')","open('/home/claude/sk3/anglers.js','w')").replace("tools/skins/cut3.py)","tools/skins, cut3.py, cutboat.py and cutrod.py)")
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]);s=s.replace(a,b)
r("fx = n(tx + 67 * s), fy = n(foot * s - 1);","fx = n(tx + drift * s), fy = n(foot * s - 1), fw = b.flt[2] * s;")
r("seat, move, lamps, flies) {","seat, move, drift, glow, lamps, flies) {")
r("lean in degrees],","lean in degrees],\n    // drift: how far past the tip the float lies, glow: how brightly it shines,")
i=s.index("        float: '<image");j=s.index("\n",i)
s=s[:i]+"""        // The float hangs from its own ring at (0, 0); at rest the water cuts across it wl below that.
        wlf: n(b.wl * s), fw: n(fw), fh: n(b.flt[3] * s), glow: glow, reel: key === 'boatman' ? 28 : 0,   // the boatman reels in further, clear of the dog
        float: '<image href="bg/coast-' + pic + '-float.webp" x="' + n(b.flt[0] * s) + '" y="' + n(b.flt[1] * s) + '" width="' + n(fw) + '" height="' + n(b.flt[3] * s) + '" preserveAspectRatio="none"/>',
        // Whatever hangs from the rod: [picture, where it hangs on the rod].
        charms: b.ch.map(function (c, i) { return { at: [n(c[4] * s), n(c[5] * s)], art: '<image href="bg/coast-' + pic + '-charm' + (i || '') + '.webp" x="' + n(c[0] * s) + '" y="' + n(c[1] * s) + '" width="' + n(c[2] * s) + '" height="' + n(c[3] * s) + '" preserveAspectRatio="none"/>', len: Math.ceil(c[3] * s) + 4 }; }) };"""+s[j:]
s=s.replace("n(b.flt[3] * s) + '\" preserveAspectRatio=\"none\"/>',","n(b.flt[3] * s) + '\" preserveAspectRatio=\"none\"/>',",1)
r("glow: glow,\n","glow: glow, reel: key === 'boatman' ? 28 : 0,   // the boatman reels in further, clear of the dog\n") if False else None
for a,b2 in [("[15, .7, 1.1, 7],","39, .5,"),("[13, .9, 1.4, 8],","33, .6,"),("[16, .75, 1.1, 6],","24, .45,"),("[14, .95, 1.4, 8],","26, .8,"),("[18, .5, .8, 4.5],","54, .8,"),("[18, .4, .7, 5],","48, .45,")]:
    r(a,a+" "+b2)
# tackle: the float is now measured from its ring
r("fl: [n(10 + fx), n(wy + 3)]","fl: [n(10 + fx), n(wy + 2)]")
i=s.index("    var n = function (v) { return +v.toFixed(2); }, F = a.fl");j=s.index("    var anim = function",i)
s=s[:i]+"""    // F: where the water cuts the float. K: its ring, where the line is tied.
    var n = function (v) { return +v.toFixed(2); }, F = a.fl, T = [10 + a.tip[0], -30 + a.tip[1]], K = [F[0], F[1] - a.wlf], v = [T[0] - K[0], T[1] - K[1]];
    var LEN = Math.hypot(v[0], v[1]), ANG = Math.atan2(v[1], v[0]), R = Math.ceil(LEN) + 4, css = '', H = a.fh, dip = a.wlf * .8;
"""+s[j:]
r("hang = 60;","hang = Math.min(52, a.reel || 92 - H), sways = a.charms.map(function () { return ''; }), lag = 0, spin = 0, was = null;")
r("[64, 10], [69, 8], [90, 6], [92.5, 7], [94.5, -1.5]","[64, dip], [69, dip * .85], [90, 5], [92.5, dip * .6], [94.5, -1.5]")
i=s.index("        var kh = [p[0]");j=s.index("        line += ",i)
s=s[:i]+"""        var kh = [p[0] + hang * Math.sin(sw), p[1] + hang * Math.cos(sw)];
        // It turns about its ring in the air, and about the waterline in the sea.
        var kw = turn([F[0], F[1] + dy - a.wlf], [F[0], F[1] + dy], rw), k = [kw[0] + (kh[0] - kw[0]) * up, kw[1] + (kh[1] - kw[1]) * up - (t > 88 ? 26 * Math.sin(Math.PI * up) : 0)];
        var w = [p[0] - k[0], p[1] - k[1]], ang = Math.atan2(w[1], w[0]) * 180 / Math.PI;
"""+s[j:]
r("n(c[0] - F[0]) + 'px,' + n(c[1] - F[1]) + 'px) rotate(' + n(rot)","n(k[0] - K[0]) + 'px,' + n(k[1] - K[1]) + 'px) rotate(' + n(rot)")
# charms: they hang straight down whatever the rod does, and swing after it moves
r("      }\n      css = '<style>","""        var tilt = track(t, BEND) + m.lean * track(t, LEANS) + m.rock * (2 * u - 1);
        if (was !== null) for (var z = 0, hs = (t - last) / 8; z < 8; z++) { spin += (-0.32 * (lag + 0) - 0.16 * spin - (tilt - was) / 8 / Math.max(hs, .01) * 0.10) * hs; lag += spin * hs; }
        was = tilt; last = t;
        sways.forEach(function (_, q) { sways[q] += n(t) + '%{transform:rotate(' + n(-tilt + (t >= 98 ? lag * (100 - t) / 2 : lag) * (1 - q * .15)) + 'deg)}'; });
      }
      css = '<style>""")
r("'{' + bob + '}</style>'","'{' + bob + '}' + sways.map(function (x, q) { return '@keyframes ch' + q + '-' + key + '{' + x + '}'; }).join('') + '</style>'")
r("track(t, [[0, 0], [58, 0], [60, 1.5], [61.5, 0], [64, 5], [68, 5], [70.5, -13], [73, -16], [86, -15], [88.5, -20], [90.5, 5], [93, 0], [100, 0]])","track(t, BEND)")
r("track(t, [[0, 0], [69, 0], [71, -1], [76, -.6], [86, -.6], [88.5, -1], [90.5, .25], [94, 0], [100, 0]])","track(t, LEANS)")
r("  function anglerTackle(a, key) {","  var BEND = [[0, 0], [58, 0], [60, 1.5], [61.5, 0], [64, 5], [68, 5], [70.5, -13], [73, -16], [86, -15], [88.5, -20], [90.5, 5], [93, 0], [100, 0]], LEANS = [[0, 0], [69, 0], [71, -1], [76, -.6], [86, -.6], [88.5, -1], [90.5, .25], [94, 0], [100, 0]];\n  function anglerTackle(a, key) {")
# art
i=s.index("    var y = F[1] + 2, bx");j=s.index("  // A still picture of one of them, for the menu.",i)
s=s[:i]+"""    var y = F[1], bx = v[0] * .42 + v[1] * .03, by = v[1] * .52, co = Math.cos(-ANG), si = Math.sin(-ANG), rx = n(Math.max(11, a.fw * .5 + 4)), ry = n(rx * .3), W = 260, up = 240, box = Math.max(a.fw, H + 26) + 4;
    return { css: css,
      // The charms sit in the rod's own group, measured from the hand.
      charms: a.charms.map(function (c, q) { return '<g transform="translate(' + c.at[0] + ' ' + c.at[1] + ')"><g class="charm"' + anim('ch' + q + '-') + '><rect x="' + -c.len + '" y="' + -c.len + '" width="' + 2 * c.len + '" height="' + 2 * c.len + '" fill="none"/>' + c.art + '</g></g>'; }).join(''),
      art:
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><ellipse rx="' + n(rx * 1.7) + '" ry="' + n(ry * 1.7) + '" fill="none" stroke="#86a5f2" stroke-width="1.300" opacity=".45"/><ellipse rx="' + rx + '" ry="' + ry + '" fill="#0a1230" opacity=".5"/>' + (a.glow ? '<path d="M-6 ' + n(ry + 4) + 'h12M-4 ' + n(ry + 7.500) + 'h7" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity="' + n(a.glow * .7) + '"/>' : '') + '</g></g>' +
      '<svg x="' + n(F[0] - W + 60) + '" y="' + n(y - up) + '" width="' + W + '" height="' + up + '" viewBox="0 0 ' + W + ' ' + up + '" overflow="hidden"><g transform="translate(' + (W - 60) + ' ' + n(up - a.wlf) + ')"><g class="floatbob"' + anim('fb-') + '><rect x="' + n(-box) + '" y="' + n(-box) + '" width="' + n(2 * box) + '" height="' + n(2 * box) + '" fill="none"/>' +
        (a.glow ? '<circle cy="' + n(H * .58) + '" r="' + n(Math.max(a.fw, H) * .78) + '" fill="url(#cLamp)" opacity="' + a.glow + '"/>' : '') +
        '<g transform="translate(0 ' + n(H - 2.500) + ')"><path d="M0 0V6" stroke="#e6ecff" stroke-width=".900" opacity=".9"/><path d="M0 6V11.500Q0 14.500 2.700 14.500Q5.200 14.500 5.200 11.700L3.600 12.800" stroke="#dfe6f5" stroke-width="1.300" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="drip" d="M0 16q-1.700 2.600 0 3.600q1.700 -1 0 -3.600Z" fill="#bcd0ff"/></g>' + a.float + '</g></g></svg>' +
      '<g transform="translate(' + n(K[0]) + ' ' + n(K[1]) + ')"><g class="fishline"' + anim('fl-') + (key ? '' : ' transform="rotate(' + n(ANG * 180 / Math.PI) + ')"') + '><rect x="' + -R + '" y="' + -R + '" width="' + 2 * R + '" height="' + 2 * R + '" fill="none"/><path d="M' + n(LEN) + ' 0Q' + n(bx * co - by * si) + ' ' + n(bx * si + by * co) + ' 0 0" stroke="#e6ecff"' + (key ? ' vector-effect="non-scaling-stroke" style="stroke-width:calc(1.3px*var(--s,1))"' : ' stroke-width="1.300"') + ' fill="none" opacity=".9"/></g></g>' +
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><path d="M' + -rx + ' -.600Q0 ' + n(ry * 1.500) + ' ' + rx + ' -.600" stroke="#86a5f2" stroke-width="1.400" fill="none" stroke-linecap="round" opacity=".8"/><path d="M' + n(-rx * .55) + ' .600Q0 ' + n(ry * .75) + ' ' + n(rx * .55) + ' .600" stroke="#cfdcff" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".6"/></g>' + (key ? '<ellipse class="biteRing" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#dfe6ff" stroke-width="1.500"/>' : '') + '</g>' };
  }
"""+s[j:]
r("a.water + a.far + a.rod + a.body + a.near + a.front + anglerTackle(a).art","a.water + a.far + a.rod + '<g transform=\"translate(10 -30)\">' + anglerTackle(a).charms + '</g>' + a.body + a.near + a.front + anglerTackle(a).art")
r('viewBox="-138 -122 288 158"','viewBox="-138 -122 292 158"')
s=s.replace('width="288"','width="292"').replace("Q130 -56 150 -46","Q130 -56 154 -46")
# the gentleman's new boat
r(".455, 109, -55, 165,",".455, 115, -57, 168,");r("[-147, -68, 32]","[-145, -72, 32]")
open('/home/claude/sk3/gen_run.py','w').write(s)
