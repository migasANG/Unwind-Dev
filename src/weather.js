  // ---- Falling snow and running water ----
  /* Two small moving pictures, each on a canvas of its own and drawn by the graphics card: the snow of the winter scenes, and the river of the alternative
     Spring. Both only ever depend on the time, so they look the same at 30 or 144 frames a second. Without 3D support, or when nothing should move, the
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
    // Calls paint(seconds) for as long as the canvas is wanted. Time stands still while the picture does.
    function run(canvas, gl, opt, t0, paint) {
      var t = t0, last = 0, lost = false;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; canvas.remove(); });
      var tick = function (now) {
        if (lost) return; if (!opt.alive()) { var x = gl.getExtension('WEBGL_lose_context'); lost = true; if (x) x.loseContext(); return; }
        requestAnimationFrame(tick); if (last && opt.still()) { last = now; return; }
        if (last) t += Math.min(0.1, (now - last) / 1000); last = now; paint(t);
      };
      if (opt.hand) return paint;
      requestAnimationFrame(tick); return paint;
    }
    /* Snow. Every flake has a depth: far ones are small, slow and pale and settle on the hills, near ones are big, quick and a little out of focus. One slow wind
       carries them all, near ones further, and the air is not the same everywhere, so neighbours drift together and the curtain opens and closes. A few of the near
       ones are real six-armed flakes, turning as they fall. */
    var SNOW_VS = 'precision highp float;attribute vec4 a;attribute vec2 b;uniform vec2 size;uniform float t,wind,k,ground;varying vec4 v;varying float spin;' +
      'void main(){float d=a.z,near=d*d,px=mix(1.5,7.4,near)*(.8+.45*b.x),fall=mix(17.,74.,d)*(.82+.36*b.x);' +
      'float floorY=mix(ground,1.,smoothstep(.05,.55,d))*size.y+(b.y-.5)*size.y*.09*(1.-d)+px*2.;float way=floorY+px*2.,run=a.y*way+fall*t,turn=floor(run/way);float y=run-turn*way-px*2.;' +
      'float wide=size.x+90.,h=fract(sin(turn*12.9898+a.x*78.233+a.w*37.7)*43758.5453);float x=h*wide+wind*mix(.35,1.35,d);' +
      // The air itself: wide slow swirls, the same for everything that is close together.
      'x+=(sin(y*.0061+t*.31+d*1.7)*26.+sin(y*.0137-t*.47+a.w*.9)*9.)*mix(.45,1.15,d);x+=sin(t*(.8+.9*b.y)+a.w*6.28)*mix(2.,9.,d);' +
      'x=mod(x,wide)-45.;' +
      'float up=smoothstep(-px*2.,size.y*.05,y),down=1.-smoothstep(floorY-size.y*mix(.05,.012,d),floorY,y);' +
      'gl_Position=vec4(x/size.x*2.-1.,1.-y/size.y*2.,0.,1.);float star=step(.72,d)*step(.5,b.x);px*=1.+.55*star;gl_PointSize=(px*2.+1.5)*k;' +
      'v=vec4(mix(.62,.95,smoothstep(.0,.45,d))*mix(1.,.8,smoothstep(.8,1.,d))*mix(.55+.45*up,1.,d)*down,mix(.42,.6,d)*(1.-star),star,px*k);spin=a.w*6.28+t*(b.y-.5)*1.5;}';
    var SNOW_FS = 'precision mediump float;varying vec4 v;varying float spin;' +
      'void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),c;' +
      'if(v.z>.5){float an=atan(p.y,p.x)+spin,s=1.0471976;an=abs(mod(an,s)-s*.5);vec2 q=vec2(cos(an),sin(an))*r;float e=1.6/max(v.w,1.);' +
      // One arm, folded six times: the stem, two pairs of twigs and a soft heart.
      'float w=.062;float arm=(1.-smoothstep(w,w+e,q.y))*(1.-smoothstep(.84,.84+e,q.x));vec2 o=q-vec2(.44,0.);float tw=abs(o.x*.866-o.y*.5)*1.;float along=o.x*.5+o.y*.866;arm=max(arm,(1.-smoothstep(w*.9,w*.9+e,tw))*step(0.,along)*(1.-smoothstep(.27,.27+e,along)));' +
      'o=q-vec2(.2,0.);tw=abs(o.x*.866-o.y*.5);along=o.x*.5+o.y*.866;arm=max(arm,(1.-smoothstep(w*.9,w*.9+e,tw))*step(0.,along)*(1.-smoothstep(.2,.2+e,along)));' +
      'c=max(arm*.95,(1.-smoothstep(.0,1.,r))*.3);}' +
      'else c=1.-smoothstep(v.y,1.,r);' +
      'c*=v.x;gl_FragColor=vec4(c);}';
    function windAtTime(t) { return 15 * t + 58 * Math.sin(t * 0.29) + 31 * Math.sin(t * 0.67 + 1.3) + 11 * Math.sin(t * 1.53 + 0.4); }
    function snow(canvas, opt) {
      var gl = context(canvas, opt), p = gl && program(gl, SNOW_VS, SNOW_FS); if (!p) return null;
      var w = opt.w, h = opt.h, n = Math.round(Math.max(100, Math.min(380, w * h / 4600))), r = E.rng32(20261224), data = new Float32Array(n * 6);
      // Most of the flakes are far away. Drawn from far to near.
      for (var i = 0; i < n; i++) data.set([r(), r(), Math.pow((i + 0.5) / n, 1.55), r(), r(), r()], i * 6);
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      [['a', 4, 0], ['b', 2, 16]].forEach(function (q) { var l = gl.getAttribLocation(p, q[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, 24, q[2]); });
      var u = function (k) { return gl.getUniformLocation(p, k); }, uT = u('t'), uW = u('wind');
      gl.uniform2f(u('size'), w, h); gl.uniform1f(u('k'), canvas.width / w); gl.uniform1f(u('ground'), opt.ground || 0.62);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0);
      var pushed = 0, was = opt.t0 || 40;
      return run(canvas, gl, opt, was, function (t) { if (opt.gust) pushed += opt.gust() * (t - was); was = t; gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uT, t); gl.uniform1f(uW, windAtTime(t) + pushed); gl.drawArrays(gl.POINTS, 0, n); });
    }
    /* The river. Its box in the landscape picture is BOX. WATER says for every spot whether it is water and how far the bank or the nearest rock is, and FLOW which way
       the water runs there and how fast (both worked out from the painting, tools/skins/river.txt), so nothing can leave the river. What moves on it is painted
       flat on the water and seen at a slant, and runs along with the flow: soft lighter and darker patches, thin ripples, and a little foam along the banks. */
    var BOX = [980, 1160, 1112, 280], WATER = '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', FLOW = 'gICAgICAgICAgICAgIN/in+Kfol9iXqJc4tilEakPcJT20PBMZczh1OFeoiDiYKGgIOAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgICAgICAgICAgICAg4CKgImAiYCJfol6jmudTLA9zGLmecx3n3eLf4iCiYKIgYaAg4CBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAf4B9gXuCd4RzhW6JcYx7in+JgImBjIaWg7hm01jhbuaOxo2ahYuCiYCJgIiAhYCCgIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfIV5hneGdYZzh3CIa4pmjmSPY49ikWGYYa5k0WXpYuph4We/dJx7jH2JfYh+h4CEgIKAgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB7iXmIeId2h3SHcYltjGiQY5Fdk1aWTJ9AskXTYOlt72XmYcN0o4CRhYuFiYWHiYWShKuGuImuiKOGl4aIg4GAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHyJe4l5iHeHdYhyim+NapNolmOaXqFZq1i9YdJ15Intn+azyMCsyJ/PmdGT0I/QjdSN14vTjdKNzI7ElLuYrZSchpOBkIGLgoSBgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAfop9inuJe4l6i3qOepN5mnehdKhxr3C3c8N9z43Zo+DA2Nu+4qnfoeCb35XekNuO2o3Yi9WN043Nj8eWxJzQm92P24fTic+Py5DEi7uFtIiriZ6HkISHgoKBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAACBioGKgoqCi4KMhY2JkY2ZjaOKrYe0h7uLwZPIoM2xzsXJ1brcq96i4Jrfld+P2o7cjtiL1Y7VjM2QyZjNndqZ347bh9SJ0o/VkdmN1ojQjM+Qz5HLkcKRsJGcj4iFgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAISKhIqGiYeJiIeKhZCGmZGhn6Gsm7Obt5+7pcCuwbnAxrvQs9aq2aLbnNyY3JTaktqQ2I/XkNWP0ZPPm9if35bgjduI1YrUj9iQ2ozWitGN0ZDQkcyRw5O2lqybqJykiZ+CnIOXhI6DhIGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAAAhomHiYiIiIeKhIuBj4Saj6SiqK2or6qssLKzt7i3v7TIsM+s1KfXotie2ZrZl9mV2ZTYk9eT1pTVltaa3JrgleCN2orWjNaQ2ZHcjNaJ0Y7SkdGSzJLElrics6HEn9iO04jMiceNw5G9kqqPl4yHhYCAgICAgICAgICAgICAgICAgICAgICAgICAgICFhoiIiYeJhYqDi4CNgJuNqaWpqqejr5q/qL6xvq7Dqsqm0qTVpNai15/XnNia2JjYl9iW15bXl9eY2JnamNyW25LZkNeR15LZktmQ1pDUktOU0pXNlcWZtqPEqNid247TisyLyI/Ekr2Tr5ShlpiXh4mAgICAgICAgICAgICAgICAgICAgICAgICAgICAhIOJhoqEioKKgIt+l42opqWhp5qxmb2nva2+pcSfzJrYm9qk1qPWn9ad15zXmteZ15nXmdeZ15nXmtiZ2ZjZltiV15XXldeW15bVl9SY0prRm86eyqPLr9qp4JrajtOLzYzIkcWUvZaumaGcmp2lm6iNmoWUg4+DhoKBgICAgICAgICAgICAgICAgICAgIGBhYKHgYaAg3+CgZWToZilk7GXu6e7pr6fwpjFjNaQ1KrRpNWf1p7Wndac15zXm9eb15vXm9eb15vXmteZ15jXmdaZ1prVm9Sc057RoM+izqXNqdKs2qjcnteV0pPNk8mWxpe9mqqdo6awp8qf0pfPj8eMwZG9lbOToY2Ph4KBgICAgICAgICAgICAgICAgICAgICAgICAgYGOiJ2Lrpe3pbmhvpzAlMKLxJS8pMqd1ZzYoNWg1Z7Wndad1p3Wndad1p3WnNac1pvWm9ac1Z3VntSf0qHRpM+mzqjMq8ytzq7RrNKn0KPOocugyKHFpL+otrW9ts6q1Z/TmM+Qx47Dk8OYxJnAmr2ds5mcjYmFgYGAgICAgICAgICAgICAgICAgICAgICAgYCIhaSXuJ29mb2Ruom1lbueypzUntSj0aHVntaf1p/Wn9ag1qDWn9Wf1p7Wntae1Z7VoNSh0qTRps+pzazLrsmxyLLIs8myyrDJrsisx6zFrcOvwrPGutW32abVntKZzpLHkMOVxZrEm8GcwJ++nrOaoZaPj4OEgICAgICAgICAgICAgICAgICAgICAgICAgYGLhZ6LrIuuiaqWuJvKm9Kg0aPRoNSf1aHVodai1qLWotWi1KHVoNWf1aDVoNSi06TRp8+rzK7Jsce0xbbDuMK5wrnCuMK3wbbBtsC3v7jAusS7y7fPrs+mz6DMmceXxJrGnMWcwZ7BobygsJ2emZKWjJKAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIOBjommkMKYz6LNo9Cg06HUotSi1aPVpdWm0qXSotSh1KDVodSi1KTSp9Cqza/Ks8a3wrq/vb2+u7+6wLrAur+5v7m/ub+5v7rAvL/AvcO4xbLGrcWpw6fCp8KnwqXBpcGku6GtoJ2gmp6kngAAAAAAAAAAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgoGVirSYzJ/RotKj06TUpdOn0ajMp9Ch06DUoNSh1KLUpdKo0K3Ms8e4wr28wbjDtcSzxbLGscaxxrDGsMawxrHGscazxbXDuMC6vbu5u7e7tbu0u7O7srqxuq+3rKuupa2wqrWk';
    var RIVER_VS = 'attribute vec2 a;varying vec2 uv;void main(){uv=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}';
    var RIVER_FS = '#extension GL_OES_standard_derivatives : enable\nprecision highp float;varying vec2 uv;uniform sampler2D water,flow,noise;uniform float t;' +
      'float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(noise,(i+f+.5)/64.).r;}' +
      'float size(float y){return .22+clamp((y-14.)/300.,0.,1.);}' +
      'vec2 ground(vec2 p){float s=size(p.y);return vec2((p.x-430.)/s,300.*log(s)/.36);}' +
      // Light patches, dark patches and ripple lines at one spot.
      'vec3 look(vec2 p,float seed){vec2 g=ground(p)+seed*vec2(371.,197.);float a=n(g/vec2(150.,92.))*.66+n(g/vec2(61.,43.)+9.)*.34;' +
      // A ripple is a long flat lens, pointed at both ends and slightly bent. They come in loose groups.
      'float bend=n(g/vec2(70.,300.)+vec2(3.,61.))*34.,b=n(vec2(g.x/78.,(g.y+bend)/17.)+vec2(t*.035,31.)),c=n(vec2(g.x/46.,(g.y+bend*.7)/12.)+vec2(23.,t*.05+7.));float group=smoothstep(.3,.75,n(g/vec2(210.,110.)+vec2(53.,t*.03)));' +
      'float line=max(smoothstep(.82-.1*group,.88-.06*group,b),smoothstep(.89-.1*group,.94-.06*group,c)*.7);' +
      'return vec3(smoothstep(.5,.72,a),smoothstep(.46,.26,a),line);}' +
      'void main(){vec4 w=texture2D(water,uv);if(w.r<.02)discard;vec2 p=uv*vec2(1112.,280.);float s=size(p.y);' +
      'vec2 f=(texture2D(flow,uv).ra*255.-128.)/127.*1.4;vec2 v=f*s*mix(44.,26.,abs(f.y)/max(length(f),.05));' +
      // Two copies of the picture take turns: each runs along with the water for a while and fades out before the flow has pulled it out of shape.
      'float c=t/5.2,a=fract(c),b=fract(c+.5);vec3 q=mix(look(p-v*(b-.5)*5.2,floor(c+.5)+.5),look(p-v*(a-.5)*5.2,floor(c)),1.-abs(a*2.-1.));' +
      'float d=w.g*24./s;vec2 g=ground(p-v*(a-.5)*0.);float wob=n(vec2(p.x/s/21.-t*.55,p.y/s/15.))*.6+n(vec2(p.x/s/9.-t*.8,p.y/s/8.+5.))*.4;' +
      'float foam=1.-smoothstep(1.2+wob*5.5,2.6+wob*6.5,d);float lap=8.5+2.6*sin(t*.9+p.x/s*.02);float ring=(1.-smoothstep(.5,1.5,abs(d-lap-wob*5.)))*smoothstep(.45,.62,n(vec2(p.x/s/38.-t*.28,p.y/s/30.+40.)));' +
      'vec4 o=vec4(0.);o+=(vec4(.12,.5,.86,1.)*q.y*.26)*(1.-o.a);' +
      'vec4 l=vec4(.66,.92,1.,1.)*q.x*.34;o=l+o*(1.-l.a);l=vec4(.93,.99,1.,1.)*q.z*mix(.28,.62,smoothstep(.2,.6,s));o=l+o*(1.-l.a);l=vec4(.95,.99,1.,1.)*max(foam*.62,ring*.3);o=l+o*(1.-l.a);' +
      'gl_FragColor=o*smoothstep(.1,.9,w.r);}';
    function texture(gl, unit, wrap, put) {
      var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); put();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    }
    function river(canvas, opt) {
      var gl = context(canvas, opt); if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
      var p = program(gl, RIVER_VS, RIVER_FS); if (!p) return null;
      var img = new Image(), T2 = gl.TEXTURE_2D, U8 = gl.UNSIGNED_BYTE;
      img.onload = function () {
        gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        var l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        texture(gl, 0, gl.CLAMP_TO_EDGE, function () { gl.texImage2D(T2, 0, gl.RGBA, gl.RGBA, U8, img); });
        var s = atob(FLOW), by = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) by[i] = s.charCodeAt(i);
        texture(gl, 1, gl.CLAMP_TO_EDGE, function () { gl.texImage2D(T2, 0, gl.LUMINANCE_ALPHA, 70, 18, 0, gl.LUMINANCE_ALPHA, U8, by); });
        var r = E.rng32(77), nz = new Uint8Array(64 * 64); for (i = 0; i < nz.length; i++) nz[i] = r() * 256;
        texture(gl, 2, gl.REPEAT, function () { gl.texImage2D(T2, 0, gl.LUMINANCE, 64, 64, 0, gl.LUMINANCE, U8, nz); });
        ['water', 'flow', 'noise'].forEach(function (k, n) { gl.uniform1i(gl.getUniformLocation(p, k), n); });
        var uT = gl.getUniformLocation(p, 't'); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0);
        var paint = run(canvas, gl, opt, opt.t0 || 20, function (t) { gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); if (opt.ready) opt.ready(paint);
      };
      img.src = 'data:image/webp;base64,' + WATER; return true;
    }
    return { snow: snow, river: river, box: BOX };
  })();
