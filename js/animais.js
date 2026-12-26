// Lista de animais, filtros e Finais felizes. Os dados vêm da aba Animais

let animais = [],
  esperando = !!PLANILHA;
let atual = 'Todos';
const LAR = 'Precisa de lar temporário',
  filtros = () => [
    'Todos',
    'Para adoção',
    ...(fila().some((a) => a.onde_esta === LAR) ? [LAR] : []),
    'Reservado',
  ];
// Quem ainda espera. Os adotados vão para a faixa Finais felizes
const fila = () => animais.map(arruma).filter((a) => a.situacao !== 'Adotado');
// Planilhas antigas usavam "Lar temporário" como situação: o animal está disponível e mora em um lar temporário
const arruma = (a) =>
  a.situacao === 'Lar temporário'
    ? { ...a, situacao: 'Para adoção', onde_esta: a.onde_esta || 'Em lar temporário' }
    : a;
const idade = (s) => (/^\d+$/.test(s || '') ? s + (+s === 1 ? ' ano' : ' anos') : s);
const junta = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0]);
function fatos(a) {
  if (a.situacao === 'Adotado') return '';
  const f = /^f/i.test(a.sexo || ''),
    o = f ? 'a' : 'o',
    c = (a.castrado || '').toLowerCase(),
    v = (a.vacinado || '').toLowerCase(),
    s = [];
  if (a.onde_esta) s.push([a.onde_esta, a.onde_esta === LAR ? 'pede' : '']);
  if (c === 'sim') s.push(['Castrad' + o, 'ok']);
  else if (c === 'não') s.push(['Ainda não castrad' + o]);
  if (v === 'sim') s.push(['Vacinad' + o, 'ok']);
  else if (v === 'em andamento') s.push(['Vacinas em andamento']);
  else if (v === 'não') s.push(['Ainda não vacinad' + o]);
  const q = (x) =>
      [
        ['crianças', a.criancas],
        ['cães', a.caes],
        ['gatos', a.gatos],
      ]
        .filter((y) => (y[1] || '').toLowerCase() === x)
        .map((y) => y[0]),
    sim = q('sim'),
    nao = q('não'),
    talvez = q('ainda não sabemos');
  const t = [
    sim.length && 'Convive bem com ' + junta(sim),
    nao.length && 'Não convive bem com ' + junta(nao),
    talvez.length && 'Ainda não sabemos como fica com ' + junta(talvez),
  ].filter(Boolean);
  return (
    (s.length
      ? `<ul class="fatos">${s.map(([x, k]) => `<li${k ? ` class="${k}"` : ''}>${esc(x)}</li>`).join('')}</ul>`
      : '') + (t.length ? `<p class="convivio">${t.join('. ')}.</p>` : '')
  );
}
const fundos = ['#f3cfc2', '#fbe3c5', '#2e62a6', '#f25151'];
// Finais felizes: os 4 últimos adotados que têm foto. Sem nenhum, a faixa some
function finais() {
  const l = animais
      .filter((a) => a.situacao === 'Adotado' && fotoUrl(a.foto))
      .slice(-4)
      .reverse(),
    ver = () => {
      const n = $('listaFinais').children.length;
      $('finais').hidden = !n;
      $('peloSobre').style.fill = n ? 'var(--azul)' : 'var(--branco)';
    };
  $('listaFinais').innerHTML = l
    .map(
      (a, i) =>
        `<li><img class="r${(i % 4) + 1}" src="${fotoUrl(a.foto)}" alt="Foto de ${esc(a.nome)}" loading="lazy" referrerpolicy="no-referrer"><h3>${esc(a.nome)}</h3><p>${esc(a.descricao)}</p></li>`,
    )
    .join('');
  for (const g of $('listaFinais').querySelectorAll('img'))
    g.addEventListener('error', () => {
      g.closest('li').remove();
      ver();
    });
  ver();
}
function desenhar() {
  finais();
  $('filtros').hidden = !fila().length;
  $('filtros').innerHTML = filtros()
    .map((f) => `<button aria-pressed="${f === atual}">${f}</button>`)
    .join('');
  const l = fila().filter(
    (a) => atual === 'Todos' || a.situacao === atual || (atual === LAR && a.onde_esta === LAR),
  );
  $('lista').innerHTML =
    l
      .map((a, i) => {
        const gato = /gat/i.test(a.especie),
          foto = fotoUrl(a.foto),
          semFoto = (o) => `<span class="sem" ${o ? ' style="display:none"' : ''}>Sem imagem</span>`;
        return `<article><div class="moldura"><div class="foto r${(i % 4) + 1}" style="background:${a.f || fundos[i % 4]}">${foto ? `<img src="${foto}" alt="Foto de ${esc(a.nome)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.nextElementSibling.style.display='';this.remove()">${semFoto(1)}` : semFoto()}</div><span class="etiqueta" data-s="${esc(a.situacao)}">${esc(a.situacao)}</span></div>
<h3>${esc(a.nome)}</h3><p>${[a.sexo, idade(a.idade), a.porte && 'porte ' + a.porte.toLowerCase()].filter(Boolean).map(esc).join(', ')}</p><p>${esc(a.descricao)}</p>${fatos(a)}${a.situacao === 'Adotado' ? '' : (a.situacao === 'Para adoção' ? `<a href="${adotar(a.nome)}" target="_blank" rel="noopener">Quero adotar ${esc(a.nome)}</a>` : '') + (a.onde_esta === LAR ? `<a href="#lar">Quero acolher ${esc(a.nome)}</a>` : '') + (url(a.link) || a.situacao === 'Reservado' ? `<a href="${url(a.link) || INSTA}">Ver no Instagram</a>` : '')}</article>`;
      })
      .join('') ||
    (fila().length
      ? '<p>Nenhum animal nesta situação agora. Acompanhe as novidades no Instagram.</p>'
      : esperando
        ? '<p>Carregando os animais...</p>'
        : `<div class="breve"><img src="arte/casa.webp" alt=""><div><h3>Nenhum animal na lista agora</h3><p>Veja as novidades no Instagram.</p><a class="botao" href="${INSTA}">Ver no Instagram</a></div></div>`);
  $('indeciso').hidden = !fila().length;
}
$('filtros').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  atual = b.textContent;
  desenhar();
  [...$('filtros').children].find((x) => x.textContent === atual).focus();
});

desenhar();
if (PLANILHA)
  fetch(PLANILHA)
    .then((r) => {
      if (!r.ok) throw 0;
      return r.text();
    })
    .then((t) => {
      esperando = false;
      animais = lerCSV(t);
      $('aviso').hidden = true;
      desenhar();
    })
    .catch(() => {
      esperando = false;
      animais = [];
      $('aviso').hidden = false;
      $('aviso').textContent = 'Não foi possível carregar a lista agora. Veja os animais no nosso Instagram.';
      desenhar();
    });
