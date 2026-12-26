// O que os outros arquivos usam: links dos formulários, fotos e leitura da planilha. Precisa vir primeiro

const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
// Formulários do Google. Se trocar de formulário, mude só estes dois links (NOMEDOANIMAL vira o nome do animal)
const FORM_ADOCAO =
  'https://docs.google.com/forms/d/e/1FAIpQLSesqonn0m6-csxfCS5tC_AaBUiB5mKFGnqbP7O9LsuAksBT5Q/viewform?usp=pp_url&entry.1400571148=NOMEDOANIMAL';
const FORM_LAR =
  'https://docs.google.com/forms/d/e/1FAIpQLSc5zIx-t2J8EmdnDi5u5BBrumYpsKgPd3RS1IuZVrEj-a0DLQ/viewform';
const adotar = (n) => esc(FORM_ADOCAO.replace('NOMEDOANIMAL', encodeURIComponent(n)));
for (const a of document.querySelectorAll('[data-form]')) {
  a.href =
    a.dataset.form === 'lar'
      ? FORM_LAR
      : FORM_ADOCAO.replace('NOMEDOANIMAL', encodeURIComponent('ainda não sei'));
  a.target = '_blank';
  a.rel = 'noopener';
}
// foto: aceita o link de compartilhamento do Google Drive, um arquivo da pasta fotos/ ou outro endereço https
const fotoUrl = (s) => {
  const d = /^https:\/\/(?:drive|docs)\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/.exec((s || '').trim());
  return d ? `https://drive.google.com/thumbnail?id=${d[1]}&amp;sz=w1000` : url(s);
};
const url = (s) => (/^(https:\/\/|fotos\/)/.test(s || '') ? esc(s) : '');
const INSTA = 'https://www.instagram.com/pata.eel/';

// Transforma o CSV da planilha em uma lista de objetos, com os títulos da primeira linha como nomes
function lerCSV(t) {
  const r = [[]];
  let c = '',
    q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) {
      if (x === '"') {
        if (t[i + 1] === '"') {
          c += '"';
          i++;
        } else q = false;
      } else c += x;
    } else if (x === '"') q = true;
    else if (x === ',') {
      r.at(-1).push(c);
      c = '';
    } else if (x === '\n') {
      r.at(-1).push(c.trim());
      c = '';
      r.push([]);
    } else c += x;
  }
  r.at(-1).push(c.trim());
  const h = r.shift().map((s) => s.trim().toLowerCase());
  return r
    .map((l) => Object.fromEntries(h.map((k, i) => [k, (l[i] || '').trim()])))
    .filter((a) => a.nome || a.evento);
}

// Pessoa que pediu menos animação no aparelho
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
