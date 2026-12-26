# Site do PATA

Site da entidade estudantil Proteção, Amparo e Tratamento Animal, da EEL-USP, em Lorena.
No ar em https://pata-eel.github.io

É HTML, CSS e JavaScript puro, sem framework e sem nada para instalar. O GitHub Pages publica sozinho o que está na branch principal.

## Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `index.html` | Textos e estrutura de todas as páginas |
| `config.js` | Links das abas da planilha |
| `css/base.css` | Cores, letras, botões e o que vale para o site inteiro |
| `css/inicio.css` | Seções da página inicial |
| `css/paginas.css` | Partes comuns de lar temporário, apoio e eventos |
| `css/apoio.css`, `css/eventos.css`, `css/rodape.css` | Uma parte do site cada |
| `js/base.js` | Links dos formulários, fotos e leitura da planilha |
| `js/animais.js` | Lista, filtros e Finais felizes |
| `js/eventos.js` | Próximos eventos e calendário |
| `js/equipe.js` | Projetos e áreas da equipe |
| `js/paginas.js` | Troca de página e menu do celular |
| `js/calopsita.js`, `js/bichos.js` | Animações |
| `fotos/`, `arte/` | Fotos e desenhos em giz |
| `planilha/` | Cópia dos scripts que rodam na planilha. Mudar aqui não muda lá: é preciso colar de novo no Apps Script |

A ordem dos `<script>` e dos `<link>` no `index.html` importa: `config.js` e `js/base.js` vêm antes dos outros.

As quatro páginas (início, `#lar`, `#doar` e `#eventos`) estão no mesmo `index.html`. O `js/paginas.js` mostra uma e esconde as outras.

## De onde vêm animais, eventos e diretoria

Formulário interno → Apps Script → planilha do Google → link CSV em `config.js` → site

- O site só lê a planilha. Quem escreve nela são os formulários da equipe.
- Os scripts ficam na própria planilha, em Extensões > Apps Script.
- A primeira linha de cada aba tem os nomes das colunas, e o código procura por eles:
  - Animais: nome, especie, sexo, idade, porte, situacao, descricao, foto, link, onde_esta, castrado, vacinado, criancas, caes, gatos
  - Eventos: evento, inicio, fim, horario, local, descricao (datas em dd/mm/aaaa)
  - Diretoria: area, cargo, nome, foto
- Mudança na planilha demora alguns minutos para aparecer no site.

## Como mudar alguma coisa

- **Animal, evento ou diretoria:** pelo formulário, sem mexer aqui.
- **Um texto:** abra o `index.html` no GitHub, clique no lápis, mude e confirme em **Commit changes**.
- **Algo maior:** crie uma branch e abra um pull request, para outra pessoa conferir antes.

Para testar no computador, rode `python3 -m http.server` na pasta e abra http://localhost:8000.

Se algo quebrar, abra **History** no arquivo e recupere a versão anterior.

## Cuidados

Este repositório é público, e as abas Animais, Eventos e Diretoria também. Nunca coloque aqui senhas ou dados de tutores, adotantes e lares temporários.

## Pendências

- [ ] Confirmar a autorização de uso das fotos
- [ ] Confirmar a autorização da mão do carinho (`arte/mao-carinho.webp`) ou trocá-la
- [ ] Decidir com a gestão o desenho do cachorro
- [ ] Apagar a linha `noindex` do `index.html`, para o site aparecer no Google
