// Página Apoie o PATA

// Calopsita: bate as asas, vira de um lado para o outro e solta dinheiro de mentirinha
{
  const c = document.querySelector('.calo'),
    v = c.firstElementChild,
    q = [...v.children].slice(0, 4),
    passos = [3, 1, 2, 1];
  let fim = 0,
    roda = 0;
  const quadro = (k) => q.forEach((e, i) => (e.style.opacity = +(i === k))),
    tira = (t) => {
      clearTimeout(roda);
      roda = setTimeout(() => {
        c.classList.remove('estilosa');
        if (calmo) quadro(0);
      }, t);
    };
  const solta = () => {
    const s = $('cofrinho'),
      r = s.getBoundingClientRect(),
      b = c.getBoundingClientRect(),
      larg = s.clientWidth;
    let h = s.querySelector('.chuva');
    if (!h) {
      h = document.createElement('div');
      h.className = 'chuva';
      h.ariaHidden = 'true';
      s.append(h);
    }
    const e = new Image(50, 31);
    e.src = 'arte/nota.webp';
    e.alt = '';
    h.append(e);
    const meio = b.left - r.left + b.width * 0.45 - 25,
      abre = Math.min(270, larg * 0.4),
      x = meio + (Math.random() * 2 - 1) * abre,
      chao = b.bottom - r.top,
      y = Math.max(8, Math.min(40 - r.top, chao - 260)),
      cai = chao + 90 + Math.random() * 110 - y,
      fase = Math.random() * 6,
      g = (Math.random() - 0.5) * 50,
      k = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24,
        o = t * 8 + fase;
      k.push({
        transform: `translate(${x + Math.sin(o) * 20}px,${y + cai * t}px) rotate(${g + Math.cos(o) * 22}deg) scaleY(${0.62 + 0.38 * Math.cos(o * 1.7)})`,
        opacity: Math.min(1, t / 0.08, (1 - t) / 0.15),
      });
    }
    e.animate(k, { duration: cai * 3.6 + Math.random() * 500, fill: 'forwards' }).onfinish = () => e.remove();
  };
  c.addEventListener('click', () => {
    c.classList.add('estilosa');
    clearTimeout(roda);
    if (calmo) {
      quadro(2);
      tira(1500);
      return;
    }
    const agora = performance.now(),
      ja = agora < fim;
    fim = agora + 3000;
    if (ja) return;
    c.classList.add('batendo');
    let ini = agora,
      ult = 0,
      p = -1;
    const anda = (t) => {
      const d = Math.max(0, t - ini);
      if (t >= fim) {
        quadro(0);
        v.style.transform = '';
        c.classList.remove('batendo');
        tira(1200);
        return;
      }
      const n = Math.floor(d / 55);
      if (n !== p) {
        p = n;
        quadro(passos[n % 4]);
      }
      const volta = d / 420,
        lado = Math.floor(volta) % 2 ? -1 : 1,
        f = volta % 1,
        giro =
          f < 0.16
            ? Math.sin(((f / 0.16) * Math.PI) / 2)
            : f > 0.84
              ? Math.sin((((1 - f) / 0.16) * Math.PI) / 2)
              : 1;
      v.style.transform = `translateY(${-3 - Math.abs(Math.sin(d / 110)) * 5}px) rotate(${lado * 4}deg) scaleX(${lado * Math.max(0.12, giro)})`;
      if (t - ult > 85) {
        ult = t;
        solta();
      }
      requestAnimationFrame(anda);
    };
    requestAnimationFrame(anda);
  });
}
