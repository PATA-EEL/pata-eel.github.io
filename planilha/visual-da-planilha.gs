/**
 * Visual da planilha "Site do PATA", com as cores do Caixa de ADM/FIN 2026.
 *
 * Como usar: na planilha, Extensões > Apps Script. Ao lado de "Arquivos", clique em + > Script,
 * dê o nome "visual", cole tudo isto, salve, escolha a função "decorar" e clique em Executar.
 *
 * Só muda aparência, formato de data e fuso, e refaz o texto da aba "Como usar". Não mexe nos animais, eventos, equipe ou histórico.
 * Pode executar de novo quando quiser.
 */

const COR = {
  azul: '#2e62a6', marinho: '#193559', coral: '#f25050', laranja: '#f2b366', rosa: '#f2cfc2', creme: '#fff1e6', branco: '#ffffff'
};
const FONTE = 'Montserrat';

function decorar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  // Horário de Brasília no Histórico e datas no formato brasileiro
  planilha.setSpreadsheetLocale('pt_BR');
  planilha.setSpreadsheetTimeZone('America/Sao_Paulo');

  comoUsar_(planilha);

  tabela_(planilha, 'Animais', COR.coral,
    { nome: 150, especie: 100, sexo: 85, idade: 95, porte: 95, situacao: 135, descricao: 320, foto: 170, link: 170, onde_esta: 215, castrado: 100, vacinado: 130, criancas: 160, caes: 160, gatos: 160 }, true);
  tabela_(planilha, 'Eventos', COR.laranja,
    { evento: 230, inicio: 115, fim: 115, horario: 130, local: 220, descricao: 360 }, true);
  tabela_(planilha, 'Diretoria', COR.rosa, { area: 260, cargo: 170, nome: 200, foto: 300 }, false);
  tabela_(planilha, 'Equipe', COR.azul, { email: 280, nome: 260 }, false);
  tabela_(planilha, 'Histórico', COR.marinho, { quando: 160, quem: 240, animal: 150, 'o que aconteceu': 560 }, false);

  const eventos = planilha.getSheetByName('Eventos');
  if (eventos) eventos.getRange(1, 1, 1, eventos.getLastColumn()).getDisplayValues()[0].forEach(function (t, i) {
    if (t === 'inicio' || t === 'fim') eventos.getRange(2, i + 1, eventos.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy');
  });

  const animais = planilha.getSheetByName('Animais');
  if (animais) destaques_(animais, 'situacao', [
    ['Para adoção', COR.laranja, COR.marinho], ['Reservado', COR.marinho, COR.branco], ['Adotado', COR.azul, COR.branco]
  ], [['onde_esta', 'Precisa de lar temporário', COR.coral, COR.branco]]);

  const historico = planilha.getSheetByName('Histórico');
  if (historico) {
    const area = historico.getRange(2, 4, historico.getMaxRows() - 1, 1);
    historico.setConditionalFormatRules(['NÃO ENTROU', 'RECUSADO', 'IGNORADO'].map(function (t) {
      return SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith(t)
        .setBackground(COR.coral).setFontColor(COR.branco).setRanges([area]).build();
    }));
    historico.getRange(2, 1, historico.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  }
  planilha.setActiveSheet(planilha.getSheetByName('Como usar'));
  Logger.log('Pronto! Volte para a planilha para ver o resultado.');
}

/** Cabeçalho laranja, linhas rosa e creme, fundo azul em volta. A linha 1 fica como está, porque o site lê os títulos dela. */
function tabela_(planilha, nome, corDaAba, larguras, comSobra) {
  const aba = planilha.getSheetByName(nome);
  if (!aba) return;
  const colunas = aba.getLastColumn(), linhas = aba.getMaxRows();
  aba.setHiddenGridlines(true);
  aba.setTabColor(corDaAba);
  aba.setFrozenRows(1);
  if (comSobra) aba.setFrozenColumns(1);

  const tudo = aba.getRange(1, 1, linhas, colunas);
  aba.getBandings().forEach(function (b) { b.remove(); });
  tudo.setBackground(null);
  tudo.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
    .setHeaderRowColor(COR.laranja).setFirstRowColor(COR.creme).setSecondRowColor(COR.rosa);
  tudo.setFontFamily(FONTE).setFontSize(11).setFontColor(COR.marinho).setVerticalAlignment('middle').setHorizontalAlignment('center')
    .setBorder(true, true, true, true, true, true, COR.marinho, SpreadsheetApp.BorderStyle.SOLID)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
  aba.getRange(1, 1, 1, colunas).setFontWeight('bold').setFontSize(12);
  if (linhas > 1) aba.getRange(2, 1, linhas - 1, 1).setFontWeight(nome === 'Histórico' ? 'normal' : 'bold');
  aba.setRowHeight(1, 42);

  const titulos = aba.getRange(1, 1, 1, colunas).getDisplayValues()[0];
  titulos.forEach(function (t, i) {
    const chave = t.trim().toLowerCase();
    if (larguras[chave]) aba.setColumnWidth(i + 1, larguras[chave]);
    if (linhas < 2) return;
    const coluna = aba.getRange(2, i + 1, linhas - 1, 1);
    if (['descricao', 'o que aconteceu', 'email', 'quem', 'local'].indexOf(chave) >= 0) coluna.setHorizontalAlignment('left');
    if (chave === 'foto' || chave === 'link') coluna.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP).setFontSize(9).setHorizontalAlignment('left');
  });

  // Fundo azul à direita, como no Caixa
  const total = aba.getMaxColumns();
  if (total > colunas) aba.getRange(1, colunas + 1, linhas, total - colunas).setBackground(COR.azul);
}

