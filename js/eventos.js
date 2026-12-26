// Próximos eventos e calendário. Os dados vêm da aba Eventos

let eventos = [];
let esperandoDatas = !!PLANILHA_DATAS;
const MESES =
  'Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
const lerData = (s) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s || '');
  return m ? new Date(+m[3], m[2] - 1, +m[1]) : null;
};
const hoje = new Date(new Date().setHours(0, 0, 0, 0)),
  fmt = (d) =>
    d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
let mes,
  dia = null,
  lista = [];
function prepararDatas() {
  lista = eventos
    .map((e) => {
      const a = lerData(e.inicio),
        b = lerData(e.fim) || a;
      return { ...e, a, b: b < a ? a : b };
    })
    .filter((e) => e.a)
    .sort((x, y) => x.a - y.a);
  const d = (lista.find((e) => e.b >= hoje) || { a: hoje }).a;
  mes = new Date(d.getFullYear(), d.getMonth(), 1);
  dia = null;
  desenharDatas();
}
function desenharDatas() {
  const y = mes.getFullYear(),
    m = mes.getMonth(),
    n = new Date(y, m + 1, 0).getDate();
  $('nomeMes').textContent = MESES[m] + ' de ' + y;
  let s =
    ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((x) => `<b>${x}</b>`).join('') +
    '<span></span>'.repeat(mes.getDay());
  for (let i = 1; i <= n; i++) {
    const d = new Date(y, m, i),
      ev = lista.filter((e) => e.a <= d && e.b >= d),
      h = +d === +hoje ? ' hoje' : '';
    s += ev.length
      ? `<button data-d="${i}" class="${d < hoje ? 'passou' : ''}${h}" aria-pressed="${dia !== null && +dia === +d}" aria-label="${i} de ${MESES[m]}: ${ev.map((e) => esc(e.evento)).join(', ')}"><svg aria-hidden="true"><use href="#selo"/></svg><i>${i}</i></button>`
      : `<span class="${h}">${i}</span>`;
  }
  $('dias').innerHTML = s;
  const ate = (e) => (+e.b !== +e.a ? `até ${e.b.getDate()} de ${MESES[e.b.getMonth()].toLowerCase()}` : ''),
    quando = (e) => [ate(e), e.horario, e.local].filter(Boolean).map(esc).join(', '),
    sigla = (e) =>
      `<div class="dia">${e.a.getDate()}<small>${MESES[e.a.getMonth()].slice(0, 3).toLowerCase()}</small></div>`;
  const salvar = (e) =>
    `<a href="${esc('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('PATA: ' + e.evento) + '&dates=' + fmt(e.a) + '/' + fmt(new Date(e.b.getFullYear(), e.b.getMonth(), e.b.getDate() + 1)) + '&location=' + encodeURIComponent(e.local || '') + '&details=' + encodeURIComponent([e.horario, e.descricao].filter(Boolean).join('. ')))}" target="_blank" rel="noopener">Salvar no Google Agenda</a>`;
  // O desenho de cada evento é escolhido pelo nome
  const icone = (n) =>
    ([
      [/aumo|almo[cç]/i, 'prato'],
      [/brech|camis/i, 'camiseta'],
      [/venda/i, 'torta'],
      [/abertas|upa|visita/i, 'pata'],
      [/rifa|bingo|sorte/i, 'bilhete'],
      [/ado[cç]|feira/i, 'coracao'],
      [/recep/i, 'megafone'],
    ].find((x) => x[0].test(n)) || [0, 'calendario'])[1];
  $('proximos').innerHTML =
    lista
      .filter((e) => e.b >= hoje)
      .slice(0, 6)
      .map(
        (e, i) =>
          `<li><div class="bloco r${(i % 4) + 1}" style="background:${['var(--rosa)', '#fbe3c5'][i % 2]}">${sigla(e)}<img src="arte/${icone(e.evento)}.webp" alt=""></div><h3>${esc(e.evento)}</h3><p class="quando">${quando(e)}</p><p>${esc(e.descricao)}</p>${salvar(e)}</li>`,
      )
      .join('') ||
    (esperandoDatas
      ? '<li>Carregando as datas...</li>'
      : `<li class="vazio"><img src="arte/calendario.webp" alt=""><div><h3>Datas em breve</h3><p>Os próximos eventos saem primeiro no nosso Instagram.</p><a class="botao" href="${INSTA}" target="_blank" rel="noopener">Ver no Instagram</a></div></li>`);
  const nome = MESES[m].toLowerCase(),
    d1 = new Date(y, m, 1),
    d2 = new Date(y, m, n),
    doMes = lista.filter((e) => (dia ? e.a <= dia && e.b >= dia : e.a <= d2 && e.b >= d1));
  $('doDia').innerHTML =
    `<h3>${dia ? dia.getDate() + ' de ' + nome : 'Em ' + nome}</h3>` +
    (doMes.length
      ? `<ul>${doMes.map((e) => `<li>${sigla(e)}<div><h4>${esc(e.evento)}</h4><p>${quando(e)}</p>${dia ? `<p>${esc(e.descricao)}</p>${e.b >= hoje ? salvar(e) : ''}` : ''}</div></li>`).join('')}</ul>`
      : '<p style="margin-top:12px">Nada marcado neste mês. Use as setas para ver os outros.</p>');
  $('faixaCal').hidden = !lista.length;
  $('peloTipos').style.fill = lista.length ? 'var(--amarelo)' : 'var(--branco)';
}
const andar = (k) => {
  mes = new Date(mes.getFullYear(), mes.getMonth() + k, 1);
  dia = null;
  desenharDatas();
};
$('antes').addEventListener('click', () => andar(-1));
$('depois').addEventListener('click', () => andar(1));
$('dias').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.d);
  dia = dia && +dia === +d ? null : d;
  desenharDatas();
  $('dias').querySelector(`[data-d="${b.dataset.d}"]`).focus();
});
prepararDatas();
if (PLANILHA_DATAS)
  fetch(PLANILHA_DATAS)
    .then((r) => {
      if (!r.ok) throw 0;
      return r.text();
    })
    .then((t) => {
      esperandoDatas = false;
      eventos = lerCSV(t);
      $('avisoDatas').hidden = true;
      prepararDatas();
    })
    .catch(() => {
      esperandoDatas = false;
      eventos = [];
      $('avisoDatas').hidden = false;
      $('avisoDatas').textContent = 'Não foi possível carregar as datas agora.';
      prepararDatas();
    });
