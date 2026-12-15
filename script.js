/* ═══════════════════════════════════════
   EMGA — script.js
   ═══════════════════════════════════════ */
(function () {
    'use strict';

    const $ = id => document.getElementById(id);
    const $$ = sel => document.querySelectorAll(sel);

    // ══ Config ══
    const DC_ID  = '200621853574692864';
    const CH_ID  = 'UCnuzv21v06H5zeVYmMRYCnA';
    const PROXY  = 'https://api.allorigins.win/get?url=';
    const RSS    = `https://www.youtube.com/feeds/videos.xml?channel_id=${CH_ID}`;

    // Typewriter bio metinleri
    const BIO_TEXTS = ['İçerik Üreticisi', 'Oyuncu', 'Valorant Editörü'];

    // ══ Preloader ══
    function initPreloader() {
        window.addEventListener('load', () => {
            setTimeout(() => {
                $('preloader').classList.add('out');
                document.body.style.overflow = '';
                initReveal();
            }, 600);
        });
        document.body.style.overflow = 'hidden';
    }

    // ══ WebGL — Aurora Borealis atmospheric shader ══
    // MIT License — shader core from v1mal/atmospheric-hero-shaders, adapted for EMGA
    function initWebGL() {
        const cv = $('stars-canvas');
        if (!cv) return;

        const VERT = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

        const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2  u_resolution;
uniform float u_time;
uniform vec2  u_mouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p) {
  float v=0.0, a=0.5;
  for(int i=0;i<4;i++){
    v+=noise(p)*a;
    p=mat2(1.8,-1.2,1.2,1.8)*p+vec2(5.3,2.9);
    a*=0.5;
  }
  return v;
}
float triWave(float x){ return abs(fract(x)-0.5); }
vec2  triPair(vec2 p){ return vec2(triWave(p.x)+triWave(p.y), triWave(p.y+triWave(p.x))); }
float curtainTexture(vec2 p, float t) {
  float sA=1.6,sB=2.4,acc=0.0;
  vec2 base=p;
  for(int i=0;i<4;i++){
    float fi=float(i);
    vec2 warp=triPair(base*sA+vec2(0.0,t*0.08+fi))*0.55;
    p-=(warp-0.5)*sB;
    acc+=triWave(p.x+triWave(p.y))/sA;
    base*=1.28; sA*=1.38; sB*=0.62;
    p*=mat2(0.95534,0.29552,-0.29552,0.95534);
  }
  return clamp(1.0/pow(acc*18.0+0.35,1.18),0.0,1.0);
}
float starField(vec2 uv) {
  vec2 p=uv*vec2(220.0,130.0);
  vec2 cell=floor(p); vec2 f=fract(p)-0.5;
  float spark=step(0.9975,hash(cell));
  return spark*smoothstep(0.18,0.0,length(f));
}

void main() {
  vec2 uv = v_uv;
  vec2 p  = uv*2.0-1.0;
  p.x    *= u_resolution.x / u_resolution.y;

  /* slow mouse drift */
  float t = u_time * 0.38 + u_mouse.x * 0.4;

  /* ── sky gradient: deep midnight teal ── */
  vec3 skyTop    = vec3(0.012, 0.055, 0.11);
  vec3 skyBottom = vec3(0.004, 0.022, 0.044);
  float horizon  = 0.18;
  vec3 color     = mix(skyBottom, skyTop, smoothstep(0.0, 0.95, uv.y));

  /* ── stars ── */
  float stars = starField(uv) + starField(uv*1.35+vec2(0.17,0.09))*0.6;
  color += vec3(0.7,0.92,1.0)*stars*smoothstep(horizon+0.04,0.65,uv.y)*0.9;

  /* ── aurora band arcs ── */
  float mainArc  = 0.52 + 0.12*sin(p.x*1.6  - t*0.38) + 0.07*sin(p.x*4.2 + t*0.22);
  float upperArc = 0.76 + 0.11*sin(p.x*1.1  + t*0.25) + 0.05*cos(p.x*3.7 - t*0.18);
  float sideArc  = 0.62 + 0.18*sin(p.x*2.5  + t*0.28 + 1.4);
  float crownArc = 0.88 + 0.09*cos(p.x*1.0  - t*0.15);

  float cNoise  = fbm(vec2(p.x*0.8+t*0.045, p.y*2.1-t*0.14));
  float trail   = curtainTexture(vec2(p.x*0.95, p.y*1.75), t);
  float vRays   = pow(smoothstep(0.22,0.96,fbm(vec2(p.x*7.5+t*0.22,  p.y*0.5))),2.0);
  float lRays   = pow(smoothstep(0.3, 1.0, fbm(vec2(p.x*9.5-t*0.19,  p.y*0.38+9.0))),2.2);
  float uRays   = pow(smoothstep(0.34,0.98,fbm(vec2(p.x*6.5-t*0.16,  p.y*0.55+14.0))),2.1);

  float band1 = exp(-pow((uv.y-mainArc )/0.085,2.0));
  float band2 = exp(-pow((uv.y-upperArc)/0.11, 2.0))*0.84;
  float band3 = exp(-pow((uv.y-sideArc )/0.078,2.0))*0.80;
  float band4 = exp(-pow((uv.y-crownArc)/0.16, 2.0))*0.44;

  float body = (band1+band2+band3+band4)*(0.36+cNoise*0.70+trail*0.52);
  float rays  = vRays*band1*smoothstep(horizon+0.04,0.56,uv.y)*0.92;
  rays       += lRays*band3*smoothstep(horizon+0.02,0.50,uv.y)*0.78;
  rays       += uRays*band2*smoothstep(0.44,0.90,uv.y)*0.50;
  rays       *= 0.44 + trail*0.92;

  float veil = fbm(vec2(p.x*1.0-t*0.035, p.y*1.7+t*0.065));
  /* volumetric accumulation */
  float volume=0.0, trans=1.0;
  float jitter=hash(gl_FragCoord.xy)*0.04;
  for(int i=0;i<10;i++){
    float fi=float(i);
    float sy=mix(horizon+0.04,0.96,pow(fi/9.0+jitter*0.08,1.35));
    float sb = exp(-pow((sy-mainArc)/0.09,2.0));
    sb      += exp(-pow((sy-upperArc)/0.12,2.0))*0.72;
    sb      += exp(-pow((sy-sideArc)/0.085,2.0))*0.62;
    float st2 = curtainTexture(vec2(p.x*0.95,sy*3.0-1.2),t+fi*0.03);
    volume += sb*(0.15+st2*0.40)*trans;
    trans  *= 0.84;
  }

  float intensity = 1.1;
  float aurora = smoothstep(0.12,1.4, body+rays*0.90+veil*(band2+band4)*0.34+volume*0.68)*intensity;

  /* Electric Teal palette */
  vec3 tealMain = vec3(0.05, 0.82, 0.70);   /* #0dd1b3 — core teal */
  vec3 tealCyan = vec3(0.04, 0.68, 0.90);   /* #0badE6 — electric cyan */
  vec3 tealDeep = vec3(0.02, 0.45, 0.55);   /* deep accent */

  vec3 auroraColor = mix(tealMain, tealCyan, smoothstep(0.42,1.08,band2*0.80+band4*0.20+cNoise*0.26));
  auroraColor      = mix(auroraColor, tealDeep, smoothstep(0.0,0.22,mainArc-uv.y)*band1*0.20);

  color += auroraColor * aurora * 1.05;
  color += tealCyan * pow(rays,1.2)*0.22;
  color += tealMain * band1 * 0.06;
  color += auroraColor * volume * 0.20;

  /* soft moon */
  vec2  moonPos = vec2(0.78, 0.30);
  float md = length(uv-moonPos);
  color += vec3(0.80,0.95,1.0)*smoothstep(0.019,0.0,md)*1.3;
  color += vec3(0.60,0.85,1.0)*exp(-pow(md/0.014,2.0))*0.9;
  color += vec3(0.40,0.75,1.0)*exp(-pow(md/0.065,2.0))*0.5;
  color += vec3(0.20,0.60,0.90)*exp(-pow(md/0.15,2.0))*0.18;

  /* water reflection */
  float wMask = 1.0-smoothstep(horizon-0.06,horizon+0.005,uv.y);
  vec2  rUV   = vec2(uv.x, horizon-(uv.y-horizon));
  float refl  = exp(-pow((rUV.y-mainArc)/0.11,2.0))*0.52;
  refl       += exp(-pow((rUV.y-sideArc)/0.12,2.0))*0.30;
  refl       *= (0.32+fbm(vec2(rUV.x*5.5-t*0.32,rUV.y*15.0))*0.60);
  color = mix(color, color*0.30+tealMain*refl*0.42+tealCyan*refl*0.08, wMask);

  /* moon water shimmer */
  float mRefl = exp(-pow((uv.x-moonPos.x)/0.022,2.0))*wMask;
  mRefl      *= exp(-pow((uv.y-(horizon*0.56))/0.12,2.0));
  color += vec3(0.6,0.85,1.0)*mRefl*0.36;

  /* vignette */
  color *= smoothstep(1.35,0.18,length(p*vec2(0.80,0.92)));

  /* subtle film grain */
  color += (hash(gl_FragCoord.xy + u_time*7.3)*0.5-0.25)*0.018;

  gl_FragColor = vec4(clamp(color,0.0,1.0), 1.0);
}`;

        /* ── WebGL setup ── */
        let gl;
        try {
            gl = cv.getContext('webgl', { antialias:false, alpha:false })
              || cv.getContext('experimental-webgl', { antialias:false, alpha:false });
        } catch(e) { gl = null; }

        if (!gl) { cv.style.display='none'; initParticles(); return; }

        function mkShader(type, src) {
            const s = gl.createShader(type);
            gl.shaderSource(s, src); gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                console.warn('Shader:', gl.getShaderInfoLog(s)); gl.deleteShader(s); return null;
            }
            return s;
        }
        const vert = mkShader(gl.VERTEX_SHADER, VERT);
        const frag = mkShader(gl.FRAGMENT_SHADER, FRAG);
        if (!vert || !frag) { cv.style.display='none'; initParticles(); return; }

        const prog = gl.createProgram();
        gl.attachShader(prog, vert); gl.attachShader(prog, frag);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            console.warn('Link:', gl.getProgramInfoLog(prog));
            cv.style.display='none'; initParticles(); return;
        }
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
        const aPos  = gl.getAttribLocation(prog, 'a_position');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        const uTime  = gl.getUniformLocation(prog, 'u_time');
        const uRes   = gl.getUniformLocation(prog, 'u_resolution');
        const uMouse = gl.getUniformLocation(prog, 'u_mouse');

        const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
        function resize() {
            const w = Math.floor(innerWidth * DPR), h = Math.floor(innerHeight * DPR);
            if (cv.width===w && cv.height===h) return;
            cv.width=w; cv.height=h;
            cv.style.width=innerWidth+'px'; cv.style.height=innerHeight+'px';
            gl.viewport(0,0,w,h);
        }
        resize();

        let mx=0,my=0,tmx=0,tmy=0;
        window.addEventListener('pointermove', e => {
            tmx = e.clientX/innerWidth-.5;
            tmy = e.clientY/innerHeight-.5;
        }, { passive:true });

        const reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
        const t0 = performance.now();

        function frame(now) {
            mx+=(tmx-mx)*.04; my+=(tmy-my)*.04;
            gl.uniform1f(uTime, (now-t0)/1000);
            gl.uniform2f(uRes,  cv.width, cv.height);
            gl.uniform2f(uMouse, mx, my);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            if (!reduced && !document.hidden) requestAnimationFrame(frame);
        }
        window.addEventListener('resize', resize, { passive:true });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && !reduced) requestAnimationFrame(frame);
        });
        requestAnimationFrame(frame);

        initParticles();
    }

    // ══ 2D particle overlay — teal dust motes ══
    function initParticles() {
        const container = document.querySelector('.bg');
        if (!container) return;

        const pc = document.createElement('canvas');
        pc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
        container.appendChild(pc);

        const ctx = pc.getContext('2d');
        const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
        const COUNT = 70;
        let W, H, particles = [];

        function resize() {
            W = pc.width  = Math.floor(window.innerWidth  * DPR);
            H = pc.height = Math.floor(window.innerHeight * DPR);
            pc.style.width  = window.innerWidth  + 'px';
            pc.style.height = window.innerHeight + 'px';
        }

        function mkParticle(forceY) {
            const layer = Math.floor(Math.random() * 3); // 0,1,2
            return {
                x:     Math.random() * W,
                y:     forceY != null ? forceY : Math.random() * H,
                r:     (0.5 + Math.random() * 1.5) * DPR,
                baseA: 0.08 + Math.random() * 0.17,
                vy:    -(0.12 + Math.random() * 0.22) * DPR,  // drift upward
                ph:    Math.random() * Math.PI * 2,
                freq:  0.4 + Math.random() * 0.5,
                amp:   (8 + Math.random() * 14) * DPR,
                layer,
                parX:  (layer + 1) * (2 + Math.random() * 2) * DPR,
                parY:  (layer + 1) * (1.5 + Math.random()) * DPR,
            };
        }

        function spawn() {
            particles = Array.from({ length: COUNT }, () => mkParticle(null));
        }

        let mx = 0, my = 0, tmx = 0, tmy = 0;
        window.addEventListener('pointermove', e => {
            tmx = e.clientX / window.innerWidth  - 0.5;
            tmy = e.clientY / window.innerHeight - 0.5;
        }, { passive: true });

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let last = performance.now();

        function frame(now) {
            const dt = Math.min(32, now - last) / 16.67;
            last = now;
            mx += (tmx - mx) * 0.04;
            my += (tmy - my) * 0.04;

            ctx.clearRect(0, 0, W, H);
            const t = now / 1000;

            particles.forEach(p => {
                // Move
                p.y += p.vy * dt;
                p.ph += p.freq * 0.016 * dt;
                const sx = p.x + Math.sin(p.ph) * p.amp + mx * p.parX;
                const sy = p.y + my * p.parY;

                // Wrap — recycle at top
                if (p.y < -10) {
                    Object.assign(p, mkParticle(H + 10));
                    return;
                }

                // Edge fade
                const edgeX = Math.min(sx / W, 1 - sx / W);
                const edgeY = Math.min(p.y  / H, 1 - p.y  / H);
                const fade  = Math.min(1, edgeX * 12, edgeY * 12);
                const alpha = p.baseA * fade;
                if (alpha < 0.005) return;

                ctx.beginPath();
                ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(174,70%,62%,${alpha.toFixed(3)})`;
                ctx.fill();
            });

            if (!reducedMotion && !document.hidden) requestAnimationFrame(frame);
        }

        window.addEventListener('resize', () => { resize(); spawn(); }, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && !reducedMotion) { last = performance.now(); requestAnimationFrame(frame); }
        });

        resize(); spawn(); requestAnimationFrame(frame);
    }

    // ══ Nav ══
    function initNav() {
        const nav    = $('nav');
        const burger = $('nav-burger');
        const mob    = $('mob-menu');
        let open = false;

        window.addEventListener('scroll', () => {
            nav.classList.toggle('solid', window.scrollY > 40);
            $('btt').classList.toggle('show', window.scrollY > 300);
        }, { passive: true });

        burger.addEventListener('click', () => {
            open = !open;
            burger.classList.toggle('open', open);
            mob.classList.toggle('open', open);
            document.body.style.overflow = open ? 'hidden' : '';
        });

        // Close on mob link click
        $$('.mob-link').forEach(a => {
            a.addEventListener('click', () => {
                open = false;
                burger.classList.remove('open');
                mob.classList.remove('open');
                document.body.style.overflow = '';
            });
        });

        // Active nav link on scroll
        const sections = $$('section[id]');
        const observer = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    $$('.nav-link').forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
                }
            });
        }, { threshold: .4 });
        sections.forEach(s => observer.observe(s));

        // Back to top
        $('btt').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        // Nav link smooth scroll
        $$('.nav-link, .mob-link').forEach(a => {
            a.addEventListener('click', e => {
                const id = a.getAttribute('href').slice(1);
                const target = document.getElementById(id);
                if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
            });
        });
    }

    // ══ Reveal on scroll ══
    function initReveal() {
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } });
        }, { threshold: .15 });
        $$('.reveal').forEach(el => obs.observe(el));
        // Activate first section immediately
        document.querySelector('.reveal')?.classList.add('in');
    }

    // ══ Theme ══
    function initTheme() {
        const btn = $('btn-theme');
        const saved = localStorage.getItem('emga-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', saved);
        btn.addEventListener('click', () => {
            const cur = document.documentElement.getAttribute('data-theme');
            const next = cur === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('emga-theme', next);
        });
    }

    // ══ Music ══
    function initMusic() {
        const btn = $('btn-music');
        let audio = null;
        let playing = false;
        btn.addEventListener('click', async () => {
            if (!audio) {
                // Boş ses — gerçek bir dosya ile değiştir: audio = new Audio('music.mp3');
                audio = new Audio();
                audio.loop = true; audio.volume = .55;
            }
            if (playing) {
                audio.pause(); playing = false; btn.classList.remove('on');
            } else {
                try { await audio.play(); playing = true; btn.classList.add('on'); }
                catch { toast('Ses dosyası bulunamadı', 'err'); }
            }
        });
    }

    // ══ Toast ══
    function toast(msg, type = '') {
        const c = $('toasts');
        const el = document.createElement('div');
        el.className = 'toast' + (type ? ' ' + type : '');
        el.textContent = msg;
        c.appendChild(el);
        setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 350); }, 2800);
    }

    // ══ Card 3D + light ══
    function initCard() {
        const card = document.querySelector('.card');
        if (!card || !matchMedia('(hover:hover)').matches) return;
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--gx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--gy', (e.clientY - r.top) + 'px');
            card.classList.add('lit');
        }, { passive: true });
        card.addEventListener('pointerleave', () => card.classList.remove('lit'));
    }

    // ══ Avatar tilt ══
    function initAvatar() {
        const wrap = document.querySelector('.av-wrap');
        if (!wrap || !matchMedia('(hover:hover)').matches) return;
        let px = 0, py = 0, pa = 0, tpx = 0, tpy = 0, tpa = 0, raf = 0;
        const wrap2 = n => { n %= 360; return n > 180 ? n - 360 : n < -180 ? n + 360 : n; };
        function tick() {
            px += (tpx - px) * .1; py += (tpy - py) * .1; pa += wrap2(tpa - pa) * .1;
            wrap.style.setProperty('--px', px.toFixed(3));
            wrap.style.setProperty('--py', py.toFixed(3));
            wrap.style.setProperty('--pa', pa.toFixed(1));
            raf = (Math.abs(tpx - px) + Math.abs(tpy - py) > .01) ? requestAnimationFrame(tick) : 0;
        }
        document.addEventListener('pointermove', e => {
            const r = wrap.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            tpx = Math.max(-1, Math.min(1, dx / (innerWidth / 2)));
            tpy = Math.max(-1, Math.min(1, dy / (innerHeight / 2)));
            tpa = Math.atan2(dx, -dy) * 180 / Math.PI;
            wrap.classList.add('track');
            if (!raf) raf = requestAnimationFrame(tick);
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => {
            tpx = tpy = 0; wrap.classList.remove('track');
            if (!raf) raf = requestAnimationFrame(tick);
        });
    }

    // ══ Link hover light ══
    function initLinks() {
        if (!matchMedia('(hover:hover)').matches) return;
        $$('.tl').forEach(tl => {
            tl.addEventListener('pointermove', e => {
                const r = tl.getBoundingClientRect();
                tl.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                tl.style.setProperty('--my', (e.clientY - r.top) + 'px');
            }, { passive: true });
        });
    }

    // ══ Typewriter bio ══
    function initBio() {
        const el = $('bio-text');
        if (!el) return;
        let ti = 0, ci = 0, del = false;
        function tick() {
            const word = BIO_TEXTS[ti];
            if (!del) {
                el.textContent = word.slice(0, ++ci);
                if (ci === word.length) { del = true; return setTimeout(tick, 1600); }
            } else {
                el.textContent = word.slice(0, --ci);
                if (ci === 0) { del = false; ti = (ti + 1) % BIO_TEXTS.length; return setTimeout(tick, 300); }
            }
            setTimeout(tick, del ? 45 : 75);
        }
        tick();
    }

    // ══ Stats ══
    function initStats() {
        // Visitor counter
        const key = 'emga_visits';
        const v = (parseInt(localStorage.getItem(key) || '0') + 1);
        localStorage.setItem(key, v);
        animNum($('st-visitors'), v);

        // Session time
        const sk = 'emga_sess';
        const start = parseInt(sessionStorage.getItem(sk) || Date.now());
        sessionStorage.setItem(sk, start);
        setInterval(() => {
            const s = Math.floor((Date.now() - start) / 1000);
            $('st-time').textContent = `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
        }, 1000);
    }

    function animNum(el, target) {
        if (!el) return;
        let n = 0; const step = target / 60;
        const id = setInterval(() => {
            n = Math.min(target, n + step);
            el.textContent = Math.floor(n).toLocaleString();
            if (n >= target) clearInterval(id);
        }, 24);
    }

    // ══ Discord + Lanyard ══
    function initDiscord() {
        const dcCard    = document.querySelector('.dc-card');
        const dcImg     = $('dc-img');
        const dcDot     = $('dc-dot');
        const dcName    = $('dc-name');
        const dcSub     = $('dc-sub');
        const dcPill    = $('dc-pill');
        const dcPillTx  = $('dc-pill-tx');
        const dcGameImg = $('dc-game-img');
        const avImg     = $('av-img');
        const avStatus  = $('av-status');
        const stStatus  = $('st-status');
        const favicon   = $('favicon');
        let avKey = '';

        const STATUS = { online:'Çevrimiçi', idle:'Boşta', dnd:'Rahatsız Etme', offline:'Çevrimdışı' };
        const STATUS_EMOJI = { online:'🟢', idle:'🟡', dnd:'🔴', offline:'⚫' };

        function setAvatar(hash) {
            if (hash === avKey) return; avKey = hash;
            const ext  = hash.startsWith('a_') ? '.gif' : '.png';
            const base = `https://cdn.discordapp.com/avatars/${DC_ID}/${hash}`;
            dcImg.src = base + ext + '?size=128';
            const big  = base + ext + '?size=256';
            const icon = base + ext + '?size=64';
            const img  = new Image();
            img.onload = () => { avImg.src = big; };
            img.src = big;
            if (favicon) favicon.href = icon;
        }

        function getGameIcon(a) {
            const li = a.assets?.large_image;
            if (!li) return '';
            if (li.startsWith('mp:external/')) return 'https://media.discordapp.net/external/' + li.slice(12);
            if (li.startsWith('mp:')) return 'https://media.discordapp.net/' + li.slice(3);
            if (a.application_id) return `https://cdn.discordapp.com/app-assets/${a.application_id}/${li}.png?size=64`;
            return '';
        }

        let spTimer = null, spKey = '', spImg = '';

        function updateSpotify(d) {
            clearInterval(spTimer);
            const spLink = $('sp-link'), spArt = $('sp-art');
            const spMain = $('sp-main'), spSubTx = $('sp-sub-tx'), spFill = $('sp-fill');
            if (!d.listening_to_spotify || !d.spotify) {
                spLink?.classList.remove('sp-live');
                if (spMain) spMain.textContent = 'Spotify';
                if (spSubTx) spSubTx.textContent = '';
                if (spArt) { spArt.style.display = 'none'; spArt.removeAttribute('src'); }
                spKey = ''; spImg = ''; return;
            }
            const sp = d.spotify;
            spLink?.classList.add('sp-live');
            if (sp.track_id && spLink) spLink.href = `https://open.spotify.com/track/${sp.track_id}`;
            const key = sp.track_id || sp.song + '|' + sp.artist;
            if (key !== spKey) {
                if (spMain)  spMain.textContent  = sp.song   || '';
                if (spSubTx) spSubTx.textContent = sp.artist || '';
                spKey = key;
            }
            if (sp.album_art_url && spArt && sp.album_art_url !== spImg) {
                spImg = sp.album_art_url; spArt.src = spImg; spArt.style.display = 'block';
            }
            if (sp.timestamps && spFill) {
                const tick = () => {
                    const { start, end } = sp.timestamps;
                    spFill.style.width = Math.max(0, Math.min(100, (Date.now()-start)/(end-start)*100)) + '%';
                };
                tick(); spTimer = setInterval(tick, 1000);
            }
        }

        function apply(d) {
            if (!d) return;
            const u    = d.discord_user || {};
            const st   = d.discord_status || 'offline';
            const acts = d.activities || [];
            let game = null, custom = null;
            acts.forEach(a => { if (a.type===0 && !game) game=a; if (a.type===4 && !custom) custom=a; });

            dcCard?.classList.remove('loading');
            if (dcName) dcName.textContent = u.global_name || u.username || 'EMGA';

            // Sub text
            if (dcSub) {
                if (game) {
                    dcSub.innerHTML = `<span class="dc-lbl">Oynuyor</span> <b>${game.name}</b>`;
                } else if (custom?.state) {
                    dcSub.textContent = custom.state;
                } else {
                    dcSub.textContent = u.username || 'x6au';
                }
            }

            // Dot
            if (dcDot) dcDot.className = 'dc-dot ' + st;
            if (avStatus) avStatus.className = 'av-status ' + st;
            if (stStatus) stStatus.textContent = STATUS_EMOJI[st] || '⚫';

            // Pill
            if (dcPill) dcPill.className = 'dc-pill ' + st;
            if (dcPillTx) dcPillTx.textContent = game ? 'Oyunda' : (STATUS[st] || 'Çevrimdışı');

            // Game icon
            if (dcGameImg) {
                const icon = game ? getGameIcon(game) : '';
                if (icon) { dcGameImg.src = icon; dcGameImg.title = game.name; dcGameImg.style.display = 'block'; }
                else { dcGameImg.style.display = 'none'; }
            }

            // Playing ring
            dcCard?.classList.toggle('playing', !!game && st !== 'offline');

            // Avatar
            if (u.avatar) setAvatar(u.avatar);

            updateSpotify(d);

            // Roblox aktivitesi için event yayınla
            window.dispatchEvent(new CustomEvent('lanyard-update', { detail: d }));
        }

        // Poll
        async function poll() {
            try {
                const res  = await fetch(`https://api.lanyard.rest/v1/users/${DC_ID}`);
                const json = await res.json();
                if (json.success) apply(json.data);
            } catch {}
        }
        poll(); setInterval(poll, 60000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });

        // WebSocket
        let ws, hb, retries = 0;
        function connect() {
            try { ws = new WebSocket('wss://api.lanyard.rest/socket'); } catch { return; }
            ws.onmessage = e => {
                try {
                    const m = JSON.parse(e.data);
                    if (m.op === 1) {
                        clearInterval(hb);
                        hb = setInterval(() => ws.readyState===1 && ws.send('{"op":3}'), m.d.heartbeat_interval);
                        ws.send(JSON.stringify({ op:2, d:{ subscribe_to_id: DC_ID } }));
                    } else if (m.op === 0 && m.d && (m.t==='INIT_STATE'||m.t==='PRESENCE_UPDATE')) {
                        apply(m.d);
                    }
                } catch {}
            };
            ws.onclose = () => { clearInterval(hb); setTimeout(connect, Math.min(30000, 2000 * Math.pow(2, retries++))); };
            ws.onerror = () => ws.close();
        }
        connect();
    }

    // ══ Roblox Live Presence ══
    function initRoblox() {
        const RBX_USER_ID = '32326220';
        const rbxLink     = $('rbx-link');
        const rbxAv       = $('rbx-av');
        const rbxGameIcon = $('rbx-game-icon');
        const rbxMain     = $('rbx-main');
        const rbxSubTx    = $('rbx-sub-tx');

        // Önce avatar headshot'ı çek — her zaman göster
        fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${RBX_USER_ID}&size=150x150&format=Png&isCircular=true`)
            .then(r => r.json())
            .then(data => {
                const url = data?.data?.[0]?.imageUrl;
                if (url && rbxAv) rbxAv.src = url;
            }).catch(() => {});

        // Oyun ikonunu placeId ile çek
        async function fetchGameIcon(placeId) {
            try {
                const r    = await fetch(`https://thumbnails.roblox.com/v1/places/gameicons?placeIds=${placeId}&returnPolicy=PlaceHolder&size=256x256&format=Png&isCircular=false`);
                const data = await r.json();
                return data?.data?.[0]?.imageUrl || '';
            } catch { return ''; }
        }

        // Oyun adını universeId ile çek
        async function fetchGameName(universeId) {
            try {
                const r    = await fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`);
                const data = await r.json();
                return data?.data?.[0]?.name || '';
            } catch { return ''; }
        }

        // universeId → placeId (rootPlaceId olarak geliyor Presence'dan)
        // Presence API — CORS proxy ile dene
        async function fetchPresence() {
            try {
                const body   = JSON.stringify({ userIds: [parseInt(RBX_USER_ID)] });
                const proxyUrl = `https://api.allorigins.win/post?url=${encodeURIComponent('https://presence.roblox.com/v1/presence/users')}`;

                // allorigins POST desteklemez — corsproxy.io dene
                const r    = await fetch(`https://corsproxy.io/?${encodeURIComponent('https://presence.roblox.com/v1/presence/users')}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body
                });
                const data = await r.json();
                return data?.userPresences?.[0] || null;
            } catch { return null; }
        }

        let lastPlaceId = null;

        async function update() {
            const presence = await fetchPresence();
            if (!presence) return;

            // userPresenceType: 0=offline, 1=website, 2=ingame, 3=studio
            const type    = presence.userPresenceType;
            const placeId = presence.placeId || presence.rootPlaceId;

            if (type === 2 && placeId) {
                // Oyun içinde
                rbxLink?.classList.add('rbx-live');

                // Avatar göster
                if (rbxAv) rbxAv.style.display = 'block';

                // Oyun ikonu — değiştiyse yeniden çek
                if (placeId !== lastPlaceId) {
                    lastPlaceId = placeId;

                    // Oyun adı
                    if (presence.universeId) {
                        const name = await fetchGameName(presence.universeId);
                        if (name && rbxMain) rbxMain.textContent = name;
                        if (rbxSubTx) rbxSubTx.textContent = 'Şu an oynuyor';
                    } else if (presence.lastLocation) {
                        if (rbxMain) rbxMain.textContent = presence.lastLocation;
                        if (rbxSubTx) rbxSubTx.textContent = 'Şu an oynuyor';
                    }

                    // Oyun ikonu
                    const iconUrl = await fetchGameIcon(placeId);
                    if (iconUrl && rbxGameIcon) {
                        rbxGameIcon.src = iconUrl;
                        rbxGameIcon.onerror = () => { rbxGameIcon.style.display = 'none'; };
                    }
                }
            } else if (type === 1) {
                // Sitede
                rbxLink?.classList.remove('rbx-live');
                if (rbxMain) rbxMain.textContent = 'Roblox';
                if (rbxSubTx) rbxSubTx.textContent = 'Sitede';
                rbxLink?.classList.add('rbx-online');
                lastPlaceId = null;
            } else {
                // Offline / studio
                rbxLink?.classList.remove('rbx-live', 'rbx-online');
                if (rbxMain) rbxMain.textContent = 'Roblox';
                if (rbxSubTx) rbxSubTx.textContent = '';
                lastPlaceId = null;
            }
        }

        // Discord Lanyard'dan Roblox aktivitesini de dinle (presence API yetersizse yedek)
        window.addEventListener('lanyard-update', e => {
            const data = e.detail;
            if (!data) return;
            const acts = data.activities || [];
            // Roblox Discord aktivitesi (application_id: 363409368835989504 = Roblox)
            const rbxAct = acts.find(a => a.type === 0 && (
                a.name === 'Roblox' ||
                a.application_id === '363409368835989504' ||
                a.application_id === '1264535777922510879'
            ));

            if (rbxAct) {
                rbxLink?.classList.add('rbx-live');
                if (rbxAv) rbxAv.style.display = 'block';

                // Oyun adı detaylardan
                const gameName = rbxAct.details || rbxAct.state || rbxAct.name || 'Roblox';
                if (rbxMain) rbxMain.textContent = gameName;
                if (rbxSubTx) rbxSubTx.textContent = rbxAct.state || 'Şu an oynuyor';

                // Oyun ikonu Discord assets'ten
                if (rbxAct.assets?.large_image && rbxGameIcon) {
                    let img = rbxAct.assets.large_image;
                    if (img.startsWith('mp:external/')) {
                        img = 'https://media.discordapp.net/external/' + img.slice(12);
                    } else if (rbxAct.application_id) {
                        img = `https://cdn.discordapp.com/app-assets/${rbxAct.application_id}/${img}.png?size=256`;
                    }
                    rbxGameIcon.src = img;
                    rbxGameIcon.onerror = () => { rbxGameIcon.style.display = 'none'; };
                }
            }
        });

        // İlk çek + her 30 saniyede bir güncelle
        update();
        setInterval(update, 30000);
    }
    function initVideos() {
        const grid = $('vgrid');
        if (!grid) return;

        function isShort(title) {
            return title.toLowerCase().includes('#short');
        }
        function getTag(title) {
            const t = title.toLowerCase();
            if (t.includes('valorant')) return 'VALORANT';
            if (t.includes('roblox'))   return 'ROBLOX';
            if (t.includes('edit'))     return 'EDİT';
            if (t.includes('mix') || t.includes('music') || t.includes('müzik')) return 'MÜZİK';
            if (t.includes('short'))    return 'SHORTS';
            return 'VİDEO';
        }
        function timeAgo(dateStr) {
            const s = Math.floor((Date.now() - new Date(dateStr)) / 1000);
            if (s < 3600)   return Math.floor(s/60)    + ' dakika önce';
            if (s < 86400)  return Math.floor(s/3600)  + ' saat önce';
            if (s < 2592000)return Math.floor(s/86400) + ' gün önce';
            if (s < 31536000)return Math.floor(s/2592000) + ' ay önce';
            return Math.floor(s/31536000) + ' yıl önce';
        }
        function fmtViews(v) {
            const n = parseInt(v) || 0;
            if (n >= 1e6) return (n/1e6).toFixed(1) + 'M';
            if (n >= 1e3) return (n/1e3).toFixed(1) + 'K';
            return n.toString();
        }
        function card(v) {
            const short = isShort(v.title);
            const url   = short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;
            return `
            <a class="vcard" href="${url}" target="_blank" rel="noopener">
                <div class="vthumb">
                    <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="${v.title.replace(/"/g,'&quot;')}" loading="lazy"
                         onerror="this.src='https://i.ytimg.com/vi/${v.id}/mqdefault.jpg'">
                    <div class="vplay">
                        <div class="vplay-btn">
                            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                        </div>
                    </div>
                    ${short ? '<span class="vbadge">SHORTS</span>' : ''}
                </div>
                <div class="vinfo">
                    <span class="vtag">${getTag(v.title)}</span>
                    <span class="vtitle">${v.title}</span>
                    <div class="vmeta">
                        ${v.views ? `<span>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            ${fmtViews(v.views)}
                        </span>` : ''}
                        <span>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            ${timeAgo(v.date)}
                        </span>
                    </div>
                </div>
            </a>`;
        }

        // Static fallback (RSS'den alınanlar)
        const FALLBACK = [
            { id:'gyTUEkJGLFw', title:'NO TIME TO REACT. 🥶 | VALORANT #shorts', date:'2026-12-14', views:'287' },
            { id:'X4RqfqpMx_s', title:'SURVIVE. 🥶 | VALORANT #shorts #valorant', date:'2026-12-13', views:'102' },
            { id:'9sNrYlaS1cE', title:'VALORANT but make it clean. 🥶 #valorant #shorts', date:'2026-12-12', views:'109' },
            { id:'nKHRWIM5u_I', title:'KILLOKI - DREYKO TATİLDE X s0n6f0rmyd34th', date:'2026-12-09', views:'22' }
        ];

        // CORS proxy üzerinden RSS çek
        fetch(PROXY + encodeURIComponent(RSS))
            .then(r => r.json())
            .then(data => {
                const xml     = data.contents || '';
                const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
                if (!entries.length) throw new Error();
                const videos  = entries.map(en => {
                    const id    = (en.match(/<yt:videoId>([^<]+)/) || [])[1] || '';
                    const title = ((en.match(/<title>([^<]+)/) || [])[1] || '').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
                    const date  = (en.match(/<published>([^<]+)/) || [])[1] || '';
                    const views = (en.match(/media:statistics views="([^"]+)"/) || [])[1] || '';
                    return { id, title, date, views };
                }).filter(v => v.id);
                grid.innerHTML = videos.map(card).join('');
            })
            .catch(() => {
                grid.innerHTML = FALLBACK.map(card).join('');
            });
    }

    // ══ Keyboard shortcuts ══
    function initKeys() {
        document.addEventListener('keydown', e => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            if (e.key === 'Escape') {
                $('nav-burger').classList.remove('open');
                $('mob-menu').classList.remove('open');
                document.body.style.overflow = '';
            }
            if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey) {
                $('btn-music').click();
            }
        });
    }

    // ══ Init ══
    function init() {
        initPreloader();
        initWebGL();
        initNav();
        initTheme();
        initMusic();
        initCard();
        initAvatar();
        initLinks();
        initBio();
        initStats();
        initDiscord();
        initRoblox();
        initVideos();
        initKeys();

        console.log('%c EMGA ', 'background:#c8a96e;color:#131210;font-size:20px;font-weight:800;padding:8px 16px;border-radius:8px;');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