function destaques_(aba, coluna, situacoes, outros) {
  const titulos = aba.getRange(1, 1, 1, aba.getLastColumn()).getDisplayValues()[0], regras = [];
  const regra = function (titulo, texto, fundo, letra) {
    const n = titulos.indexOf(titulo) + 1;
    if (n) regras.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(texto).setBackground(fundo).setFontColor(letra).setBold(true)
      .setRanges([aba.getRange(2, n, aba.getMaxRows() - 1, 1)]).build());
  };
  situacoes.forEach(function (s) { regra(coluna, s[0], s[1], s[2]); });
  outros.forEach(function (o) { regra(o[0], o[1], o[2], o[3]); });
  aba.setConditionalFormatRules(regras);
}

function comoUsar_(planilha) {
  const nome = 'Como usar';
  const aba = planilha.getSheetByName(nome) || planilha.insertSheet(nome, 0);
  const botoes = [];
  [['formulario', 'Abrir o formulário de animais'], ['formularioEventos', 'Abrir o formulário de eventos'], ['formularioDiretoria', 'Abrir o formulário da diretoria']].forEach(function (f) {
    const id = PropertiesService.getScriptProperties().getProperty(f[0]);
    try { if (id) botoes.push([f[1], FormApp.openById(id).getPublishedUrl()]); } catch (e) { /* sem formulário: o botão não aparece */ }
  });

  const blocos = [
    ['Animais', [
      ['Animal novo', 'Abra o formulário de animais, preencha o que souber e anexe a foto. A linha aparece sozinha na aba Animais.'],
      ['Mudou alguma coisa', 'Use o mesmo formulário: escreva o nome igual ao do site e preencha só o que mudou.'],
      ['Tirar do site', 'Na aba Animais, clique com o botão direito no número da linha e escolha Excluir linha.']]],
    ['O que é cada situação', [
      ['Para adoção', 'Está disponível. O site mostra o botão "Quero adotar".'],
      ['Reservado', 'Já tem alguém em processo de adoção. O botão some.'],
      ['Adotado', 'Sai da lista e vai para "Finais felizes", se tiver foto. Escreva uma descrição nova.'],
      ['Precisa de lar temporário', 'Marque em "Onde está agora". O site mostra também o botão "Quero acolher".']]],
    ['Eventos', [
      ['Novo, mudou ou cancelou', 'Use o formulário de eventos. Para mudar, escreva o mesmo nome e preencha só o que mudou.'],
      ['Mais de um dia', 'Preencha também a data de fim. Nos eventos de um dia, deixe vazia.'],
      ['Evento que passou', 'Some sozinho dos próximos eventos. Não precisa apagar.']]],
    ['Diretoria', [
      ['Troca de gestão', 'Quem entra preenche o formulário da diretoria. Ao escolher a mesma área, substitui quem saiu.'],
      ['Sair do site', 'Preencha de novo e escolha "Não autorizo".']]],
    ['Quem pode cadastrar', [
      ['Aba Equipe', 'Só os e-mails dessa lista conseguem usar os formulários. Atualize na troca de gestão.'],
      ['Aba Histórico', 'Mostra quem enviou o quê. Se algo não apareceu no site, o motivo está lá.']]],
    ['Cuidados', [
      ['O site é público', 'O que está em Animais, Eventos e Diretoria pode ser visto por qualquer pessoa. Não escreva nome, telefone ou endereço de tutores, de lares temporários ou de quem denunciou.'],
      ['Não mude a primeira linha', 'O site procura esses títulos nas abas Animais, Eventos e Diretoria.'],
      ['Demora alguns minutos', 'Se não aparecer no site, recarregue a página com Ctrl + F5.']]]
  ];

  // Limpa só esta aba e monta de novo
  aba.getRange(1, 1, aba.getMaxRows(), aba.getMaxColumns()).breakApart();
  aba.clear();
  let linhas = 6 + botoes.length * 2;
  blocos.forEach(function (b) { linhas += b[1].length + 2; });
  if (aba.getMaxRows() < linhas + 3) aba.insertRowsAfter(aba.getMaxRows(), linhas + 3 - aba.getMaxRows());
  if (aba.getMaxColumns() < 4) aba.insertColumnsAfter(aba.getMaxColumns(), 4 - aba.getMaxColumns());
  aba.setHiddenGridlines(true);
  aba.setTabColor(COR.coral);
  aba.getRange(1, 1, aba.getMaxRows(), aba.getMaxColumns()).setBackground(COR.azul).setFontFamily(FONTE).setFontColor(COR.marinho).setVerticalAlignment('middle');
  aba.setColumnWidth(1, 28); aba.setColumnWidth(2, 260); aba.setColumnWidth(3, 680); aba.setColumnWidth(4, 28);

  aba.setRowHeight(1, 18);
  aba.setRowHeight(2, 84);
  aba.getRange(2, 2, 1, 2).setBackground(COR.coral);
  aba.getRange(2, 2).setFormula('=IMAGE("https://pata-eel.github.io/logo-menu-branca.png")');
  aba.getRange(2, 3).setValue('Planilha do site do PATA').setFontColor(COR.branco).setFontWeight('bold').setFontSize(22);
  aba.getRange(3, 2, 1, 2).merge().setBackground(COR.marinho).setFontColor(COR.branco).setFontWeight('bold').setFontSize(11)
    .setHorizontalAlignment('center').setValue('O que está em Animais, Eventos e Diretoria aparece em pata-eel.github.io');
  aba.setRowHeight(3, 32);
  aba.setRowHeight(4, 18);

  let l = 5;
  botoes.forEach(function (b) {
    aba.getRange(l, 2, 1, 2).merge().setBackground(COR.laranja).setHorizontalAlignment('center').setRichTextValue(
      SpreadsheetApp.newRichTextValue().setText(b[0]).setLinkUrl(b[1])
        .setTextStyle(SpreadsheetApp.newTextStyle().setForegroundColor(COR.marinho).setBold(true).setFontSize(14).setFontFamily(FONTE).setUnderline(true).build()).build());
    aba.setRowHeight(l, 46);
    aba.setRowHeight(l + 1, 18);
    l += 2;
  });
  blocos.forEach(function (b) {
    aba.getRange(l, 2, 1, 2).merge().setValue(b[0]).setBackground(COR.marinho).setFontColor(COR.branco).setFontWeight('bold').setFontSize(13).setHorizontalAlignment('center');
    aba.setRowHeight(l, 34);
    aba.getRange(l + 1, 2, b[1].length, 2).setValues(b[1]).setFontSize(11).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
      .setBorder(true, true, true, true, true, true, COR.marinho, SpreadsheetApp.BorderStyle.SOLID);
    b[1].forEach(function (_, i) {
      aba.getRange(l + 1 + i, 2, 1, 2).setBackground(i % 2 ? COR.rosa : COR.creme);
      aba.setRowHeight(l + 1 + i, 44);
    });
    aba.getRange(l + 1, 2, b[1].length, 1).setFontWeight('bold').setHorizontalAlignment('center');
    l += b[1].length + 1;
    aba.setRowHeight(l, 18);
    l++;
  });
}
