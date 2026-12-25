// Configuração do site do PATA.
// Cole entre as aspas o link CSV de cada aba da planilha pública.
// (No Google Planilhas: Arquivo > Compartilhar > Publicar na Web > escolha a aba > CSV)
// Com as aspas vazias, o site avisa que a lista está vazia.

// Colunas: nome, especie, sexo, idade, porte, situacao, descricao, foto, link, onde_esta, castrado, vacinado, criancas, caes, gatos
// foto: link do Google Drive (compartilhado com qualquer pessoa com o link) ou fotos/arquivo.jpg
const PLANILHA = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTscf7Si13xQ_VrC7OabWHMY9-6cwkw8oo7ugzSZeHvwA2K5n9BJFMbA9ulGmHEWxto_TVagtCUNklx/pub?gid=1231670769&single=true&output=csv';

// Colunas: evento, inicio, fim, horario, local, descricao (datas em dd/mm/aaaa)
const PLANILHA_DATAS = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTscf7Si13xQ_VrC7OabWHMY9-6cwkw8oo7ugzSZeHvwA2K5n9BJFMbA9ulGmHEWxto_TVagtCUNklx/pub?gid=2054839818&single=true&output=csv';

// Colunas: area, cargo, nome, foto
const PLANILHA_DIRETORIA = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTscf7Si13xQ_VrC7OabWHMY9-6cwkw8oo7ugzSZeHvwA2K5n9BJFMbA9ulGmHEWxto_TVagtCUNklx/pub?gid=1472655916&single=true&output=csv';
