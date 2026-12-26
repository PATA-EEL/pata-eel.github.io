// Projetos e áreas da equipe. Nomes e fotos vêm da aba Diretoria

$('listaProjetos').innerHTML = [
  [
    'AUmoço',
    'Almoço beneficente com música, bingo e brechó. A renda vai para o cuidado dos animais.',
    'prato',
  ],
  ['PATAs Abertas', 'Visitas à UPA, a União Protetora dos Animais, abertas a quem se inscreve.', 'pata'],
  ['PATA Solidária', 'Doações livres, sem valor fixo nem compromisso de data.', 'moeda'],
  ['Brechó', 'Roupas e itens doados ganham novo dono e viram recursos para os casos.', 'camiseta'],
  ['Semana de Vendas', 'Uma semana de vendas no campus para reforçar o caixa.', 'torta'],
  ['Rifas', 'Sorteios com prêmios, organizados ao longo do ano.', 'bilhete'],
]
  .map(
    ([t, d, m]) =>
      `<li><img src="arte/${m}.webp" alt="" loading="lazy"><div><h3>${t}</h3><p>${d}</p></div></li>`,
  )
  .join('');
const AREAS = [
  ['Presidência', 'Representa a entidade e guia a gestão.', '#f3cfc2', 'coroa'],
  ['Gestão de Patinhas', 'Acompanha os casos, resgates e lares temporários.', '#f2b366', 'pata'],
  ['Eventos', 'Planeja e realiza as ações do ano.', '#f3cfc2', 'calendario'],
  ['Marketing', 'Divulga os animais e o trabalho do PATA.', '#f3cfc2', 'megafone'],
  ['Captação de Recursos', 'Busca parceiros e doações.', '#f2b366', 'cofre'],
  ['Administrativo e Financeiro', 'Cuida do caixa e presta contas.', '#f25151', 'calculadora'],
  ['Gestão de Pessoas', 'Recebe e acompanha os assessores.', '#f3cfc2', 'balao'],
];
const simples = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
function desenharAreas(gente) {
  const algum = gente.some((p) => fotoUrl(p.foto));
  $('areas').classList.toggle('gente', algum);
  $('areas').innerHTML = AREAS.map(([t, d, c, m], i) => {
    const g = gente
        .filter((p) => simples(p.area) === simples(t))
        .sort((a, b) => /^vice/i.test(a.cargo) - /^vice/i.test(b.cargo))
        .slice(0, 3),
      f = g.filter((p) => fotoUrl(p.foto)),
      icone = (o) =>
        `<img class="icone" src="arte/${m}.webp" alt="" loading="lazy"${o ? ' style="display:none"' : ''}>`;
    return `<article><div class="retrato r${(i % 4) + 1}" style="background:${c}">${f.length ? `<div class="fotos">${f.map((p) => `<img src="${fotoUrl(p.foto)}" alt="Foto de ${esc(p.nome)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}</div>` : ''}${icone(f.length)}</div><h3>${t}</h3>${g.map((p) => `<p class="pessoa"><b>${esc(p.nome)}</b>${p.cargo ? `, ${esc(p.cargo.toLowerCase())}` : ''}</p>`).join('')}<p>${d}</p></article>`;
  }).join('');
  // Foto que não abre dá lugar ao desenho da área
  for (const x of $('areas').querySelectorAll('.fotos img'))
    x.addEventListener('error', () => {
      const f = x.parentNode;
      x.remove();
      if (!f.children.length) {
        f.nextElementSibling.style.display = '';
        f.remove();
      }
    });
}
desenharAreas([]);
const linkDiretoria = typeof PLANILHA_DIRETORIA === 'undefined' ? '' : PLANILHA_DIRETORIA;
if (linkDiretoria)
  fetch(linkDiretoria)
    .then((r) => {
      if (!r.ok) throw 0;
      return r.text();
    })
    .then((t) => desenharAreas(lerCSV(t)))
    .catch(() => {});
