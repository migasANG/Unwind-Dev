  // ---- Falling snow and leaves, and running water ----
  /* Small moving pictures, each on a canvas of its own and drawn by the graphics card: the snow of the winter scenes, the leaves of autumn, and the river of the alternative
     Spring. Both go by the clock, so they look the same at 30 or 144 frames a second. Without 3D support, or when nothing should move, the
     painting stays as it is. opt: alive() says whether the canvas is still wanted, still() whether to hold for a moment (a menu is open, the tab is hidden). */
  var Weather = (function () {
    function program(gl, vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); if (window.unwindGlLog && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(s)); });
      gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    function context(canvas, opt) {
      var gl = null; try { gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opt.keep }); } catch (e) {} return gl;
    }
    // Calls paint(seconds) for as long as the canvas is wanted. Time stands still while the picture does. A screen faster than 90 Hz gets every second picture: nobody can tell, and it is half the work.
    function run(canvas, gl, opt, t0, paint) {
      var t = t0, last = 0, lost = false;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; canvas.remove(); });
      var tick = function (now) {
        if (lost) return; if (!opt.alive()) { var x = gl.getExtension('WEBGL_lose_context'); lost = true; if (x) x.loseContext(); return; }
        requestAnimationFrame(tick); if (last && opt.still()) { last = now; return; } if (last && now - last < 10.6) return;
        if (last) t += Math.min(0.1, (now - last) / 1000); last = now; paint(t);
      };
      if (opt.hand) return paint;
      requestAnimationFrame(tick); return paint;
    }
    /* Snow, and the leaves of autumn. They come down along WAYS_DOWN: so many degrees to the left or right of straight down. All of these are in use all the time and
       none of them ever changes: whatever has started to fall goes straight on, at one speed, to the end. Only where and when each one starts is left to chance, all
       along the top edge (and as far beyond its corners as it takes for a slanting one to reach every part of the picture). Each also has a depth: far ones are small,
       slow and pale and settle on the hills, near ones are big and quick; a few of the near flakes have six arms. */
    var WAYS_DOWN = [-32, -24, -16, -9, -3, 4, 11, 18, 26, 34], LEAF_WAYS = [14, 21, 28, 35, 42, 49, -12, -22];
    var SNOW_VS = 'attribute vec4 a;attribute vec3 b;uniform vec2 size;uniform float k;varying vec4 v;varying float spin;' +
      'void main(){gl_Position=vec4(a.x/size.x*2.-1.,1.-a.y/size.y*2.,0.,1.);gl_PointSize=(a.z*2.+1.5)*k;v=vec4(a.w,b.x,b.y,a.z*k);spin=b.z;}';
    var SNOW_FS = 'precision mediump float;varying vec4 v;varying float spin;' +
      'void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),c;' +
      'if(v.z>.5){float an=atan(p.y,p.x)+spin,s=1.0471976;an=abs(mod(an,s)-s*.5);vec2 q=vec2(cos(an),sin(an))*r;float e=1.6/max(v.w,1.);' +
      // One arm, folded six times: the stem, two pairs of twigs and a soft heart.
      'float w=.062;float arm=(1.-smoothstep(w,w+e,q.y))*(1.-smoothstep(.84,.84+e,q.x));vec2 o=q-vec2(.44,0.);float tw=abs(o.x*.866-o.y*.5)*1.;float along=o.x*.5+o.y*.866;arm=max(arm,(1.-smoothstep(w*.9,w*.9+e,tw))*step(0.,along)*(1.-smoothstep(.27,.27+e,along)));' +
      'o=q-vec2(.2,0.);tw=abs(o.x*.866-o.y*.5);along=o.x*.5+o.y*.866;arm=max(arm,(1.-smoothstep(w*.9,w*.9+e,tw))*step(0.,along)*(1.-smoothstep(.2,.2+e,along)));' +
      'c=max(arm*.95,(1.-smoothstep(.0,1.,r))*.3);}' +
      'else c=1.-smoothstep(v.y,1.,r);' +
      'c*=v.x;gl_FragColor=vec4(c);}';
    // What falls: n of them, each on one of the ways. f.d is its depth, 0 to 1. make(f) gives each new one its looks: size (px) and speed (fall, in px a second).
    function falling(n, ways, w, h, ground, power, make) {
      var R = Math.random, all = [], turn = Math.floor(R() * ways.length), i, mix = function (a, b, u) { return a + (b - a) * (u < 0 ? 0 : u > 1 ? 1 : u); };
      var start = function (f, first) {
        make(f); f.end = mix(ground, 1, (f.d - 0.05) / 0.5) * h + (R() - 0.5) * h * 0.1 * (1 - f.d) + f.px * 2;
        var far = f.end * f.lean;   // how far to the side it gets on its way down
        f.x0 = -40 - Math.max(0, far) + R() * (w + 80 + Math.abs(far)); f.y = first ? -f.px * 2 + R() * (f.end + f.px * 2) : -f.px * 2; f.wait = first ? 0 : R() * 2.4;
      };
      // Every way gets its share of every depth.
      for (i = 0; i < n; i++) { var f = { d: Math.pow((i + 0.5) / n, power), lean: Math.tan(ways[(i + turn) % ways.length] * Math.PI / 180) }; f.slow = Math.cos(Math.atan(f.lean)); all.push(f); start(f, true); }
      return { all: all, step: function (dt) { for (var i = 0; i < n; i++) { var f = all[i]; if (f.wait > 0) { f.wait -= dt; continue; } f.y += f.fall * f.slow * dt; f.spin += f.turn * dt; if (f.y > f.end) start(f, false); } }, x: function (f) { return f.x0 + f.y * f.lean; }, seen: function (f) { return f.wait > 0 ? 0 : Math.min(1, Math.max(0, (f.end - f.y) / (h * mix(0.05, 0.012, f.d)))); } };
    }
    function some(a, b) { return a + (b - a) * Math.random(); }
    function mixed(a, b, u) { return a + (b - a) * (u < 0 ? 0 : u > 1 ? 1 : u); }
    function dots(canvas, opt, gl, p, n, per, parts) {   // the card's side of it: n points with so many numbers each
      var data = new Float32Array(n * per), at = 0;
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      parts.forEach(function (q) { var l = gl.getAttribLocation(p, q[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, per * 4, at * 4); at += q[1]; });
      gl.uniform2f(gl.getUniformLocation(p, 'size'), opt.w, opt.h); gl.uniform1f(gl.getUniformLocation(p, 'k'), canvas.width / opt.w);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); return data;
    }
    function play(canvas, gl, opt, air, data, per, fill) {
      var was = opt.t0 || 40;
      return run(canvas, gl, opt, was, function (t) {
        var dt = t - was, i; was = t; while (dt > 0) { air.step(Math.min(dt, 0.1)); dt -= 0.1; }
        for (i = 0; i < air.all.length; i++) fill(air.all[i], i * per);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, air.all.length);
      });
    }
    function snow(canvas, opt) {
      var gl = context(canvas, opt), p = gl && program(gl, SNOW_VS, SNOW_FS); if (!p) return null;
      var n = Math.round(Math.max(110, Math.min(420, opt.w * opt.h / 4200))), data = dots(canvas, opt, gl, p, n, 7, [['a', 4], ['b', 3]]);
      var air = falling(n, WAYS_DOWN, opt.w, opt.h, opt.ground || 0.62, 1.5, function (f) {
        var d = f.d; f.px = mixed(1.4, 7.2, d * d) * some(0.68, 1.35); f.fall = mixed(17, 78, d) * some(0.75, 1.3); f.star = d > 0.68 && Math.random() < 0.42; if (f.star) f.px *= 1.5; f.spin = some(0, 6.3); f.turn = some(-0.9, 0.9);
        f.soft = f.star ? 0 : mixed(0.44, some(0.45, 0.75), d); f.pale = mixed(0.6, 0.95, d / 0.45) * mixed(1, 0.8, (d - 0.8) / 0.2) * some(0.75, 1);
      });
      return play(canvas, gl, opt, air, data, 7, function (f, o) { data[o] = air.x(f); data[o + 1] = f.y; data[o + 2] = f.px; data[o + 3] = f.pale * air.seen(f); data[o + 4] = f.soft; data[o + 5] = f.star ? 1 : 0; data[o + 6] = f.spin; });
    }
    /* Leaves. opt.shapes: [outline, veins, size, [three colours]], drawn about [0, 0] and some 24 units tall. Each is drawn once in each of its colours into one small
       picture (a row for every shape), and the falling ones show a piece of it, turning round and tumbling over as they go. */
    var LEAF_VS = 'attribute vec4 a;attribute vec4 b;uniform vec2 size;uniform float k;varying vec4 v;varying vec2 c;void main(){gl_Position=vec4(a.x/size.x*2.-1.,1.-a.y/size.y*2.,0.,1.);gl_PointSize=a.z*2.*k;c=vec2(cos(b.x),sin(b.x));v=vec4(b.y,b.z,b.w,a.w);}';
    var LEAF_FS = 'precision mediump float;varying vec4 v;varying vec2 c;uniform sampler2D leaves;uniform vec2 cells;void main(){vec2 p=gl_PointCoord*2.-1.;p=vec2(p.x*c.x+p.y*c.y,p.y*c.x-p.x*c.y);float q=max(abs(v.x),.3);p.x/=q;if(abs(p.x)>1.||abs(p.y)>1.)discard;vec4 t=texture2D(leaves,(vec2(v.y,v.z)+p*.5+.5)/cells);float l=v.x<0.?.82:1.;gl_FragColor=vec4(t.rgb*l,t.a)*v.w;}';
    function leaves(canvas, opt) {
      var gl = context(canvas, opt), p = gl && window.Path2D && program(gl, LEAF_VS, LEAF_FS); if (!p) return null;
      var rows = opt.shapes.length, S = rows > 4 ? 128 : 128, sheet = document.createElement('canvas'), g = sheet.getContext('2d'); sheet.width = S * 3; sheet.height = S * rows;
      opt.shapes.forEach(function (q, y) { q[3].forEach(function (color, x) { g.save(); g.translate((x + 0.5) * S, (y + 0.5) * S); g.scale(S / 30, S / 30); g.fillStyle = color; g.fill(new Path2D(q[0])); g.strokeStyle = '#6d2c10'; g.globalAlpha = 0.5; g.lineWidth = 0.8; g.lineCap = 'round'; g.stroke(new Path2D(q[1])); g.restore(); }); });
      var n = Math.round(Math.max(16, Math.min(44, opt.w * opt.h / 42000))), data = dots(canvas, opt, gl, p, n, 8, [['a', 4], ['b', 4]]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); texture(gl, 0, gl.CLAMP_TO_EDGE, function () { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); });
      gl.uniform1i(gl.getUniformLocation(p, 'leaves'), 0); gl.uniform2f(gl.getUniformLocation(p, 'cells'), 3, rows);
      var air = falling(n, LEAF_WAYS, opt.w, opt.h, opt.ground || 0.7, 0.8, function (f) {
        f.shape = Math.floor(Math.random() * rows); f.color = Math.floor(Math.random() * 3); f.px = mixed(11, 27, f.d) * some(0.85, 1.15) * opt.shapes[f.shape][2]; f.fall = mixed(34, 84, f.d) * some(0.85, 1.2); f.spin = some(0, 6.3); f.turn = some(0.4, 1.3) * (Math.random() < 0.5 ? -1 : 1); f.over = some(0, 6.3); f.tumble = some(0.9, 2.1);
      });
      return play(canvas, gl, opt, air, data, 8, function (f, o) { data[o] = air.x(f); data[o + 1] = f.y; data[o + 2] = f.px; data[o + 3] = air.seen(f); data[o + 4] = f.spin; data[o + 5] = Math.cos(f.over + f.tumble * f.y / f.fall); data[o + 6] = f.color; data[o + 7] = f.shape; });
    }
    /* The river. Its box in the landscape picture is BOX. WATER says for every spot whether it is water and how far the bank or the nearest rock is, FLOW which way
       the water runs there and how fast, and TINT its plain colour; all of it comes from the painting (tools/art/alt/river.py), so nothing can leave the river. The
       water is painted anew, the way it is in the picture: a few long flat strokes, a little lighter or darker than the water, but these drift along with the current. They
       lie flat on the water and are seen at a slant, smaller the farther away. The strokes are drawn once into a small picture that repeats (strokes), so the
       graphics card only has to look them up. */
    var BOX = [1024, 1040, 1168, 400], WATER = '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', FLOW = 'gICAgICAgICAgICAgICAgYCJf4l/iH6Ie4d1jF+XPak2yFPjUsZymHt/f3eCgYGGgIWAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB+gXuCeYN0hm+Hc4h8iX+IgIiBiICRb6pLwkLcZux8zYGhg4qChoKHgYeAhYCDgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH2De4N2hXOHcoZvh22KbIloiWaLaYxujXCTcqd0z1/kXux465HCiJaCiIGIgIiAhoCFgIOAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAe4Z4hnWHc4hyiHCIbotsi2mMZI5fj1aVTZ5CtEnaXu1o72npZcZ0n3yMf4iAiICHhIWWhZ+DmoSRg4mBhIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB8h3qHdoh0inOJcYlujG6Na41mkWKVWptTqE67V9Zr53jxd/F+1ZKwoZanjayMt4rIjNeL14jUjNaL1InQjceMvI2sjpqHjYKJgYWBgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH6Ie4d3iXWLdYx1jXWQdpR1l3OccKNsq2q2a8Rz04Lgleuu583J3a3gnN6U3ZDbjNmN24vYidaM2IvVitON0Y3Mks+X2JPaitKJy5DCkbuEuX63g7CIqImah4qDgoGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgImAi32NfI99kH+RgZKElYaZh6CGqYOygryExovOl9aq28TX3MHlqeOb3pPfkNyL2Y7citiJ1o3ZitWK1I3SjtCT1ZbckduK04rPkdaS24bQgMmFzIzPkdGU1JTQjsOHtoqnjZSKgoGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICDjISOhY+Fj4WOh42LjI+MlZCbmJ6lnbKZvZjEnMmmzLTMxcbTutur3aDdmN2T25Dbj9yM2YvZjdqL1ovWjtSN0Zbald2Q24rUi9KS25DdhtSCzYfPjdGR1JPWk9aNzorBjraWs521l6yJoYOdgpmDk4SIgoKBgICAgICAgICAgICAgICAgICAgICAgICAgICAgIaNiI2KjoqNiomLhY2CkYKZiaKUq6Gyr6+9qcKpw6/CucDEu86z1arYotmc2pfalNqS2pDZkNmQ2Y/Xj9eQ1pLXlduU3pDbi9WM1ZXgj96H1oLOiNGO05LVk9eS147OjMORu5vBodWZ3JDZiNGGyInAjreQpY+Qi4SEgICAgICAgICAgICAgICAgICAgICAgICAiIyKjYuMioqJhYmAin6Of5eFpZOxpba2uMCzwrC+tbq9tsWyzK3Sp9Wi153YmdmX2ZXZlNmT2JPYk9iT15TXlNiV2ZXak9mS2JLZk92R3I3Yi9SN1JDVk9eU2ZPYjs+Mw5TAo9Oh3ZfdkNmJ0YjIi8GPtpKlk5WSi4+ChYCAgICAgICAgICAgICAgICAgICAgICHiYqLiomJhomDiYCJfot9k4Cok7etub20wa/AsLe4sMCtx6vNp9Gk1KDWndeb15nYl9iX2JbYltiW15bXlteX15fYl9iX2JbYltiW2ZXZk9eS1pPVldWW1pfXltWV0ZbOndOn4J7eld6Q2IrRiciMwZK1laSZlpiQlp+SooiWhYuCh4GDgYGAgICAgICAgICAgICAhoaIh4iFiYKJf4h9iXyHfo6Ira2zv6y6qbOsqbmkw6PKo86i0qHUn9Wd1pzXmtea15nXmdeZ15nXmdeZ15rXmtea15rXmteZ15nXmdeY1pjVmdWa1ZvVm9Wb1JzTndOg16LcntyZ25TXkNGQypLDl7acnqGjprWi1JnWlNGSzYzCjLiRq5GZioyEg4GAgICAgICAgISDh4OJgol/h36EfoCAgICGh6Sxpaynpq6eu5vGm82c0Z3UntWe1p3WnNec15vXm9eb15vXm9ac1pzWndad1p3WndWd1Z3VndWd1Z3VndSe1J7Un9Og06DTodKi06PUo9ah15/WnNSa0JrMncaiv6y6vcm02qXbmdaU0pLNjcKOvJS6mLSUqJCcjY6IhoSAgICAgICAgIGAgYCAgICAgICAgICAjpGioqedsZq9mceazZzRnNWd1Z3Wnded153Xnded153Xntae1p/Wn9Wf1aDVoNSh1KHUodSh06HTotOi06PSo9Kk0qTRpdGl0abRptKm06bTpNKj0aLPo8ylyqnKsdO54rHhn9uZ1pXTk8yPw5C9l7uZspWlkZmOjoqIiICAgICAgICAgICAgICAgICAgICAgICBgZGNppizl7+YyJrNm9Gc1J3UntWe1p7Xntif16DXoNeg1qHWodWi1aPUo9Sk06TTpNKl0qXSptGm0afRp9Co0KjQqc+pz6rPqs+qz6rQqtCqz6nOqc2qzKvLrs2x0rPZrtql2J/Um9KYzJTDlr6cu5uvlqGTlY+Mi4aJgICAgICAgICAgICAgICAgICAgICAgICAgICEgpSIqI+/l82c0J3SntOf1J7Vntaf1qHVotai16PWo9ak1aXUptOm06fSqNKo0anQqdCqz6rPq86rzqzOrc2tza7Nrs2uzK/Mr8yvzK/Mr8yvy6/Kscqyy7POs9Cx0a3Qqc6mzKTHo8Gku6a0paifm5mQkIiLhIqAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGBjYWkjr2Y0J/Sn9Of1KHUotSj1aPVpdal16jUqdSp06rSqtGr0KzPrc+tzq7Nr8yvzLDLsMuxy7HKssqyyrPKs8mzybPJs8m0yLTItMi1yLbItsm2yrXLs8qxyK/Gr8KvvLG0s6m0mbGJpYKWgY6Bi4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCKhKSOv5nRotKj0qTTpdSm1ajUrNGs06zTrdGu0K/PsM6xzbHMssuzyrPJtMm1yLXItse2x7fGt8a3xrjGuMa4xbjFucW5xLrEusS6xbrFucW5xLjDuMC4vLq2vK3AoMWIxW+vc5B7iX+JgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgI2Gq5TJotGm0qfTq9Gt0a3TrtKx0bLQs860zbXLtsm2yLfHuMa4xbnFucS6xLrDu8O7w7zCvMK8wrzBvcG9wb3BvsC+wL7AvsC+wL6/vr2/usC2wrDFqMqd04rffcJ5lniDe4aAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgISCno/AodCtz63QrtGx0LTPtc+3zbjLucm6x7vGu8S8w7zCvcG9wb7Avr+/v7+/wL7AvsC+wb3BvcG9wrzCvMK8wrzDu8O6w7nEuMS1xrHIrMyl0Z3Ym9ybwIicfYh6hICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIKBm5DCp8+wz7POtc64zbvMvMu/x8DFwMPAwcDAwL7BvsG9wrzCu8O7w7rEusS5xLnFucW4xbjFuMa3xrfGt8e2x7XHtMiyybDLrc2o0aLWmdyJ2Xy4fpR/iX2HgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgISCpJfJss23zLrMvczBycbFxsLFv8W9xLzEu8W5xbjFuMa3xrbHtse1yLXItMi0yLPJs8mzybLKssqyyrHLsMuvzK7NrM6p0KbUotqa5Ibqecl8pH2MfYeAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI2Ju63KvMvBycbGysHMvsu7yrrJuMi2yLXItMmzybLKscqxy7DLr8uvzK/MrsyuzK7Nrc2tzazNrM6rzqrPqdCn0abTpNaj26Tlquux3a/Koq2Ql4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICEg62nycbFy8DNvc+60LfOtcy0zLLMscyvzK7Nrc2szavOq86qzqrPqc+pz6jPqNCo0KfQp9Cm0abRpdKk0qPTo9Si1qTZqd604cTax9LGx8C8gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgoKnq7/Nus+20bLTsdCxz7DPrs+sz6rPqNCn0KbQpdGl0aTRpNGj0qPSo9Ki0qLSotOh06HToNOg1J/Un9Wf1aDWotin2a/YudTDy8PBv7w=', TINT = 'NazqOK7rPLLtQLfwRb3yScH0TMT1T8b1T8b0TsTyS8HwR73uQrjtP7PrPa/qO63pOq3qOa7rN6/sNq7rNqzqNqrpNqnoNqjnNqblNqTjNaLgNJ/cM5vYMZfSMJLMLo3FLYi/LIS6K4G2K4C0OK7sO7HtP7bvQ7rxScDzTsT1Ucf2U8j2U8j1UMb0TMLySL3wRbnuQrXtQLLsPrHsPLHsOrHtOLDtNq7sNazrNKnpNKfnNabmNqbmNqXlNaPiNKDfM53aMpnVMZTQL5DKLovELYe+LYW7LIO5OrHtPbXvQbnwRr3yTML0Ucf2Vcr3Vsr3Vcn2Usf1TsPzS7/xSLzwRrnvRLfuQbbuP7XuPbXvO7TvObLuOK/sN6zqN6roN6jnOKjnOKfnNqbmNaTlNKLkM6DgMpvZMZXRMJHLL43HL4vDL4nBPbXvQLjwRLzySMDzTsT1U8j2Vsr3Vsr3Vcn2U8f1UMT0TsLzTMDySb3xR7zxRbvxQrrxQLnxPbjxPLXvO7PuOrDsOq3qOqzpOqvpOqrpOKjoN6bmNqXmNaXmNaTmNKHjM5zdM5jWM5TQMpHMP7jxQrvyRb7zScH0TsX2U8j3VMn3VMj3U8f2Usb1UcX1T8T0TsL0TMH0ScDzR7/0RL/0Qr7zQLzyP7rxPrfwPrTuPbLtPbDsPa/sPK7rOqvqOarpOKnoOKjoN6bnNaPmNKDkNZ/iOJ7fO5/dQbryQ73zRr/0ScL1TsX2Ucf2Ucb2UMb2UMX2T8T1T8T1TsP1TcL1S8H1ScH1R8H2RcL2Q8H1Qr/0Qb3zQbvyQbnxQbfwQbXvQLTuP7LuPbDtPK7sOqzrOqvqOKjpNqXnNaLlNqHjOaDgPKHdQ7zzRL70RsD1SML1TMX2TsX2TcT2TMP1TML1TML1S8H1S8H1SsD1SMD1R8D1RcH2Q8H2QsH2QsD1Qr70Qr3zQ7vyQ7ryQ7nyQ7jxQbbwQLTvPrLvPLDuO67tOarrN6fpNqTnN6PlOqPhPaTeQLPmQrjsRLzwRr7xSsL0S8P2SsL1ScH1ScD1ScD1SL/0R770Rr30Rb30RL31Qr32QL32QL31QLz1QLz0QbvzQrvzQ7vzQ7rzQ7rzQrjyQbfyP7XxPbPwPLDvOq3tOKrsN6jqOKbnO6bjP6ffOp/LO6DNPKPQPqfUQazaRbfoSL/0R8D1R7/0Rr70Rr30Rbz0Q7v0Qrr0Qbr0P7n0Pbj0PLj0PLfzPbfzPrfzP7fzQLjzQbjzQrnzQbjzQLfyP7XyPbPxO7HwOa7vOKzuN6rtN6rqO6nmP6riNpO8NpW+OJjCOpzHPKHNPqfUQa3cQ7XoRLrvRb3zRLz0Q7vzQbnzQLjzPrfzPLXzOrTzObLyObHyObHyOrLyO7PyPLTzPrXzPrXzPrXzPbXyPLPyOrLyObDxN6/xNq3wNqzvNqztOazqPKzlMoqwM4yyNY+2NpO8OZnDO5/LPaXTP6vbQbDiQbPoQrfuQbjyQLjzPrbzPLTyObLyN7DyNq7xNa3xNa3xNq7yN6/yOLDyObHyOrLzOrLyObHyOLHyN7DyNq/yNa7xNK3xNK3xNK3vNqztOKzpMYWqMYesM4qwNY+2N5W9OZvGPKLPPqjXP63fQLHlQLTqQLXuP7bwPLTyObLyN6/xNa3xNKzxM6vxM6vxNKzyNK3yNq7yNq/yN7DyN7DyNq/yNq/yNa7yNK3yM63yM63yM63xM6zwNKztNqvq';
    var RIVER_VS = 'attribute vec2 a;varying vec2 uv;void main(){uv=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}';
    var RIVER_FS = 'precision highp float;varying vec2 uv;uniform sampler2D water,flow,tint,strokes;uniform float t;' +
      'float size(float y){return .2+clamp((y-12.)/390.*.86,0.,1.);}' +
      // From the picture to the water itself, seen from above.
      'vec2 ground(vec2 p){float s=size(p.y);return vec2((p.x-470.)/s,453.5*log(s)/.34);}' +
      'void main(){vec4 w=texture2D(water,uv);if(w.r<.03){gl_FragColor=vec4(0.);return;}vec2 p=uv*vec2(1168.,400.);float s=size(p.y);' +
      'vec2 f=(texture2D(flow,uv).ra*255.-128.)/127.*1.4;float l=max(length(f),.05);vec2 v=f*s*mix(50.,30.,abs(f.y)/l)*.72;' +
      // Two copies of the strokes take turns: each runs along with the water for a while and fades out before the current has pulled it out of shape.
      'float c=t/5.,a=fract(c),b=fract(c+.5),k=abs(a*2.-1.);vec2 ga=ground(p-v*(a-.5)*5.),gb=ground(p-v*(b-.5)*5.);' +
      'vec4 q=mix(texture2D(strokes,ga/vec2(1900.,1150.)+vec2(.37,.61)*floor(c)),texture2D(strokes,gb/vec2(1900.,1150.)+vec2(.37,.61)*floor(c+.5)+.23),k);' +
      // Every stroke swells and thins out again in its own time. Only a few are there at once: where the clouds in alpha are thick.
      'float beat=.5+.5*sin(t*.55+p.x*.007/s-p.y*.012/s),some=smoothstep(.34,.62,q.a),far=smoothstep(.2,.55,s);' +
      'vec3 o=texture2D(tint,uv).rgb;o=mix(o,vec3(.16,.57,.92),smoothstep(.20,.34,q.g-.08*beat)*.38*mix(.5,1.,far)*(1.-some*.5));o=mix(o,vec3(.40,.80,.99),smoothstep(.18,.32,q.r-.10*(1.-beat))*.55*mix(.45,1.,far)*mix(.25,1.,some));' +
      // A thin light edge where the water meets the bank, as in the painting, breathing slowly.
      'float d=w.g*32./s;o=mix(o,vec3(.20,.58,.90),(1.-smoothstep(0.,20.,d))*.22);o=mix(o,vec3(.66,.90,1.),(1.-smoothstep(1.2+q.a*2.5+.6*beat,3.2+q.a*3.,d))*.50);' +
      'float m=smoothstep(.12,.88,w.r);gl_FragColor=vec4(o*m,m);}';
    // The strokes: red for the light ones, green for the dark ones (each fades from its spine to its edge), and alpha for soft clouds that say where there is more going on.
    function strokePicture() {
      var W = 512, H = 256, px = new Uint8Array(W * H * 4), r = E.rng32(4711), i, c, y, x;
      var lens = function (ch, cx, cy, L, T, bend, top) {
        for (var dx = -Math.ceil(L); dx <= L; dx++) { var u = dx / L, half = T * Math.pow(1 - u * u, 0.8), mid = cy + bend * u * u + bend * 0.6 * u; if (!(half > 0.05)) continue; for (var yy = Math.floor(mid - half); yy <= mid + half + 1; yy++) { var e = 1 - Math.abs(yy - mid) / half; if (e <= 0) continue; var n = (((yy % H) + H) % H * W + ((Math.round(cx + dx) % W) + W) % W) * 4 + ch, val = Math.min(255, 255 * top * Math.min(1, e * 1.25) * Math.min(1, (1 - u * u) * 2.2)); if (val > px[n]) px[n] = val; } }
      };
      // Spread out evenly, each a little off its place, so that there are no heaps and no holes.
      var spread = function (ch, cols, rows, L0, L1, T0, T1, top) { for (var g = 0; g < cols * rows; g++) { var gy = Math.floor(g / cols), gx = g % cols; lens(ch, (gx + (gy % 2) * 0.5 + 0.1 + r() * 0.8) * W / cols, (gy + 0.15 + r() * 0.7) * H / rows, L0 + (L1 - L0) * r() * r(), T0 + (T1 - T0) * r(), (r() - 0.5) * 7, top * (0.6 + 0.4 * r())); } };
      spread(0, 3, 6, 46, 128, 4, 10, 1); spread(1, 3, 5, 54, 132, 4.5, 11, 1);
      var grid = [[8, 5], [19, 11]].map(function (g) { var a = []; for (var n = 0; n < g[0] * g[1]; n++) a.push(r()); return { w: g[0], h: g[1], a: a }; }), ss = function (v) { return v * v * (3 - 2 * v); };
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { c = 0; for (i = 0; i < 2; i++) { var g = grid[i], fx = x / W * g.w, fy = y / H * g.h, x0 = Math.floor(fx), y0 = Math.floor(fy), ux = ss(fx - x0), uy = ss(fy - y0), A = function (m, n) { return g.a[(n % g.h) * g.w + m % g.w]; }; c += ((A(x0, y0) * (1 - ux) + A(x0 + 1, y0) * ux) * (1 - uy) + (A(x0, y0 + 1) * (1 - ux) + A(x0 + 1, y0 + 1) * ux) * uy) * (i ? 0.35 : 0.65); } px[(y * W + x) * 4 + 3] = c * 255; }
      return px;
    }
    var strokes = null;
    function texture(gl, unit, wrap, put, mips) {
      var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); put(); if (mips) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    }
    function river(canvas, opt) {
      var gl = context(canvas, opt), p = gl && program(gl, RIVER_VS, RIVER_FS); if (!p) return null;
      var img = new Image(), T2 = gl.TEXTURE_2D, U8 = gl.UNSIGNED_BYTE, bytes = function (b64) { var s = atob(b64), by = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) by[i] = s.charCodeAt(i); return by; };
      img.onload = function () {
        gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        var l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        texture(gl, 0, gl.CLAMP_TO_EDGE, function () { gl.texImage2D(T2, 0, gl.RGBA, gl.RGBA, U8, img); });
        texture(gl, 1, gl.CLAMP_TO_EDGE, function () { gl.texImage2D(T2, 0, gl.LUMINANCE_ALPHA, 73, 25, 0, gl.LUMINANCE_ALPHA, U8, bytes(FLOW)); });
        texture(gl, 2, gl.CLAMP_TO_EDGE, function () { gl.texImage2D(T2, 0, gl.RGB, 36, 12, 0, gl.RGB, U8, bytes(TINT)); });
        strokes = strokes || strokePicture(); texture(gl, 3, gl.REPEAT, function () { gl.texImage2D(T2, 0, gl.RGBA, 512, 256, 0, gl.RGBA, U8, strokes); }, true);
        ['water', 'flow', 'tint', 'strokes'].forEach(function (k, n) { gl.uniform1i(gl.getUniformLocation(p, k), n); });
        var uT = gl.getUniformLocation(p, 't'); gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND);
        var paint = run(canvas, gl, opt, opt.t0 || 20, function (t) { gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); if (opt.ready) opt.ready(paint);
      };
      img.src = 'data:image/webp;base64,' + WATER; return true;
    }
    return { snow: snow, leaves: leaves, river: river, box: BOX };
  })();
