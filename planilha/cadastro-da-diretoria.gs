/**
 * Formulário da diretoria do site do PATA: nome, cargo e foto de quem está na gestão.
 *
 * Como usar: na planilha "Site do PATA", Extensões > Apps Script. Ao lado de "Arquivos", clique em + > Script,
 * dê o nome "diretoria", cole tudo isto, salve, escolha a função "instalarDiretoria" e clique em Executar.
 *
 * Precisa do arquivo do cadastro de animais no mesmo projeto: usa a mesma aba Equipe e o mesmo Histórico.
 * Na troca de gestão, quem entra preenche a mesma área e substitui quem saiu.
 * Atualizar: cole por cima do código antigo e execute instalarDiretoria de novo. O formulário e a foto continuam.
 */

const ABA_DIRETORIA = 'Diretoria';
const PRESIDENCIA = { 'Presidente': 'Presidente', 'Vice-presidente': 'Vice-presidente' };
const AREAS_PATA = ['Presidente', 'Vice-presidente', 'Gestão de Patinhas', 'Eventos', 'Marketing', 'Captação de Recursos', 'Administrativo e Financeiro', 'Gestão de Pessoas'];
const AUTORIZA = { sim: 'Sim, autorizo', nao: 'Não autorizo, ou quero tirar meus dados do site' };
const PERGUNTAS_DIRETORIA = { 'Área': 'area', 'Nome ou apelido': 'nome', 'Você autoriza o PATA a mostrar seu nome e sua foto no site?': 'autoriza' };

function instalarDiretoria() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const memoria = PropertiesService.getScriptProperties();
  memoria.setProperty('planilha', planilha.getId());

  let aba = planilha.getSheetByName(ABA_DIRETORIA);
  if (!aba) {
    const eventos = planilha.getSheetByName('Eventos');
    aba = planilha.insertSheet(ABA_DIRETORIA, eventos ? eventos.getIndex() : planilha.getNumSheets());
    aba.getRange(1, 1, 1, 4).setValues([['area', 'cargo', 'nome', 'foto']]).setFontWeight('bold');
    if (aba.getMaxRows() > 40) aba.deleteRows(41, aba.getMaxRows() - 40);
  }

  // Só a Presidência tem cargo. Nas outras áreas, quem está lá é da diretoria
  const usada = aba.getRange(2, 2, aba.getMaxRows() - 1, 1);
  usada.getDisplayValues().forEach(function (l, i) { if (/diretor/i.test(l[0])) aba.getRange(i + 2, 2).clearContent(); });

  let form;
  if (memoria.getProperty('formularioDiretoria')) {
    form = FormApp.openById(memoria.getProperty('formularioDiretoria'));
    // Versão antiga perguntava o cargo. Agora a área basta
    form.getItems().forEach(function (item) {
      const titulo = item.getTitle().trim();
      if (titulo === 'Cargo') form.deleteItem(item);
      if (titulo === 'Área') item.asMultipleChoiceItem().setChoiceValues(AREAS_PATA);
    });
  } else {
    form = FormApp.create('PATA | Diretoria no site');
    memoria.setProperty('formularioDiretoria', form.getId());
    form.setDescription(
      'Preencha para aparecer na seção "Quem faz o PATA acontecer" do site.\n\n' +
      'Seu nome e sua foto ficam públicos em pata-eel.github.io. Use só o primeiro nome ou o apelido.\n' +
      'Para trocar a foto, preencha de novo. Para sair do site, escolha a opção de não autorizar.');
    form.setCollectEmail(true);
    form.setAllowResponseEdits(false);
    try { form.setPublished(true); } catch (e) { /* versões antigas já nascem publicadas */ }
    form.setConfirmationMessage('Recebido! Em até 10 minutos aparece no site. Se não aparecer, veja a aba Histórico da planilha.');

    form.addMultipleChoiceItem().setTitle('Área').setChoiceValues(AREAS_PATA).setRequired(true);
    form.addTextItem().setTitle('Nome ou apelido').setRequired(true).setHelpText('Do jeito que deve aparecer no site. Sem sobrenome.');
    form.addMultipleChoiceItem().setTitle('Você autoriza o PATA a mostrar seu nome e sua foto no site?').setChoiceValues([AUTORIZA.sim, AUTORIZA.nao]).setRequired(true);

    ScriptApp.newTrigger('aoEnviarDiretoria').forForm(form).onFormSubmit().create();
  }

  if (typeof decorar === 'function') decorar();
  Logger.log('Pronto!' +
    '\n\n1) ABRA PARA INCLUIR A PERGUNTA DA FOTO E DEIXAR OS E-MAILS EM "VERIFICADO":\n' + form.getEditUrl() +
    '\n\n2) LINK PARA A DIRETORIA PREENCHER:\n' + form.getPublishedUrl() +
    '\n\n3) FALTA PUBLICAR A ABA "' + ABA_DIRETORIA + '": Arquivo > Compartilhar > Publicar na web, escolha a aba e o formato .csv.');
}

