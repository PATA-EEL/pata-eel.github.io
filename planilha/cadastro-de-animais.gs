/**
 * Cadastro de animais do site do PATA, com foto.
 *
 * A pessoa preenche um formulário pelo celular e anexa a foto. Este código libera a foto,
 * escreve a linha na aba Animais e o site se atualiza sozinho em alguns minutos.
 *
 * Instalar (uma vez): na planilha "Site do PATA", abra Extensões > Apps Script, apague o que
 * estiver lá, cole tudo isto, salve, escolha a função "instalar" e clique em Executar.
 *
 * Atualizar: faça a mesma coisa. "instalar" só acrescenta o que falta e mantém formulário, foto e animais.
 */

const ABA = 'Animais';
const ABA_EQUIPE = 'Equipe';      // quem pode cadastrar. Esta aba não é publicada no site.
const ABA_HISTORICO = 'Histórico'; // o que cada envio fez. Também não é publicada.

const LISTAS = {
  especie: ['Cachorro', 'Gato'],
  sexo: ['Fêmea', 'Macho'],
  porte: ['Pequeno', 'Médio', 'Grande'],
  situacao: ['Para adoção', 'Reservado', 'Adotado'],
  onde_esta: ['Em lar temporário', 'Precisa de lar temporário'],
  castrado: ['Sim', 'Não'],
  vacinado: ['Sim', 'Em andamento', 'Não'],
  criancas: ['Sim', 'Não', 'Ainda não sabemos'],
  caes: ['Sim', 'Não', 'Ainda não sabemos'],
  gatos: ['Sim', 'Não', 'Ainda não sabemos']
};

// Título da pergunta no formulário -> coluna da planilha. Se mudar um título no formulário, mude aqui também.
const PERGUNTAS = {
  'Nome do animal': 'nome',
  'Situação': 'situacao',
  'Espécie': 'especie',
  'Sexo': 'sexo',
  'Idade': 'idade',
  'Porte': 'porte',
  'Descrição': 'descricao',
  'Link do Instagram': 'link',
  'Onde está agora': 'onde_esta',
  'É castrado?': 'castrado',
  'Está vacinado?': 'vacinado',
  'Convive bem com crianças?': 'criancas',
  'Convive bem com cães?': 'caes',
  'Convive bem com gatos?': 'gatos'
};

function instalar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const memoria = PropertiesService.getScriptProperties();
  if (!planilha.getSheetByName(ABA)) throw new Error('Não achei a aba "' + ABA + '". Abra este código pela planilha "Site do PATA".');

  memoria.setProperty('planilha', planilha.getId());
  if (memoria.getProperty('formulario')) {
    const existente = FormApp.openById(memoria.getProperty('formulario'));
    perguntas_(existente);
    const mudou = colunasNovas_(planilha.getSheetByName(ABA));
    mostrarLinks_(existente, 'Atualizado! ' + mudou);
    return;
  }

  const form = FormApp.create('PATA | Cadastrar ou atualizar animal do site');
  memoria.setProperty('formulario', form.getId());
  form.setDescription(
    'Uso interno da equipe. O que você enviar aparece no site em alguns minutos.\n\n' +
    'Animal novo: preencha tudo o que souber.\n' +
    'Animal que já está no site: escreva o mesmo nome e preencha só o que mudou.\n\n' +
    'Não escreva nome, telefone ou endereço de ninguém.');
  form.setCollectEmail(true);
  form.setAllowResponseEdits(false);
  try { form.setPublished(true); } catch (e) { /* versões antigas já nascem publicadas */ }
  form.setConfirmationMessage('Recebido! Em até 10 minutos aparece em pata-eel.github.io. Se não aparecer, veja a aba Histórico da planilha.');

  perguntas_(form);

  ScriptApp.newTrigger('aoEnviar').forForm(form).onFormSubmit().create();

  let equipe = planilha.getSheetByName(ABA_EQUIPE);
  if (!equipe) {
    equipe = planilha.insertSheet(ABA_EQUIPE, planilha.getNumSheets());
    equipe.getRange('A1:B1').setValues([['email', 'nome']]).setFontWeight('bold');
    equipe.getRange('A1').setNote('Só os e-mails desta lista conseguem cadastrar animais. Na troca de gestão, atualize aqui.');
    equipe.getRange('A2').setValue(Session.getEffectiveUser().getEmail());
    equipe.setColumnWidth(1, 260);
  }
  historico_(planilha);

  // Atualiza a explicação da coluna foto
  const colunas = colunas_(planilha.getSheetByName(ABA));
  if (colunas.foto) planilha.getSheetByName(ABA).getRange(1, colunas.foto)
    .setNote('Preenchida sozinha pelo formulário de cadastro. Se ficar vazia, o site mostra "Sem imagem".');

  colunasNovas_(planilha.getSheetByName(ABA));
  mostrarLinks_(form, 'Pronto!');
}

