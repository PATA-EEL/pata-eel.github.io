// Troca de página pelo endereço e menu do celular

// Páginas: #eventos abre a aba de eventos; #lar explica o lar temporário; #doar explica como apoiar; qualquer outro link abre a página inicial
function abrirPagina() {
  const id = location.hash.slice(1),
    ev = id === 'eventos',
    lar = id === 'lar',
    doar = id === 'doar';
  $('paginaInicial').hidden = ev || lar || doar;
  $('paginaDoar').hidden = !doar;
  $('paginaEventos').hidden = !ev;
  $('paginaLar').hidden = !lar;
  const l = document.querySelector('nav [href="#eventos"]');
  ev ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current');
  const alvo = !ev && !lar && !doar && id && id !== 'inicio' && $(id);
  alvo ? alvo.scrollIntoView() : scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', abrirPagina);
abrirPagina();

// Menu do celular
{
  const m = $('menu'),
    n = $('nav'),
    abrir = (v) => {
      n.classList.toggle('aberto', v);
      m.setAttribute('aria-expanded', v);
    };
  m.addEventListener('click', () => abrir(!n.classList.contains('aberto')));
  n.addEventListener('click', () => abrir(false));
}
