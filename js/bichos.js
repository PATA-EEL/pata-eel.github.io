// Animações dos bichos, da logo e das patinhas

// Bichos: olhos seguem o ponteiro e reagem ao carinho
addEventListener(
  'pointermove',
  (e) => {
    for (const s of document.querySelectorAll('.bicho svg')) {
      const r = s.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height * 0.32,
        d = Math.hypot(x, y) || 1,
        k = Math.min(7, d / 14);
      for (const p of s.querySelectorAll('.pupila'))
        p.setAttribute('transform', `translate(${(x / d) * k} ${(y / d) * k})`);
    }
  },
  { passive: true },
);
const falas = ['au au!', 'mais um pouquinho', 'você adota?', 'melhor dia da vida!'];
let fala = 0;
for (const b of document.querySelectorAll('.bicho'))
  b.addEventListener('click', () => {
    if (b.matches('#espia,#espia2') && !calmo && !b.pronto) {
      b.espera = true;
      return;
    }
    const f = b.querySelector('.balao');
    if (f) f.textContent = falas[fala++ % 4];
    b.classList.add('feliz');
    clearTimeout(b.fim);
    b.fim = setTimeout(() => b.classList.remove('feliz'), 2300);
    if (calmo) return;
    for (let i = 0; i < 5; i++) {
      const c = new Image();
      c.src = 'arte/coracao.webp';
      c.alt = '';
      c.className = 'voa';
      c.style.setProperty('--x', (i - 2) * 34 + 'px');
      c.style.setProperty('--g', (i - 2) * 14 + 'deg');
      c.style.animationDelay = 0.2 + i * 0.3 + 's';
      b.append(c);
      setTimeout(() => c.remove(), 2700);
    }
  });