/** Cria as perguntas que faltam. As que já existem ficam como estão, só a Situação recebe as opções novas. */
function perguntas_(form) {
  const tem = {};
  form.getItems().forEach(function (i) { tem[i.getTitle().trim()] = i; });
  const texto = function (titulo, ajuda) { if (!tem[titulo]) form.addTextItem().setTitle(titulo).setHelpText(ajuda); };
  const lista = function (titulo, ajuda) {
    if (!tem[titulo]) form.addMultipleChoiceItem().setTitle(titulo).setHelpText(ajuda || '').setChoiceValues(LISTAS[PERGUNTAS[titulo]]);
  };

  if (!tem['Nome do animal']) form.addTextItem().setTitle('Nome do animal').setRequired(true)
    .setHelpText('Para atualizar, escreva igual ao que está no site. Se já houver outro com o mesmo nome, diferencie: Preta 2.');
  if (tem['Situação']) tem['Situação'].asMultipleChoiceItem().setChoiceValues(LISTAS.situacao);
  else lista('Situação');
  lista('Onde está agora', 'Se escolher "Precisa de lar temporário", o site mostra também o botão "Quero acolher".');
  lista('Espécie');
  lista('Sexo');
  texto('Idade', 'Exemplos: 2 anos, 3 meses.');
  lista('Porte');
  if (!tem['Descrição']) form.addParagraphTextItem().setTitle('Descrição').setHelpText('Uma ou duas frases sobre o jeito do animal.');
  lista('É castrado?');
  lista('Está vacinado?');
  lista('Convive bem com crianças?', 'Só marque "Sim" se alguém já viu. Na dúvida, marque "Ainda não sabemos".');
  lista('Convive bem com cães?');
  lista('Convive bem com gatos?');
  texto('Link do Instagram', 'Só se houver uma publicação sobre ele. Começa com https://');
}

/** Acrescenta as colunas que faltam na aba Animais e separa "situação" de "onde está". */
function colunasNovas_(aba) {
  const feitas = [];
  ['onde_esta', 'castrado', 'vacinado', 'criancas', 'caes', 'gatos'].forEach(function (c) {
    if (colunas_(aba)[c]) return;
    const n = aba.getLastColumn() + 1;
    if (n > aba.getMaxColumns()) aba.insertColumnAfter(aba.getMaxColumns());
    aba.getRange(1, 1).copyTo(aba.getRange(1, n));
    aba.getRange(1, n).setValue(c).setNote('Escolha na lista. Se não souber, deixe vazio.');
    feitas.push(c);
  });

  const col = colunas_(aba), total = aba.getMaxRows() - 1;
  // "Lar temporário" deixa de ser situação: o animal está para adoção e mora em um lar temporário
  const area = aba.getRange(2, col.situacao, total, 1), situacoes = area.getDisplayValues();
  area.clearDataValidations();
  let movidos = 0;
  situacoes.forEach(function (l, i) {
    if (l[0] !== 'Lar temporário') return;
    aba.getRange(i + 2, col.situacao).setValue('Para adoção');
    if (!aba.getRange(i + 2, col.onde_esta).getDisplayValue()) aba.getRange(i + 2, col.onde_esta).setValue('Em lar temporário');
    movidos++;
  });
  ['situacao', 'onde_esta', 'castrado', 'vacinado', 'criancas', 'caes', 'gatos'].forEach(function (c) {
    aba.getRange(2, col[c], total, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(LISTAS[c], true).setAllowInvalid(false).build());
  });
  return 'Colunas novas: ' + (feitas.join(', ') || 'nenhuma') + '. Animais que passaram de "Lar temporário" para "Para adoção": ' + movidos + '.';
}

function mostrarLinks_(form, inicio) {
  Logger.log(inicio +
    '\n\n1) ABRA PARA INCLUIR A PERGUNTA DA FOTO:\n' + form.getEditUrl() +
    '\n\n2) LINK PARA A EQUIPE PREENCHER:\n' + form.getPublishedUrl());
}

