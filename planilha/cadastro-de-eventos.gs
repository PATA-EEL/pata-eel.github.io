/**
 * Formulário de eventos do site do PATA.
 *
 * Como usar: na planilha "Site do PATA", Extensões > Apps Script. Ao lado de "Arquivos", clique em + > Script,
 * dê o nome "eventos", cole tudo isto, salve, escolha a função "instalarEventos" e clique em Executar.
 *
 * Precisa do arquivo do cadastro de animais no mesmo projeto: usa a mesma aba Equipe e o mesmo Histórico.
 */

const ABA_EVENTOS = 'Eventos';
const ACAO = { novo: 'Colocar um evento novo', muda: 'Mudar um evento que já está no site', cancela: 'Cancelar um evento' };
const PERGUNTAS_EVENTO = {
  'O que você quer fazer?': 'acao', 'Nome do evento': 'evento', 'Data de início': 'inicio', 'Data de fim': 'fim',
  'Horário': 'horario', 'Local': 'local', 'Descrição': 'descricao'
};

function instalarEventos() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const memoria = PropertiesService.getScriptProperties();
  if (!planilha.getSheetByName(ABA_EVENTOS)) throw new Error('Não achei a aba "' + ABA_EVENTOS + '". Abra este código pela planilha "Site do PATA".');
  memoria.setProperty('planilha', planilha.getId());

  if (memoria.getProperty('formularioEventos')) {
    linksEventos_(FormApp.openById(memoria.getProperty('formularioEventos')), 'O formulário de eventos já existe.');
    return;
  }

  const form = FormApp.create('PATA | Eventos do site');
  memoria.setProperty('formularioEventos', form.getId());
  form.setDescription(
    'Uso interno da equipe. O que você enviar aparece no site em alguns minutos.\n\n' +
    'Para mudar um evento: escreva o mesmo nome e preencha só o que mudou.\n' +
    'Para cancelar: basta o nome.\n\n' +
    'Só coloque datas já confirmadas.');
  form.setCollectEmail(true);
  form.setAllowResponseEdits(false);
  try { form.setPublished(true); } catch (e) { /* versões antigas já nascem publicadas */ }
  form.setConfirmationMessage('Recebido! Em até 10 minutos aparece em pata-eel.github.io/#eventos. Se não aparecer, veja a aba Histórico da planilha.');

  form.addMultipleChoiceItem().setTitle('O que você quer fazer?').setChoiceValues([ACAO.novo, ACAO.muda, ACAO.cancela]).setRequired(true);
  form.addTextItem().setTitle('Nome do evento').setRequired(true).setHelpText('Para mudar ou cancelar, escreva igual ao que está no site.');
  form.addDateItem().setTitle('Data de início').setHelpText('Obrigatória em evento novo.');
  form.addDateItem().setTitle('Data de fim').setHelpText('Só para eventos de mais de um dia.');
  form.addTextItem().setTitle('Horário').setHelpText('Exemplos: 12h, 9h às 14h.');
  form.addTextItem().setTitle('Local');
  form.addParagraphTextItem().setTitle('Descrição').setHelpText('Uma frase curta, com o que a pessoa vai encontrar lá.');

  ScriptApp.newTrigger('aoEnviarEvento').forForm(form).onFormSubmit().create();

  // Se o arquivo do visual estiver no projeto, refaz a aba "Como usar" já com o botão deste formulário
  if (typeof decorar === 'function') decorar();
  linksEventos_(form, 'Pronto!');
}

function linksEventos_(form, inicio) {
  Logger.log(inicio +
    '\n\n1) ABRA E DEIXE A COLETA DE E-MAILS EM "VERIFICADO" (Configurações > Respostas):\n' + form.getEditUrl() +
    '\n\n2) LINK PARA A EQUIPE DE EVENTOS:\n' + form.getPublishedUrl());
}

/** Roda sozinha a cada envio do formulário de eventos. */
function aoEnviarEvento(e) {
  const trava = LockService.getScriptLock();
  trava.waitLock(30000);
  const planilha = SpreadsheetApp.openById(idDaPlanilha_());
  const quem = String(e.response.getRespondentEmail() || '').trim().toLowerCase();
  let nome = '';
  try {
    const d = {};
    e.response.getItemResponses().forEach(function (r) {
      const campo = PERGUNTAS_EVENTO[r.getItem().getTitle().trim()], valor = r.getResponse();
      if (campo && valor) d[campo] = limpo_(valor);
    });
    nome = d.evento || '';
    if (!autorizado_(planilha, quem)) { registra_(planilha, quem, nome, 'RECUSADO: e-mail fora da aba Equipe'); return; }
    if (!nome) { registra_(planilha, quem, nome, 'IGNORADO: sem nome do evento'); return; }
    registra_(planilha, quem, nome, gravaEvento_(planilha.getSheetByName(ABA_EVENTOS), d));
  } catch (erro) {
    registra_(planilha, quem, nome, 'NÃO ENTROU: ' + erro.message);
  } finally {
    SpreadsheetApp.flush();
    trava.releaseLock();
  }
}

