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
    var BOX = [1024, 1040, 1168, 400], WATER = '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', FLOW = 'gICAgICAgICAgICAgICAgYCJgIl/iH2Je5GDrZvJl9l02lzFSaM4iSd0LWVTbHyDgYWAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAAAAAAAAAAAAAAAAAAACAgICAgICAgH+AfYF5gnaEeol/iX+Jf4h+jHyrjdaN44Dkfd5wtmiWY4NwgH+GgYeBh4CEgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAH6BfIJ3hXKHb4dth2yIaolpiW2KdIp6i3+VjrSZ4Yjvh+mR35i3ipKDiYKHgYiAiICHgIaAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAAAAAAAAAAAAAAAAAAAeod2h3KIcIlviG6IbIprimmLZIxgj1yTV6BWvGLjd/OA64Dce7l7lX6Jf4h/iICIgIeCh4KBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAAAAAAAAAAAAAAAAAAAB7h3iHc4lxinCKbopti2yMaoxljmCSWZVNokW6U91x7X/wdetrzXylhpCKio6JlImnicWL0ozMh8WJvYqzhqyIoIiPhYKBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAAAAAAAAAAAAAAAAH2IeYh0inGLcYxxjXGPcZJwlW2Zap9mp2KzY8Ru14Hkke6d7bPQx7DTnNaU15DZjtqK14zZjNiI1IvVjNSJz47Ok9GX0pDIi8GKuIS0g6+GqIafhJmEjoOEgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAAAAAAAAAAAAAAAAAf4l+i3qPeJB5knqTfJR+l3+bf6F9qHuxerx9x4bRlNqn4cHc3sLop+Oc4ZXdkN2P24rYjNqL2InWi9eL1YrRjtGU1Zbbj9iN2ozahtaG0ovUjNSK0I3Qkc6Tw5C2iKyHoYiShoWCgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICCjYORgpOCk4OShZGIkYyTkJaUnZWolLSSvpPGmMujz7PRxszYvd+s4J/fl92S3pDbi9mN3IvZiNaN2YvVitGP05TZldyO2o3bjNqH1ofUi9aM1IrRjtKR05TWktWMzY3FkbmVrpigj5OEioGHgYWAgoCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIWPh5GKkoqRio6Mi46Hk4aaiqKTq6Gusai+pMOmxa7GucTGv9C216vaotub25fbk9qR2pDaj9mO2I7YjtaO1ZHWld2U3YzZjt2M24fWh9SM2IzVitKP05HVlNiR1Y3OjseTvZm+ndGa25DWicyIw4e8i66MnIuMh4GBgICAgICAgICAgICAgICAgICAgICAgICAh46KkI2QjY2MiIyDjH+RgJmGpZKwpLe2t8Gwwq/Atb29usa2za/Tqdai2J3ZmdmX2ZXZk9mS2JLYktiS15PXlNiV2pTbktqR24/ajdeN14/YjtaO1ZHVkteV2pHVjM6QyZXBnc+f25jdj9aKzonGib+NtZClkpaRjI6BgoCAgICAgICAgICAgICAgICAgICAgICKjo2PjY2MiYyEioCKfo19loGnkLaqur23wrPDsru4tcCxx67NqtGm1KLWnteb2JnYmNiW2JbYldeV15bXlteX15fYl9mW2ZXZlNiT15PXk9eT1pTVldaW15bYldWT0ZXOms+l3Z7elt2P14vQjMeKwI+0lKOWlZaOlJOPjoOFgYGAgICAgICAgICAgICAgICAgIaGjIyMiYuHi4OKgIl+inyOfaCOuba3wbC+qrmusLmqw6jJps6l0aPUodWe1pzXm9ea15nXmdeZ15nXmdaZ1prXmtea15nXmdeY15jWmNaY1pnVmdWa1ZrVmtWa1JrSnNKf1qHdnd2Y3JHWj9KPyo7Dk7SXnZycoamfzprWk9CRxYy6irCNoYyRh4SCgICAgICAgICEg4qHi4WLg4mAiX6IfYN/gYCUmai2o66jp6ufvJzGns2f0aDToNSf1Z7Wnded15zXnNec15zWnNac1p3Wndad1Z3VndWd1Z3VndWd1J3UndSe1J7Un9Sf05/ToNKh06LVoteg2J3XmtSY0ZjMmsaevKmyt8Gw1qXbmtaT0ZLNjsSNvZK5lrOUp5CYi4qGg4OAgICAgYCDgYWBhYCEf4GAgICAgIGBlpycnqOcr5u9msiaz5zSntSe1Z7Wntee157Xntee1p7Wn9af1Z/VoNWg1KHUodSh1KHUodOh06LTotOi0qPSo9Kk0qTSpNGl0aXRptKm06XUo9Oi0qHQoc2jyqjIsNG74LDgodya1pTRk8yQxJC9lLmXsZWkkZiNjYqHiICAgICAgICAgICAgICAgICAgICAgICGhpmVo5exl7+YyZrPnNKe057Untae15/XoNeg16HWodai1aLVo9Sj1KTTpNOk0qXSpdKl0abRptGn0afQp9Co0KjQqc+pz6nPqs+q0KrQqdCp0KjPqM6pzKrLrc2x07Partuk2Z3Ul9GXzZHDkr2XuJmulqGTlI+Ki4WJgICAgICAgICAgICAgICAgICAgICAgICAhIOUi6qSwJfKms+d0Z/Sn9Of1Z/WoNWi1qLXo9ak1aXVpdSm1KfTp9Ko0qjRqdCp0KrPqs+rz6vOq86szqzNrc2tza7Nrs2uza7Nrs2uza7Nrsyuy6/LsMqxy7POs9Gw0qzRp8+kzKLIoMGguqKzoamcnJaQj4aKg4mAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICFgpiJsJPIndGf0p/UoNSi1KPVpNam1ajUqNWo1KnTqtKr0azQrM+tz63Ors2uza/Mr8ywy7DLscuxyrLKssqyyrPKs8qzyrPJs8mzybPItMi1yLXItsq2y7TLssqwya7GrcGtu66zr6mvnKuOoYWXgI+AjICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIOBlomxlMuf0qPSpNSl1KjTqdOq1KvUrdOu0q/QsM+wzrHNssyyy7PKs8m0ybTItci1yLbHtse2x7fGt8a3xrfGuMa4xrjFuMW5xbnFusW6xbrFucW4xLjCt7+4u7m0uqu8nr2Munqqd5p6lHyQAAAAAAAAAAAAAAAAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAhIKcjbub0afSqtGq0qvTrdKw0rLQtM+0zrXMtcu2ybfIt8e4xrjGuMW5xbnEusS6w7vDu8O7w7zCvMK8wrzCvMG9wb3BvsG+wL7AvsC+v76+vry/ucC0wq3Eo8eWy4DObrdynHaVeZEAAAAAAAAAAAAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCPiLOczqrRrdGv0bLQtc62z7jNucu6ybvHu8a8xLzDvMK9wr3BvsC+wL6/v7+/v8C+wL7AvsC+wb3BvcG9wbzCvMK8wrvDu8O6w7jEtsWzx67Jp8yd0JHUidWHt4CZf41/iQAAAAAAAAAAAAAAAAAAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYCOiLSfzrHOtM22zbjNvMu+yr/HwMXAw8DBwMDAv8G+wb3BvMK8wrvDu8O6w7rEusS5xLnFucW4xbjFuMa3xrfGtse1x7TIs8mwyq3Mqc6j0prXi9x3z3imf4t/iH+HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYGVjsCuy7jMu8u+ysDJx8THwsa/xb3FvMS7xbrFucW4xrfGtsa2x7XHtce1yLTItMi0ybPJs8mzybLKssqxy7DLr8ytzavOqNCl0qDWmt2O6Hvgebl7lX2IfYYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAhYSvpcq+ycDHxcPJwcq/y7vKucm4yLfItci0ybPJssqxyrHKsMuwy7DLr8uvzK/MrsyuzK3Nrc2szazOq86qz6jQptGk0qLVn9ic3p3opuee0ZCvgpF9hgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgIGBop7Ew8LJwMy+0LrSts+1zbTMssyxzK/MrsytzazNq82rzqrOqs6qz6nPqc+pz6jPqNCn0KfQptGl0aTSo9Ki06DUn9ad2Z3cn+Ck3J3Hj7OGnYKPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgICAgICAgICAgICAgICAgICAgICAgICBgZ+iv8y70LbSsNOw0bHPsM+uz6zPqs+p0KfQptCm0KXRpdGk0aTRo9Gj0qPSotKi0qLTodOh06DUn9Se1Z3VnNab15vZnNud3prijNKMr5Kkm58=', TINT = 'OK7sO7HtPbTuQLnwQ73zRsH0ScP1S8X2S8X2SsX2R8P1QsDzPbvxO7XuOrHrOq7pOq/qObDrOLDsN6/sN67qNqzpN6rnNqjmNqXjNaLhNJ/dM5zZMpjUMJPOLo7HLYnALIS6KoC0Kn2wKXyuOrDtPbPuQLfwRLzyR8DzS8T1Tcb2T8f2Tsf2TMb1SMP0Q77yQLrwP7buPbPsPLHrO7HrOrHsOLHtN7DtNa7rNKvpNajnNqbmN6blNqTjNaHgNJ3cMprXMZXRL5HLLozFLYe+LIO5K4G1K3+zPbPuQLbwQ7rxR7/zS8P0T8f2Ucn3Usn3UMj2Tcb1SsLzRr7yRLvwQrnvQLfuP7XtPbTtO7TtObPuOLLtNrDsNq3qN6roOKjmOKfmOKbmNqTlNKLkM6DhM53cMZfUL5HMLo3GLonBLYe9LYa7P7bwQrnxRr3zScH0TcX1Ucj2U8n3U8n3Ucj2TsX1TMP0ScDzR77yRbzxQ7rwQbnvPrjvPLfvOrbvObTvOLLtOK/rOazpOaroOanoOajnN6bmNaTlNaPkNKLkNKLkM57gMpnYMZTRMZDKMY3GQrjxRLvzR770S8L1Tsb2Ucj3Usj3Ucf2UMb2TsT1TcP0S8L0SsHzSL/zRb3yQrzyP7vxPLrxOrjxOrfwOrXuOrLtO7DrO67qO6zqOqrpOKjoN6bnNqXmNqXmNaTmM6HkM5/iNJ3gN53cOp3YRLrzRr30SL/0S8L1TsX2UMf2T8b2TsT2TcP1TMP1TML1S8H0ScD0SMD0Rb/0Qr7zPr3zO7zzOrryOrnxO7fwPLXvPbPuPrLtPbDsPK7sOqzqOarpOKnoN6foNaXnNKLlM5/jNZ7gOJ7dO5/ZRbzzR770SMD1SsL1TcT2TsX2TMP2S8L1SsH1SsD0ScD0SL/0R770Rb70Q730QL30Pbz0Orz0OrvzO7ryPLnxPrjxP7bwP7XwP7TvPrLuPLDtO67sOazrOKrqNqboNKPmNKHkNaDhOKDdPKDaRLnuR73zSL/1SsH1S8P2S8L1SsH1SMD1R7/0R770Rr30RbzzRLvzQrvzQLrzPrrzO7nzObnzObjyOrjyPLfyPrfxP7fxQLbxQLXxP7TwPbLvPLDuOq7tOKvsNqjqNKXoNKPmNaLjOKLfO6LbPaTSPqbUQKnYQazbQ7LiR7zvR8D1Rr/0Rr70Rb3zRLvzQ7rzQbnzP7jyPrbyPLXyOrTyObTxOLPxObPxOrPxPLTxPbTxPrTxPrTxPrPxPbLwPLHwOq/vOKztNqnsNKbqM6ToM6TlNqTiOaTeOZnEOpvGO57KPaLOPqbUQKvaQrLkRLjtRLzyQ7vzQrrzQbjyP7fyPrXxPLPxOrHwOa/wN67wN67vN67wOK7wOK7wOa/wOrDwO7DwO7DwO7DwOq/wOK3vNqvuNKntMqfsMaXqMaXoM6XlNaXiNpG5N5K7OJW/OZrEO5/LPaTSP6nZQK7gQLLmQbXsQLfwP7fyPrXxPLLxOrDwOK3vN6vuNanuNanuNKnuNKnvNarvNarvNqvvN6zvN63vN63vNqzvNKvvM6nuMajuMKftL6bsL6bqMKboMabmNIyzNY61NpG5OJW/OprGO6DNPabVPqvdP6/jQLLoP7TsP7TuPbPwOq/vOKzuNqnuNajtM6ftM6buMqbuMqbuMqfvMqjvM6nvNKnvNKrvNKrvM6rvMqnvMKjuL6fuL6buLqbtLqbsLqbrL6bp';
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