/** Roda sozinha a cada envio do formulário. */
function aoEnviar(e) {
  const trava = LockService.getScriptLock();
  trava.waitLock(30000);
  const planilha = SpreadsheetApp.openById(idDaPlanilha_());
  const quem = String(e.response.getRespondentEmail() || '').trim().toLowerCase();
  let nome = '';
  try {
    const dados = {}, fotos = [];
    e.response.getItemResponses().forEach(function (r) {
      const item = r.getItem(), valor = r.getResponse();
      if (String(item.getType()) === 'FILE_UPLOAD') { [].concat(valor || []).forEach(function (id) { if (id) fotos.push(id); }); return; }
      const coluna = PERGUNTAS[item.getTitle().trim()];
      if (coluna && valor) dados[coluna] = limpo_(valor);
    });
    nome = dados.nome || '';

    if (!autorizado_(planilha, quem)) { registra_(planilha, quem, nome, 'RECUSADO: e-mail fora da aba Equipe'); return; }
    if (!nome) { registra_(planilha, quem, nome, 'IGNORADO: sem nome'); return; }
    if (dados.link && !/^https:\/\//i.test(dados.link)) delete dados.link;

    let aviso = '';
    if (fotos.length) {
      const arquivo = DriveApp.getFileById(fotos[0]);
      if (!/^image\//.test(arquivo.getMimeType())) aviso = ' (o arquivo enviado não é uma imagem)';
      else {
        try {
          arquivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          dados.foto = 'https://drive.google.com/file/d/' + arquivo.getId() + '/view';
        } catch (erro) { aviso = ' (a conta não deixou liberar a foto: ' + erro.message + ')'; }
      }
    }

    const novo = grava_(planilha.getSheetByName(ABA), dados);
    registra_(planilha, quem, nome, (novo ? 'Animal novo' : 'Atualizado: ' + Object.keys(dados).filter(function (c) { return c !== 'nome'; }).join(', ')) + aviso);
  } catch (erro) {
    registra_(planilha, quem, nome, 'NÃO ENTROU: ' + erro.message);
  } finally {
    SpreadsheetApp.flush();
    trava.releaseLock();
  }
}

/** Atualiza a linha com o mesmo nome ou usa a primeira linha livre. Devolve true se o animal é novo. */
function grava_(aba, dados) {
  const colunas = colunas_(aba);
  if (!colunas.nome) throw new Error('A coluna "nome" sumiu da aba ' + ABA + '.');
  const total = aba.getMaxRows() - 1;
  const nomes = total > 0 ? aba.getRange(2, colunas.nome, total, 1).getDisplayValues().map(function (l) { return igual_(l[0]); }) : [];
  let i = nomes.indexOf(igual_(dados.nome));
  const novo = i < 0;
  if (novo) {
    if (!dados.especie) throw new Error('não achei "' + dados.nome + '" no site. Se for um animal novo, envie de novo com a espécie marcada. Se já existe, confira o nome.');
    if (!dados.situacao) dados.situacao = 'Para adoção';
    i = nomes.indexOf('');
    if (i < 0) { aba.insertRowAfter(aba.getMaxRows()); i = nomes.length; }
  }
  Object.keys(dados).forEach(function (c) {
    if (!colunas[c] || (c === 'nome' && !novo)) return;
    aba.getRange(i + 2, colunas[c]).setValue(dados[c]);
  });
  return novo;
}

function colunas_(aba) {
  const c = {};
  aba.getRange(1, 1, 1, aba.getLastColumn()).getDisplayValues()[0].forEach(function (t, i) { if (t) c[t.trim().toLowerCase()] = i + 1; });
  return c;
}

function autorizado_(planilha, email) {
  const aba = planilha.getSheetByName(ABA_EQUIPE);
  if (!aba || !email) return false;
  return aba.getRange(1, 1, aba.getMaxRows(), 1).getDisplayValues().some(function (l) { return l[0].trim().toLowerCase() === email; });
}

function historico_(planilha) {
  let aba = planilha.getSheetByName(ABA_HISTORICO);
  if (!aba) {
    aba = planilha.insertSheet(ABA_HISTORICO, planilha.getNumSheets());
    aba.getRange('A1:D1').setValues([['quando', 'quem', 'animal', 'o que aconteceu']]).setFontWeight('bold');
    aba.setColumnWidth(2, 220); aba.setColumnWidth(4, 420);
  }
  return aba;
}

function registra_(planilha, quem, animal, texto) { historico_(planilha).appendRow([new Date(), quem, animal, texto]); }

// Sem espaço sobrando e sem virar fórmula
function limpo_(v) { return String(v).replace(/\s+/g, ' ').trim().replace(/^[=+\-@]+/, ''); }
function igual_(v) { return String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function idDaPlanilha_() { return PropertiesService.getScriptProperties().getProperty('planilha'); }