/** Datas viram número (20270424) para comparar sem depender de fuso horário. */
function diaDoForm_(s) { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s || ''); return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : 0; }
function diaDaPlanilha_(s) { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s || ''); return m ? +m[3] * 10000 + +m[2] * 100 + +m[1] : 0; }
function diaEscrito_(n) { return ('0' + n % 100).slice(-2) + '/' + ('0' + Math.floor(n / 100) % 100).slice(-2) + '/' + Math.floor(n / 10000); }
function utc_(n) { return Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100); }
function diasEntre_(a, b) { return Math.round((utc_(b) - utc_(a)) / 86400000); }
function somaDias_(n, dias) { const x = new Date(utc_(n) + dias * 86400000); return x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate(); }
function diaDeHoje_() { return +Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd'); }

function gravaEvento_(aba, d) {
  const col = colunas_(aba), hoje = diaDeHoje_(), total = aba.getMaxRows() - 1;
  if (!col.evento || !col.inicio) throw new Error('faltam as colunas "evento" ou "inicio" na aba Eventos.');
  const linhas = aba.getRange(2, 1, total, aba.getLastColumn()).getDisplayValues().map(function (l, i) {
    const ini = diaDaPlanilha_(l[col.inicio - 1]);
    return { linha: i + 2, nome: igual_(l[col.evento - 1]), vazia: l.join('').trim() === '', inicio: ini, fim: (col.fim && diaDaPlanilha_(l[col.fim - 1])) || 0 };
  });
  const inicio = diaDoForm_(d.inicio), fim = diaDoForm_(d.fim);

  if (d.acao === ACAO.novo) {
    if (!inicio) throw new Error('evento novo precisa da data de início.');
    if ((fim || inicio) < hoje) throw new Error('a data ' + diaEscrito_(fim || inicio) + ' já passou. Confira o ano.');
    if (fim && fim < inicio) throw new Error('a data de fim é antes da data de início.');
    if (linhas.some(function (l) { return l.nome === igual_(d.evento) && l.inicio === inicio; }))
      throw new Error('esse evento já está no site nessa data. Para alterar, escolha "' + ACAO.muda + '".');
    let livre = linhas.filter(function (l) { return l.vazia; })[0];
    if (!livre) { aba.insertRowAfter(aba.getMaxRows()); livre = { linha: aba.getMaxRows() }; }
    escreveEvento_(aba, col, livre.linha, d, inicio, fim, true);
    return 'Evento novo: ' + diaEscrito_(inicio);
  }

  // Mudar e cancelar valem só para eventos que ainda não passaram. Assim o AUmoço do ano passado fica quieto.
  const achados = linhas.filter(function (l) { return l.nome === igual_(d.evento) && (l.fim || l.inicio) >= hoje; });
  if (!achados.length) throw new Error('não achei "' + d.evento + '" entre os próximos eventos. Confira o nome.');

  if (d.acao === ACAO.cancela) {
    const alvo = escolheEvento_(achados, inicio);
    aba.deleteRow(alvo.linha);
    aba.insertRowAfter(aba.getMaxRows());
    return 'Evento cancelado: ' + diaEscrito_(alvo.inicio);
  }

  if (achados.length > 1) throw new Error('há ' + achados.length + ' próximos eventos com esse nome. Mude direto na aba Eventos.');
  const atual = achados[0], novoInicio = inicio || atual.inicio;
  // Mudou o começo e não disse o fim: o evento mantém a mesma duração
  const novoFim = fim || (inicio && atual.fim ? somaDias_(inicio, diasEntre_(atual.inicio, atual.fim)) : atual.fim);
  if (novoFim && novoFim < novoInicio) throw new Error('a data de fim é antes da data de início.');
  if ((novoFim || novoInicio) < hoje) throw new Error('a data nova já passou. Confira o ano.');
  escreveEvento_(aba, col, atual.linha, d, inicio, novoFim !== atual.fim ? novoFim : 0, false);
  const campos = ['inicio', 'fim', 'horario', 'local', 'descricao'].filter(function (c) { return d[c]; });
  return campos.length ? 'Evento atualizado: ' + campos.join(', ') : 'IGNORADO: nada foi preenchido para mudar';
}

function escolheEvento_(achados, inicio) {
  const certos = inicio ? achados.filter(function (l) { return l.inicio === inicio; }) : achados;
  if (certos.length !== 1) throw new Error(certos.length
    ? 'há mais de um evento com esse nome. Envie de novo com a data de início do que será cancelado.'
    : 'não achei esse evento nessa data.');
  return certos[0];
}

function escreveEvento_(aba, col, linha, d, inicio, fim, comNome) {
  const data = function (n) { return new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100, 12); };
  if (comNome) aba.getRange(linha, col.evento).setValue(d.evento);
  if (inicio) aba.getRange(linha, col.inicio).setNumberFormat('dd/mm/yyyy').setValue(data(inicio));
  if (fim && col.fim) aba.getRange(linha, col.fim).setNumberFormat('dd/mm/yyyy').setValue(data(fim));
  ['horario', 'local', 'descricao'].forEach(function (c) {
    if (d[c] && col[c]) aba.getRange(linha, col[c]).setNumberFormat('@').setValue(d[c]);
  });
}
