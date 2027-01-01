  /* ---------- Small figures in 3D ----------
     What the ducks of the alternative Spring (ducks.js) and the ponies of the fair (carousel.js) are made with: round shapes put together from soft blobs, bent by a few
     bones, and drawn by the graphics card with the same soft light and thin outline as the hens of the farm (farm-yard.js). x is ahead, y up, z to the left of the figure. */
  var Toon = (function () {
    var SIN = Math.sin, COS = Math.cos, PI = Math.PI, D = PI / 180, BONES = 11;
    var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, t) { return a + (b - a) * t; }, soft = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };
    // Column by column, as the card wants it.
    var mul = function (a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
    var move = function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }, size = function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; };
    var rx = function (a) { var s = SIN(a), c = COS(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, ry = function (a) { var s = SIN(a), c = COS(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, rz = function (a) { var s = SIN(a), c = COS(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
    var chain = function () { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = mul(m, arguments[i]); return m; }, about = function (p, m) { return chain(move(p[0], p[1], p[2]), m, move(-p[0], -p[1], -p[2])); };
    var norm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    // A figure is a list of points: place 3, normal 3, colour 3, bone, second bone, how much of the second, how thick its outline is.
    // detail: how many of the asked rings are really made (small figures need fewer).
    function Shape(detail) { this.v = []; this.i = []; this.detail = detail || 1; }
    // A ball of so many rings, pushed into any shape: f(direction) gives [place, normal], paint(place, normal) the colour, bone: a number, or bone(place) -> [one, other, how much of the other].
    Shape.prototype.ball = function (rings, sides, f, paint, bone, line) {
      var base = this.v.length / 13, r, s; rings = Math.max(4, Math.round(rings * this.detail)); sides = Math.max(6, Math.round(sides * this.detail));
      for (r = 0; r <= rings; r++) for (s = 0; s <= sides; s++) {
        var a = PI * r / rings, b = 2 * PI * s / sides, q = f([SIN(a) * COS(b), COS(a), SIN(a) * SIN(b)]), c = typeof paint === 'function' ? paint(q[0], q[1]) : paint, w = typeof bone === 'number' ? [bone, bone, 0] : bone(q[0]);
        this.v.push(q[0][0], q[0][1], q[0][2], q[1][0], q[1][1], q[1][2], c[0], c[1], c[2], w[0], w[1], w[2], line === undefined ? 1 : line);
      }
      for (r = 0; r < rings; r++) for (s = 0; s < sides; s++) { var p = base + r * (sides + 1) + s, n = p + sides + 1; this.i.push(p, p + 1, n, p + 1, n + 1, n); }
      return this;
    };
    // An egg: middle, half sizes, turned by a matrix, thinner towards its near end (taper).
    var egg = function (c, r, m, taper) {
      var put = function (d) { var t = taper ? 1 - taper * (1 - d[0]) * 0.5 : 1, x = d[0] * r[0], y = d[1] * r[1] * t, z = d[2] * r[2] * t; return m ? [c[0] + m[0] * x + m[4] * y + m[8] * z, c[1] + m[1] * x + m[5] * y + m[9] * z, c[2] + m[2] * x + m[6] * y + m[10] * z] : [c[0] + x, c[1] + y, c[2] + z]; };
      return function (d) { var x = d[0] / r[0], y = d[1] / r[1], z = d[2] / r[2]; return [put(d), norm(m ? [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z] : [x, y, z])]; };
    };
    // A rounded stick from a to b, r0 thick there and r1 here.
    var stick = function (a, b, r0, r1) {
      var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), y = [d[0] / l, d[1] / l, d[2] / l], k = Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      var x = norm([y[1] * k[2] - y[2] * k[1], y[2] * k[0] - y[0] * k[2], y[0] * k[1] - y[1] * k[0]]), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      return function (e) { var up = e[1] > 0, r = up ? r1 : r0, h = up ? l : 0, q = [e[0] * r, h + e[1] * r, e[2] * r]; return [[0, 1, 2].map(function (i) { return a[i] + x[i] * q[0] + y[i] * q[1] + z[i] * q[2]; }), [0, 1, 2].map(function (i) { return x[i] * e[0] + y[i] * e[1] + z[i] * e[2]; })]; };
    };
    // Several eggs [x, y, z, half sizes] melted into one skin, seen from a point inside it. k: how softly they run together. unit: about a tenth of how long the whole thing is.
    var melt = function (eye, blobs, k, unit) {
      unit = unit || 1; k *= unit;
      var field = function (p) { var s = 0; blobs.forEach(function (b) { var x = (p[0] - b[0]) / b[3], y = (p[1] - b[1]) / b[4], z = (p[2] - b[2]) / b[5], l = Math.hypot(x, y, z), g = Math.hypot(x / b[3], y / b[4], z / b[5]), d = l * (l - 1) / (g || 1); s += Math.exp(-d / k); }); return -k * Math.log(s + 1e-30); };
      return function (d) {
        var lo = 0, hi = 0.05 * unit; while (hi < 4 * unit && field([eye[0] + d[0] * hi, eye[1] + d[1] * hi, eye[2] + d[2] * hi]) < 0) { lo = hi; hi += 0.09 * unit; }
        for (var n = 0; n < 12; n++) { var t = (lo + hi) / 2; if (field([eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t]) < 0) lo = t; else hi = t; }
        var p = [eye[0] + d[0] * lo, eye[1] + d[1] * lo, eye[2] + d[2] * lo], e = 0.01 * unit, f0 = field(p);
        return [p, norm([field([p[0] + e, p[1], p[2]]) - f0, field([p[0], p[1] + e, p[2]]) - f0, field([p[0], p[1], p[2] + e]) - f0])];
      };
    };
    // From one colour at height a to another at height b.
    var fade = function (lowC, highC, a, b) { lowC = hex(lowC); highC = hex(highC); return function (p) { var t = soft((p[1] - a) / (b - a)); return [0, 1, 2].map(function (i) { return mix(lowC[i], highC[i], t); }); }; };

    var VS = 'attribute vec3 p,n,c;attribute vec4 b;uniform mat4 B[11];uniform vec4 view;uniform vec4 at;uniform mediump vec3 look;uniform float line;varying vec3 vn,vc;varying float h;void main(){mat4 M=B[int(b.x+.5)]*(1.-b.z)+B[int(b.y+.5)]*b.z;vec4 q=M*vec4(p,1.);vec3 m=normalize((M*vec4(n,0.)).xyz);float s=view.z,k=view.w;h=q.y;vec3 e=vec3(q.x,q.y*s-q.z*k,q.z*s+q.y*k);vec3 f=vec3(m.x,m.y*s-m.z*k,m.z*s+m.y*k);vn=f;vc=c;vec2 o=e.xy*at.z;if(line>0.){o+=normalize(f.xy+1e-5)*line*b.w;}o.y*=look.x;gl_Position=vec4((at.x+o.x)*view.x-1.,(at.y+o.y)*view.y-1.,at.w-e.z*.018+(line>0.?.0035:0.),1.);}';
    // look: [1, or less than 0 for a picture in the water, how solid, above which height it is drawn]. dim: a colour it sinks into, and how far.
    var FS = 'precision mediump float;varying vec3 vn,vc;varying float h;uniform vec4 ink,dim;uniform vec3 look;void main(){if(h<look.z)discard;vec3 c;if(ink.a>0.)c=ink.rgb;else{vec3 n=normalize(vn);float l=dot(n,normalize(vec3(-.38,.72,.58)));c=vc*(.80+.24*smoothstep(-.45,.75,l));c+=(1.-c)*.10*smoothstep(.62,1.,l);c*=1.-.12*pow(1.-clamp(n.z,0.,1.),2.);}c=mix(c,dim.rgb,dim.a);gl_FragColor=vec4(c,1.)*look.y;}';
    // A soft spot on the ground (ring 0) or a ring on the water.
    var SVS = 'attribute vec2 p;uniform vec4 view;uniform vec4 at;varying vec2 u;void main(){u=p;gl_Position=vec4((at.x+p.x*at.z)*view.x-1.,(at.y+p.y*at.w)*view.y-1.,.98,1.);}', SFS = 'precision mediump float;varying vec2 u;uniform vec4 ink;uniform float ring;void main(){float d=length(u);float a=ring>0.?smoothstep(1.,1.-ring,d)*smoothstep(1.-3.*ring,1.-2.*ring,d)*(.55+.45*u.y*-1.):smoothstep(1.,.55,d);gl_FragColor=ink*a;}';
    // Flat things beside the figures: coloured triangles, and pictures.
    var PVS = 'attribute vec2 p;attribute vec4 c;uniform vec4 view;varying vec4 q;void main(){q=c;gl_Position=vec4(p.x*view.x-1.,1.-p.y*view.y,0.,1.);}', PFS = 'precision mediump float;varying vec4 q;void main(){gl_FragColor=vec4(q.rgb*q.a,q.a);}';
    var IVS = 'attribute vec2 p;uniform vec4 view;uniform vec4 at;uniform vec4 cut;varying vec2 u;void main(){u=cut.xy+p*cut.zw;vec2 q=at.xy+p*at.zw;gl_Position=vec4(q.x*view.x-1.,1.-q.y*view.y,0.,1.);}', IFS = 'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}';
    // A stage on one canvas. shapes: { name: a Shape }.
    function stage(canvas, shapes, keep) {
      var gl = null; try { gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!keep }); } catch (e) {} if (!gl) return null;
      var prog = function (v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
      var P = prog(VS, FS), Q = prog(SVS, SFS); if (!P || !Q) return null;
      var U = {}, R = {}; ['B', 'view', 'at', 'line', 'ink', 'dim', 'look'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n) || gl.getUniformLocation(P, n + '[0]'); }); ['view', 'at', 'ink', 'ring'].forEach(function (n) { R[n] = gl.getUniformLocation(Q, n); });
      var A = ['p', 'n', 'c', 'b'].map(function (n) { return gl.getAttribLocation(P, n); }), AP = gl.getAttribLocation(Q, 'p'), mesh = {};
      Object.keys(shapes).forEach(function (k) { var v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shapes[k].v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(shapes[k].i), gl.STATIC_DRAW); mesh[k] = { v: v, i: i, n: shapes[k].i.length }; });
      var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var buf = new Float32Array(BONES * 16), still = move(0, 0, 0), W, H, me = { gl: gl, lost: false };
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); me.lost = true; if (me.onlost) me.onlost(); });
      me.end = function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
      // Pictures: make one of a loaded image, then put a part of it (cut: x, y, wide, tall, each 0 to 1) somewhere (canvas pixels, y downwards).
      var F = null, I = null, unitQ, heap;
      me.image = function (img) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return t; };
      me.picture = function (t, x, y, w, h, cut) {
        if (!I) { var p = prog(IVS, IFS); I = { p: p, a: gl.getAttribLocation(p, 'p'), view: gl.getUniformLocation(p, 'view'), at: gl.getUniformLocation(p, 'at'), cut: gl.getUniformLocation(p, 'cut') }; unitQ = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, unitQ); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); }
        cut = cut || [0, 0, 1, 1]; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(I.p); gl.bindTexture(gl.TEXTURE_2D, t); gl.bindBuffer(gl.ARRAY_BUFFER, unitQ); gl.enableVertexAttribArray(I.a); gl.vertexAttribPointer(I.a, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4f(I.view, 2 / W, 2 / H, 0, 0); gl.uniform4f(I.at, x, y, w, h); gl.uniform4f(I.cut, cut[0], cut[1], cut[2], cut[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(I.a);
      };
      // Triangles: [x, y, r, g, b, a, ...], three points each.
      me.paper = function (list) {
        if (!F) { var p = prog(PVS, PFS); F = { p: p, a: gl.getAttribLocation(p, 'p'), c: gl.getAttribLocation(p, 'c'), view: gl.getUniformLocation(p, 'view') }; heap = gl.createBuffer(); }
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(F.p); gl.bindBuffer(gl.ARRAY_BUFFER, heap); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STREAM_DRAW); gl.enableVertexAttribArray(F.a); gl.enableVertexAttribArray(F.c); gl.vertexAttribPointer(F.a, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(F.c, 4, gl.FLOAT, false, 24, 8);
        gl.uniform4f(F.view, 2 / W, 2 / H, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, list.length / 6); gl.disableVertexAttribArray(F.a); gl.disableVertexAttribArray(F.c);
      };
      // The next figure stands in front of all that is there.
      me.over = function () { gl.clear(gl.DEPTH_BUFFER_BIT); };
      me.clear = function () { W = canvas.width; H = canvas.height; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.frontFace(gl.CCW); };
      // Spots and rings: [[x, y, half wide, half tall, [r, g, b, a], ring], ...], in the canvas's own pixels, y downwards.
      me.spots = function (list) { gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(Q); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(AP); gl.vertexAttribPointer(AP, 2, gl.FLOAT, false, 0, 0); gl.uniform4f(R.view, 2 / W, 2 / H, 0, 0); list.forEach(function (q) { var c = q[4]; gl.uniform4f(R.ink, c[0] * c[3], c[1] * c[3], c[2] * c[3], c[3]); gl.uniform1f(R.ring, q[5] || 0); gl.uniform4f(R.at, q[0], H - q[1], q[2], q[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); gl.disableVertexAttribArray(AP); };
      /* One figure. o: { shape, bones: [matrix, ...], x, y (where its [0, 0, 0] is, canvas pixels, y downwards), k (pixels for one unit), near (0.6 the furthest, less is nearer), tilt (how far we
         look down on it), ink (outline), wide (its width in pixels), dim: [r, g, b, how far], flip, solid, from (the height below which nothing is drawn) }. */
      me.figure = function (o) {
        var m = mesh[o.shape], i, j, q, inked = o.ink, d = o.dim || [0, 0, 0, 0], flip = o.flip || 1; for (i = 0; i < BONES; i++) { q = o.bones[i] || o.bones[0] || still; for (j = 0; j < 16; j++) buf[i * 16 + j] = q[j]; }
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.useProgram(P); A.forEach(function (a) { gl.enableVertexAttribArray(a); }); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); A.forEach(function (a, n) { gl.vertexAttribPointer(a, n === 3 ? 4 : 3, gl.FLOAT, false, 52, n * 12); });
        gl.uniform4f(U.view, 2 / W, 2 / H, COS(o.tilt), SIN(o.tilt)); gl.uniformMatrix4fv(U.B, false, buf); gl.uniform4f(U.at, o.x, H - o.y, o.k, o.near); gl.uniform4f(U.dim, d[0], d[1], d[2], d[3]); gl.uniform3f(U.look, flip, o.solid === undefined ? 1 : o.solid, o.from === undefined ? -99 : o.from);
        gl.cullFace(flip > 0 ? gl.BACK : gl.FRONT); gl.uniform1f(U.line, 0); gl.uniform4f(U.ink, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
        if (o.wide) { gl.cullFace(flip > 0 ? gl.FRONT : gl.BACK); gl.uniform1f(U.line, o.wide); gl.uniform4f(U.ink, inked[0], inked[1], inked[2], 1); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
        A.forEach(function (a) { gl.disableVertexAttribArray(a); });
      };
      return me;
    }
    return { Shape: Shape, egg: egg, stick: stick, melt: melt, fade: fade, hex: hex, mul: mul, move: move, size: size, rx: rx, ry: ry, rz: rz, chain: chain, about: about, clamp: clamp, mix: mix, soft: soft, stage: stage, D: D };
  })();