const vigia = new IntersectionObserver(
  (l) => l.forEach((x) => x.target.classList.toggle('visto', x.isIntersecting)),
  { threshold: 0.4 },
);
document.querySelectorAll('.trilha').forEach((s) => vigia.observe(s));
// o carinho no cachorro do rodapé só começa depois que ele termina de subir
const olheiro = new IntersectionObserver(
  (l) =>
    l.forEach((x) => {
      const c = x.target;
      c.classList.toggle('aqui', x.isIntersecting);
      if (!x.isIntersecting) {
        c.pronto = c.espera = false;
        c.classList.remove('feliz');
      }
    }),
  { threshold: 0.9 },
);
for (const c of document.querySelectorAll('#espia,#espia2')) {
  olheiro.observe(c);
  c.addEventListener('animationend', (e) => {
    if (e.animationName != 'surge') return;
    c.pronto = true;
    if (c.espera) {
      c.espera = false;
      c.click();
    }
  });
}
// Gatinho dos Eventos: no clique a mão chega, o rabo dá um tapa nela e ele continua dormindo
(() => {
  const b = document.querySelector('.gatinho');
  if (!b) return;
  const cv = b.querySelector('canvas'),
    g = cv.getContext('2d'),
    mao = b.querySelector('.tapa'),
    bate = b.querySelector('.bate'),
    tira = new Image(),
    G = Math.PI / 180,
    K = 1.2,
    C = 200,
    n = 70;
  const P = {
    q: [2, 30, 82, 140, 174, 186],
    a: [-28, -50, -70, -84, -94, -104],
    b: [-40, -66, -90, -108, -122, -136],
    h: [2, 16, 30, 42, 54, 64],
    r: [-20, -38, -54, -64, -70, -76],
    f: [14, 4, -20, -58, -95, -122],
  };
  const TAPA = [
      [0, 'q'],
      [0.25, 'q'],
      [0.7, 'h'],
      [0.92, 'h'],
      [1.03, 'b', 1],
      [1.16, 'r'],
      [1.3, 'a'],
      [1.55, 'a'],
      [2.05, 'q'],
      [2.3, 'q'],
      [2.5, 'f'],
      [2.75, 'q'],
    ],
    MEXE = [
      [0, 'q'],
      [0.35, 'f'],
      [0.6, 'q'],
      [0.85, 'f'],
      [1.25, 'q'],
    ];
  const s = (x) => x * x * (3 - 2 * x),
    pose = (L, t, u) => {
      let i = 0;
      while (i < L.length - 2 && t > L[i + 1][0]) i++;
      const A = L[i],
        B = L[i + 1];
      let f = Math.max(0, Math.min(1, (t - A[0]) / (B[0] - A[0])));
      f = B[2] ? f * f : s(f);
      const x = u * 5,
        k = Math.min(4, Math.floor(x)),
        d = x - k,
        v = (q) => P[q][k] * (1 - d) + P[q][k + 1] * d;
      return v(A[1]) * (1 - f) + v(B[1]) * f;
    };
  const rabo = (L, t) => {
    const R = [[543, 366]],
      A = [],
      d = C / n;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        a = pose(L, t - 0.045 * u, u) * G;
      A.push(a);
      R.push([R[i][0] + Math.cos(a) * d, R[i][1] + Math.sin(a) * d]);
    }
    g.setTransform(K, 0, 0, K, -420 * K, -60 * K);
    g.clearRect(420, 60, 410, 500);
    const w = 400 / n;
    for (let i = 0; i <= n; i++) {
      const c = Math.abs(A[Math.min(n, i + 1)] - A[Math.max(0, i - 1)]) / 2 / d,
        l = d * (1 + 34 * c) + 1.4;
      g.save();
      g.translate(R[i][0], R[i][1]);
      g.rotate(A[i]);
      if (i === n) g.drawImage(tira, 400 - w, 0, 96 + w, 192, -d, -48, 48 + d, 96);
      else {
        const o = (w * l) / d,
          x = Math.max(0, i * w + w / 2 - o / 2);
        g.drawImage(tira, x, 0, o, 192, -l / 2, -48, l, 96);
      }
      g.restore();
    }
  };
  const M = [
    [0, 45, -130, -36, 0],
    [0.1, 45, -130, -36, 0],
    [0.72, -22, -46, -28, 1],
    [0.86, -27, -36, -24, 1],
    [1.02, -27, -36, -24, 1],
    [1.09, -8, -80, -50, 1],
    [1.3, 10, -96, -30, 1],
    [1.65, 70, -155, -42, 0],
  ];
  const maos = (t) => {
    if (t >= M.at(-1)[0]) {
      mao.style.opacity = 0;
      return;
    }
    let i = 0;
    while (i < M.length - 2 && t > M[i + 1][0]) i++;
    const A = M[i],
      B = M[i + 1],
      f = s(Math.max(0, Math.min(1, (t - A[0]) / (B[0] - A[0])))),
      v = (k) => A[k] + (B[k] - A[k]) * f,
      e = b.offsetWidth / 180;
    mao.style.opacity = Math.min(1, v(4) * 1.6);
    mao.style.transform = `translate(${v(1) * e}px,${v(2) * e}px) rotate(${v(3)}deg) scaleX(-1)`;
    mao.style.backgroundPosition = (t < 1.03 ? 0 : 3) * 16.6667 + '% 0';
  };
  let ini = 0,
    L = null,
    vendo = false,
    prox = 0;
  const passo = (ms) => {
    const t = (ms - ini) / 1000;
    if (t >= L.at(-1)[0] + 0.06) {
      rabo(L, 99);
      maos(99);
      bate.style.opacity = 0;
      L = null;
      return;
    }
    rabo(L, t);
    if (L === TAPA) {
      maos(t);
      bate.style.opacity = t > 1.01 && t < 1.3 ? 1 : 0;
    }
    requestAnimationFrame(passo);
  };
  const vai = (q) => {
    if (L === TAPA) return;
    const parado = !L;
    L = q;
    ini = performance.now();
    if (parado) requestAnimationFrame(passo);
  };
  tira.onload = () => {
    rabo(TAPA, 0);
    window.quadroTapa = (t) => {
      L = TAPA;
      rabo(L, t);
      maos(t);
      bate.style.opacity = t > 1.01 && t < 1.3 ? 1 : 0;
    };
    if (calmo) return;
    b.addEventListener('click', () => vai(TAPA));
    new IntersectionObserver((l) => (vendo = l[0].isIntersecting)).observe(b);
    setInterval(() => {
      if (vendo && !L && !document.hidden) vai(MEXE);
    }, 9000);
  };
  tira.src = 'arte/soneca-rabo.webp';
})();
// Logo: com o mouse em cima (ou um toque), o anel de patas acelera de leve e as vermelhas pulsam
(() => {
  const s = document.querySelector('#inicio>svg');
  if (!s) return;
  const anel = s.querySelector('.roda');
  let alvo = 0,
    v = 0,
    g = 0,
    antes = 0,
    rodando = false,
    fim;
  const passo = (t) => {
    const d = Math.min(50, t - antes) / 1000;
    antes = t;
    v += (alvo - v) * (1 - Math.exp(-d * 5));
    if (!alvo && v < 0.01) {
      v = 0;
      rodando = false;
      return;
    }
    g = (g + v * 20 * d) % 360;
    anel.style.transform = `rotate(${g}deg)`;
    requestAnimationFrame(passo);
  };
  const liga = (x) => {
    alvo = x;
    s.classList.toggle('viva', !!x);
    if (!calmo && x && !rodando) {
      rodando = true;
      antes = performance.now();
      requestAnimationFrame(passo);
    }
  };
  s.addEventListener('pointerenter', (e) => {
    if (e.pointerType != 'touch') liga(1);
  });
  s.addEventListener('pointerleave', (e) => {
    if (e.pointerType != 'touch') liga(0);
  });
  s.addEventListener('click', (e) => {
    if (e.pointerType != 'touch') return;
    liga(1);
    clearTimeout(fim);
    fim = setTimeout(() => liga(0), 5000);
  });
})();
// Rabo do gato: sempre do lado direito, comprimento fixo, vaivém calmo com a ponta um pouco atrasada
(() => {
  const cv = document.querySelector('#gata .cauda');
  if (!cv) return;
  const g = cv.getContext('2d'),
    n = 84,
    C = 478,
    tira = new Image(),
    G = Math.PI / 180;
  const pinta = (t) => {
    const R = [[440, 652]],
      A = [],
      d = C / n;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        v = calmo ? 0 : Math.sin(((t - 0.3 * u) * 2 * Math.PI) / 3.4);
      const a = 2 + 74 * u ** 1.5 + v * (5 + 17 * u);
      A.push(-a * G);
      if (i < n) R.push([R[i][0] + Math.cos(a * G) * d, R[i][1] - Math.sin(a * G) * d]);
    }
    g.setTransform(1, 0, 0, 1, 50, 0);
    g.clearRect(-50, 0, 980, 775);
    const W = tira.width - 25,
      sw = W / n;
    for (let i = 0; i <= n; i++) {
      g.save();
      g.translate(R[i][0], R[i][1]);
      g.rotate(A[i]);
      if (i === n) g.drawImage(tira, W - sw, 0, sw + 25, 110, -d, -55, d + 25, 110);
      else g.drawImage(tira, i * sw, 0, sw, 110, -d * 0.5 - 1.5, -55, d + 3, 110);
      g.restore();
    }
  };
  let vendo = false,
    rodando = false;
  const passo = (ms) => {
    if (!vendo) {
      rodando = false;
      return;
    }
    pinta(ms / 1000);
    requestAnimationFrame(passo);
  };
  tira.onload = () => {
    pinta(0);
    window.pintaRabo = pinta;
    if (!calmo)
      new IntersectionObserver((l) => {
        vendo = l[0].isIntersecting;
        if (vendo && !rodando) {
          rodando = true;
          requestAnimationFrame(passo);
        }
      }).observe(cv);
  };
  tira.src = 'arte/gata-rabo.webp';
})();