/** Roda sozinha a cada envio do formulário da diretoria. */
function aoEnviarDiretoria(e) {
  const trava = LockService.getScriptLock();
  trava.waitLock(30000);
  const planilha = SpreadsheetApp.openById(idDaPlanilha_());
  const quem = String(e.response.getRespondentEmail() || '').trim().toLowerCase();
  let nome = '';
  try {
    const d = {}, fotos = [];
    e.response.getItemResponses().forEach(function (r) {
      const item = r.getItem(), valor = r.getResponse();
      if (String(item.getType()) === 'FILE_UPLOAD') { [].concat(valor || []).forEach(function (id) { if (id) fotos.push(id); }); return; }
      const campo = PERGUNTAS_DIRETORIA[item.getTitle().trim()];
      if (campo && valor) d[campo] = limpo_(valor);
    });
    nome = d.nome || '';
    if (!autorizado_(planilha, quem)) { registra_(planilha, quem, nome, 'RECUSADO: e-mail fora da aba Equipe'); return; }
    if (!d.area || !d.nome) { registra_(planilha, quem, nome, 'IGNORADO: faltou a área ou o nome'); return; }
    d.cargo = PRESIDENCIA[d.area] || '';
    if (d.cargo) d.area = 'Presidência';
    const onde = d.cargo || d.area;

    const aba = planilha.getSheetByName(ABA_DIRETORIA), col = colunas_(aba);
    const linhas = aba.getRange(2, 1, aba.getMaxRows() - 1, aba.getLastColumn()).getDisplayValues();
    // Uma pessoa por área: quem entra substitui quem saiu
    const chave = function (area, cargo) { return igual_(area) + '|' + igual_(cargo).replace(/.*diretora?$/, ''); };
    let i = linhas.map(function (l) { return chave(l[col.area - 1], l[col.cargo - 1]); }).indexOf(chave(d.area, d.cargo));
    const antes = i < 0 ? '' : linhas[i][col.nome - 1];

    if (d.autoriza !== AUTORIZA.sim) {
      if (i >= 0 && igual_(antes) === igual_(d.nome)) {
        fechaFoto_(linhas[i][col.foto - 1]);
        aba.getRange(i + 2, 1, 1, aba.getLastColumn()).clearContent();
        registra_(planilha, quem, nome, 'Saiu do site: ' + onde);
      } else registra_(planilha, quem, nome, 'Não autorizou aparecer no site');
      return;
    }

    let foto = '', aviso = '';
    if (fotos.length) {
      const arquivo = DriveApp.getFileById(fotos[0]);
      if (!/^image\//.test(arquivo.getMimeType())) aviso = ' (o arquivo enviado não é uma imagem)';
      else {
        try {
          arquivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          foto = 'https://drive.google.com/file/d/' + arquivo.getId() + '/view';
        } catch (erro) { aviso = ' (a conta não deixou liberar a foto: ' + erro.message + ')'; }
      }
    }
    if (i < 0) {
      i = linhas.map(function (l) { return l.join('').trim(); }).indexOf('');
      if (i < 0) { aba.insertRowAfter(aba.getMaxRows()); i = linhas.length; }
    }
    // Mesma pessoa sem foto nova: mantém a foto. Pessoa nova: não herda a foto de quem saiu.
    if (!foto && igual_(antes) === igual_(d.nome) && antes) foto = linhas[i][col.foto - 1];
    const fotoAntiga = linhas[i] ? linhas[i][col.foto - 1] : '';
    if (fotoAntiga && fotoAntiga !== foto) fechaFoto_(fotoAntiga);
    aba.getRange(i + 2, col.area).setValue(d.area);
    aba.getRange(i + 2, col.cargo).setValue(d.cargo);
    aba.getRange(i + 2, col.nome).setValue(d.nome);
    aba.getRange(i + 2, col.foto).setValue(foto);
    registra_(planilha, quem, nome, 'Diretoria: ' + onde + (antes && igual_(antes) !== igual_(d.nome) ? ', no lugar de ' + antes : '') + '. Autorizou nome e foto' + aviso);
  } catch (erro) {
    registra_(planilha, quem, nome, 'NÃO ENTROU: ' + erro.message);
  } finally {
    SpreadsheetApp.flush();
    trava.releaseLock();
  }
}

/** Quem sai do site, ou troca de foto, deixa de ter a foto antiga aberta no Drive. */
function fechaFoto_(link) {
  const m = /\/d\/([\w-]+)/.exec(link || '');
  if (!m) return;
  try { DriveApp.getFileById(m[1]).setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.EDIT); } catch (e) { /* arquivo já apagado ou de outra conta */ }
}
