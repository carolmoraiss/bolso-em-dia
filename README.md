<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/tostao-escuro.gif">
  <img src="docs/tostao-claro.gif" width="200" alt="Tostão, o porquinho mascote do Bolso em Dia, acenando">
</picture>

<h1>Bolso em Dia</h1>

<p><b>Suas finanças inteiras num arquivo HTML só.</b><br>
Salário, contas, cartão, gastos do ano, porquinhos que rendem e as besteirinhas do dia a dia,<br>
no navegador ou sincronizado na sua planilha do Google.</p>

<p>
  <a href="https://github.com/carolmoraiss/bolso-em-dia/releases/latest"><img alt="Versão" src="https://img.shields.io/github/v/release/carolmoraiss/bolso-em-dia?label=vers%C3%A3o&color=0b5a50"></a>
  <a href="https://github.com/carolmoraiss/bolso-em-dia/actions/workflows/pages.yml"><img alt="Publicação" src="https://github.com/carolmoraiss/bolso-em-dia/actions/workflows/pages.yml/badge.svg"></a>
  <img alt="Zero dependências na página" src="https://img.shields.io/badge/depend%C3%AAncias%20na%20p%C3%A1gina-0-0b5a50">
  <img alt="HTML, CSS e JavaScript puros" src="https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-puros-f7df1e?logo=javascript&logoColor=black">
  <img alt="Google Apps Script" src="https://img.shields.io/badge/Google%20Apps%20Script-V8-4285F4?logo=google&logoColor=white">
  <img alt="Backup com AES-256-GCM" src="https://img.shields.io/badge/backup-AES--256--GCM-6a4ce2">
</p>

<p>
  <a href="https://carolmoraiss.github.io/bolso-em-dia/"><b>Abrir o Bolso em Dia →</b></a>
  &nbsp;·&nbsp; <a href="#-no-google-sincronizado">Instalar no Google</a>
  &nbsp;·&nbsp; <a href="https://github.com/carolmoraiss/bolso-em-dia/releases">Novidades</a>
  &nbsp;·&nbsp; <a href="#-segurança">Segurança</a>
</p>

</div>

<p align="center">
  <img src="docs/visao-geral.png" alt="Visão geral no computador: salário, quanto fica livre, quanto dá para guardar, recado do Tostão, para onde vai o dinheiro e o dinheiro extra do mês" width="62%">
  <img src="docs/celular.png" alt="A mesma tela no celular, no tema escuro, com a navegação inferior" width="17%">
  <img src="docs/porquinhos.png" alt="Um porquinho no celular: progresso, meta, a marcação de guardei neste mês, onde o dinheiro está e quanto rende por mês" width="17%">
</p>
<p align="center"><sub>Capturas com dados fictícios, geradas a partir do próprio app.</sub></p>

## ✨ Por que o Bolso em Dia

| | |
|---|---|
| 🔒 **Seus dados são seus** | Sem servidor nosso e sem cadastro. Os dados ficam no seu navegador ou na **sua** planilha do Google, e nada é enviado para mais ninguém. |
| ⚡ **Um HTML só, zero dependências** | HTML, CSS e JavaScript puros. Abre até sem internet, e não há biblioteca de terceiros para atualizar dentro da página. |
| ☁️ **Google quando você quiser** | O mesmo app vira um app da Web do Google Apps Script, com acesso **Somente eu**, e sincroniza computador e celular pela planilha. |
| 🐷 **Um porquinho que fala com você** | O Tostão olha os números do mês e dá o recado mais importante, sem inteligência artificial e sem mandar nada para fora. |

## 🧭 O que dá para fazer

| | |
|---|---|
| 📊 **Ver o mês de uma vez** | Quanto entra, quanto já está comprometido, quanto fica livre e quanto dá para guardar sem apertar, sempre com uma margem para imprevistos. O card principal fica verde, âmbar ou vermelho conforme o mês fecha. |
| 💰 **Dinheiro extra** | Rodou de app, fez um freela, vendeu alguma coisa, ganhou um presente ou caiu o 13º? Anote na Visão geral. O valor soma ao salário **só no mês em que entrou**, entra inteiro no que dá para gastar e guardar, e fica no histórico quando o mês fecha. A margem para imprevistos continua calculada sobre o salário, porque é ele que se repete. |
| 🧾 **Contas e parcelas** | Contas fixas, assinaturas e empréstimos, com quantas parcelas faltam e o mês em que cada uma termina. |
| 💳 **Cartão de crédito** | Compras parceladas, limite usado, as faturas dos próximos meses e o **dia em que a fatura fecha**. Com ele preenchido, o mês do Bolso vira no fechamento da fatura, e não no fim do calendário. |
| 📄 **Fatura do cartão em CSV** | Baixe o CSV da fatura no app do banco e traga para o Cartão. O Bolso lê a data, o valor e a parcela de cada linha, limpa a praça do estabelecimento (`.FORTALEZA  BRA`), separa `PARC02/05` em "faltam 4 de 5", deixa o pagamento da fatura de fora e mostra tudo numa tela de conferência antes de lançar. **Importar o mesmo mês duas vezes não duplica**: cada compra ganha uma impressão digital, então o que já entrou é reconhecido, a parcela do mês seguinte atualiza a mesma compra e o que você digitou à mão é completado em vez de repetido. |
| 🏦 **Qualquer banco, sem perfil fixo** | Não existe lista de bancos suportados, porque nenhum deles documenta o formato e todos mudam sem avisar. Em vez disso o Bolso **descobre o arquivo**: acha o cabeçalho mesmo com preâmbulo em cima, escolhe o separador pela consistência das linhas (`;`, `,`, tabulação ou `|`), distingue `1.234,56` de `1,234.56` e `31/12/2026` de `2026-12-31` olhando a coluna inteira, não confunde **Saldo** com **Valor** e entende a parcela escrita de vários jeitos (`PARC02/05`, `Parcela 2/5`, `(2/5)`). Se ainda assim eu errar uma coluna, **você corrige num seletor** em "Como eu li o arquivo" e a lista se refaz na hora. |
| 🚗 **Gastos do ano** | IPVA, licenciamento e seguros, à vista ou parcelados. Os à vista são divididos pelos meses até o vencimento. A caixa **Descontar do saldo** tira do mês um gasto que você já separou por fora. |
| 🐖 **Porquinhos que rendem** | Metas com ou sem prazo, com o quanto guardar por mês e um aviso quando o ritmo não chega a tempo. Cada porquinho mostra **onde o dinheiro está** (banco ou corretora), **em qual aplicação** (poupança, CDB, LCI/LCA, Tesouro Selic, Prefixado ou IPCA+, caixinha ou fundo) e **quanto rende** por mês e em 12 meses. Cada mês tem a marcação **guardei ou não**: desmarcar devolve o valor ao saldo do mês, o porquinho não recebe o depósito no fechamento e o Bolso mostra o que isso faz com a meta, em vez de recalcular tudo calado. |
| 🏦 **Taxas do Banco Central** | O CDI e o IPCA usados no rendimento vêm da API pública do Banco Central, uma vez por mês, sem levar nenhum dado seu. Dá para digitar outro valor. |
| 📉 **Dívidas, score e negativados** | Uma aba só para o que você deve: as parcelas em aberto de contas e cartão, com o total que ainda falta pagar, mais um lugar para anotar o score que **você** consultou, com a data, e as dívidas que estão negativadas. O Tostão lembra de consultar de novo quando passam 3 meses. O que está negativado **não entra na conta do mês**: não é uma conta que vence todo mês, então fica à parte, só para você ver o tamanho e negociar. O Bolso **não consulta Serasa nem birô nenhum** — não existe API gratuita para isso, e dar a sua senha do Serasa a um app seria o oposto do que este projeto faz. |
| 🍟 **Besteiras** | Um teto mensal para os gastos pequenos, com anotação rápida pelo botão **Anotar**. |
| 🧱 **FGTS** | Depósito do mês, 13º, adicional de férias e rendimento de 3% ao ano mais a TR, com o saldo atualizado a cada mês fechado e uma estimativa para 3 anos. |
| 📅 **Fechar o mês** | Avança para o mês seguinte: desconta as parcelas, registra o que foi quitado, enche os porquinhos e, se você quiser, soma o rendimento estimado. Os próximos 12 meses aparecem projetados. |
| 🖨️ **Relatório** | Uma folha pronta para imprimir ou salvar em PDF, só com as seções que você escolher. |
| 📥 **Importar de qualquer lugar** | Backup em `.json` (com ou sem senha) ou a própria planilha do Google baixada em `.xlsx`, com comparação antes de substituir e "Desfazer" logo depois. |
| 📱 **Feito para o celular** | Navegação inferior, blocos que abrem quando você precisa, tema claro e escuro e animações que respeitam a opção "Reduzir movimento" do sistema. |

## 🐷 Conheça o Tostão

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/humores-escuro.gif">
    <img src="docs/humores-claro.gif" width="100%" alt="Os seis humores do Tostão: feliz, acenando, festa, preocupado, triste e dormindo">
  </picture>
</p>

O Tostão segue regras simples escritas no próprio código. A cada mudança, ele olha os números do mês e mostra o recado mais importante, e os outros ficam em **Mais recados**. O humor muda junto: festa quando uma dívida acaba, preocupado quando falta preencher algo, triste quando o mês não fecha.

| Quando | O que ele diz |
|---|---|
| O dinheiro não fecha o mês | "Você, Ana, está se passando esse mês: faltam R$ 120,00 para fechar a conta. Poupe money, bicha!" |
| As besteiras passaram do teto | quanto passou, com um atalho para a aba Besteiras |
| Um porquinho não vai chegar a tempo | quanto você guarda hoje e quanto precisaria guardar por mês |
| Um gasto anual está sem valor ou sem mês | "Você esqueceu de informar o mês de vencimento de Licenciamento." |
| O FGTS está ligado, mas sem o salário bruto | pede o bruto para o depósito ficar exato |
| É a última parcela de algo | comemora e diz quanto sobra a partir do mês seguinte |
| A fatura do cartão vai diminuir | o valor da próxima fatura e quanto ela diminui |
| Uma semana sem anotar besteira | pergunta se você não esqueceu de alguma |
| Muito tempo sem backup (no modo arquivo) | sugere exportar uma cópia |
| O mês foi fechado no azul | "Você, Ana, economizou bastante em outubro, parabéns!" |

## 🧩 Como as peças conversam

```mermaid
flowchart LR
  subgraph nav["📱 Seu navegador"]
    P["Bolso em Dia<br/>um HTML só"]
    L[("Armazenamento<br/>do navegador")]
  end
  subgraph g["☁️ Sua conta Google"]
    A["Apps Script<br/>Code.gs"]
    S[("Planilha<br/>Bolso em Dia")]
  end
  GH["GitHub Pages"] -->|"serve a página"| P
  P <--> L
  P <-->|"google.script.run<br/>acesso Somente eu"| A
  A <--> S
  P -.->|"1× por mês, sem dados seus"| BCB["API do Banco Central<br/>CDI e IPCA"]
```

Há três jeitos de usar, todos com as mesmas telas. A diferença é onde os dados ficam guardados.

| | 🔗 Pelo link | 📄 Arquivo baixado | ☁️ Google Apps Script |
|---|---|---|---|
| Onde ficam os dados | no navegador em que você abriu | no navegador em que você abriu | numa planilha do Google Sheets da sua conta, com uma cópia no aparelho |
| Computador e celular juntos | não; o backup leva os dados de um para o outro | não; o backup leva os dados de um para o outro | sim, pelo mesmo link |
| Sem internet | precisa de internet para abrir | funciona | precisa para abrir; o que mudar sem conexão é enviado depois |
| Precisa de conta | não | não | conta Google |
| Instalação | nenhuma | nenhuma | uma vez, uns 10 minutos |

Para escolher ou trocar, use o botão **Onde salvar**, que fica embaixo do nome **Bolso em Dia** no topo, em **⋯ › Onde salvar** e na aba **Perfil**. Ele leva os dados de um lugar para o outro (veja [Trocar entre este aparelho e o Google](#-trocar-entre-este-aparelho-e-o-google)).

No primeiro acesso, o Tostão pergunta só o seu nome e o salário. Depois disso, o guia **Primeiros passos** mostra o que falta preencher (contas, cartão, gastos do ano, um porquinho e o teto de besteiras) e some quando tudo está pronto.

## 🚀 Como usar

### 🔗 Pelo link (o mais fácil)

1. Abra **<https://carolmoraiss.github.io/bolso-em-dia/>** no computador ou no celular.
2. No celular, use **Adicionar à tela inicial** (no Safari, pelo botão Compartilhar; no Chrome, pelo menu ⋮) para abrir como um aplicativo.

Os dados ficam só no navegador daquele aparelho. Limpar os dados do navegador apaga tudo, então exporte um backup de vez em quando em **⋯ › Exportar backup**; se passar de 30 dias sem backup, o Tostão lembra. Para levar os dados a outro aparelho, exporte num e use **⋯ › Importar backup** no outro. O importador também aceita a planilha do Bolso em Dia baixada do Google Sheets em `.xlsx` (**Arquivo › Fazer download › Microsoft Excel**), o que serve para trazer os dados de outra conta Google.

### 📄 Arquivo baixado

1. Baixe o `bolso-em-dia.html` da [última versão publicada](https://github.com/carolmoraiss/bolso-em-dia/releases/latest) ou gere o arquivo com `python3 montar.py` (ele fica em `dist/bolso-em-dia.html`).
2. Abra o arquivo no navegador do computador. Funciona até sem internet.

No celular, prefira o link: o iPhone abre arquivos HTML só numa pré-visualização, e o Chrome do Android bloqueia arquivos locais.

### ☁️ No Google, sincronizado

A página roda como app da Web no Google Apps Script, com acesso **Somente eu**, e grava tudo numa planilha chamada **Bolso em Dia** criada na sua conta.

**Pelo terminal** (precisa de Node.js e Python 3):

1. Ligue a **API do Google Apps Script** em <https://script.google.com/home/usersettings>.
2. Entre com a sua conta Google (o navegador vai abrir). O `npm ci` instala o `clasp` com todas as dependências travadas em `ferramentas/clasp/package-lock.json`:
   ```bash
   npm ci --prefix ferramentas/clasp
   ferramentas/clasp/node_modules/.bin/clasp login
   ```
3. Rode o instalador. Ele cria a planilha, envia o código, publica o app e mostra o link:
   ```bash
   ./instalar.sh
   ```
4. Abra o link. Na primeira vez, o Google pede autorização: **Revisar permissões › sua conta › Avançado › Acessar Bolso em Dia › Permitir**.

Para publicar uma versão nova mantendo o mesmo link, rode `./atualizar.sh`. Se você guardou mais de uma conta no `clasp` (`clasp login --user nome`), escolha qual usar com `CLASP_USUARIO=nome ./atualizar.sh`.

<details>
<summary><b>Pelo navegador</b>, sem instalar nada no computador</summary>

1. Abra <https://sheets.new> e dê o nome **Bolso em Dia** para a planilha.
2. No menu da planilha, abra **Extensões › Apps Script**.
3. No arquivo `Código.gs`, apague tudo e cole o conteúdo de [`Code.gs`](Code.gs).
4. Clique no **+** ao lado de "Arquivos", escolha **HTML**, dê o nome **`Index`** (sem `.html`) e cole o conteúdo de `Index.html`. O arquivo está na [última versão publicada](https://github.com/carolmoraiss/bolso-em-dia/releases/latest), ou em `dist/Index.html` depois de rodar `python3 montar.py`.
5. Em **Configurações do projeto** (ícone de engrenagem), marque **Mostrar o arquivo de manifesto "appsscript.json" no editor**. Volte ao editor e troque o conteúdo desse arquivo pelo de [`appsscript.json`](appsscript.json). Isso limita o script a duas permissões e acerta o fuso horário.
6. Salve e vá em **Implantar › Nova implantação**. Na engrenagem ao lado de "Selecionar tipo", escolha **App da Web** e configure:
   - Executar como: **Eu**
   - Quem pode acessar: **Somente eu**
7. Clique em **Implantar › Autorizar acesso** e escolha sua conta. O Google avisa que não verificou o app: clique em **Avançado › Acessar Bolso em Dia (não seguro)**. O aviso aparece porque o script é seu e roda só na sua conta.
8. Copie o **URL do app da Web** (termina em `/exec`) e abra no computador e no celular.

Para atualizar depois: cole os arquivos novos nos mesmos lugares e vá em **Implantar › Gerenciar implantações › lápis › Versão: Nova versão › Implantar**. O link continua o mesmo.

</details>

### 🔁 Trocar entre este aparelho e o Google

A página do link e o arquivo guardam os dados no navegador; a versão do Google guarda na planilha. Uma não grava direto na outra, porque isso exigiria um login Google próprio na página. O botão **Onde salvar** faz a ponte:

- **Do aparelho para o Google:** escolha **Na minha planilha do Google** e cole o link do seu Bolso em Dia no Google (o que termina em `/exec`). A página pede uma senha, baixa um arquivo protegido com os seus dados e oferece **Abrir no Google**. Lá, use **⋯ › Importar backup**, escolha o arquivo e digite a mesma senha.
- **Do Google para o aparelho:** na versão do Google, escolha **Neste aparelho**. A página baixa o arquivo protegido e oferece abrir a versão sem conta, onde você toca em **Tenho um backup**.
- **Quem já usa pelo Google** e abre o link pela primeira vez pode tocar em **Já uso o Bolso em Dia pelo Google**, na tela de boas-vindas.

Antes de substituir qualquer coisa, a importação mostra o que existe em cada lado (salário, contas, compras no cartão, porquinhos e mês de referência) e pergunta qual manter. Logo depois, ainda dá para desfazer. Dá para baixar sem senha; nesse caso, apague o arquivo depois de importar.

<details>
<summary><b>Como os dados são salvos no Google</b></summary>

- Cada alteração vai para a planilha alguns segundos depois. O status aparece embaixo do nome **Bolso em Dia**; toque nele para salvar ou buscar na hora.
- Sem internet, a alteração fica guardada no aparelho e é enviada quando a conexão volta.
- Cada gravação ganha um número de versão. Se outro aparelho, ou uma edição direto na planilha, mudou algo antes, a página pergunta qual versão manter em vez de sobrescrever.
- Dá para editar direto na planilha, desde que a ordem das colunas e o nome das abas continuem iguais. Colunas novas entram sempre no fim, e uma planilha antiga ganha o cabeçalho que falta no próximo salvamento.

| Aba | O que tem |
|---|---|
| Contas | contas do mês, assinaturas e empréstimos |
| Cartão | valor da parcela, parcela atual, total e, quando a compra veio de uma fatura em CSV, a impressão digital que evita a duplicação numa próxima importação |
| Anuais | IPVA, licenciamento e outros, à vista ou parcelados, e se descontam do saldo do mês |
| Porquinhos | meta, quanto já foi guardado, prazo, quanto guardar por mês, onde está, aplicação, taxa e os meses em que você marcou que não guardou |
| Besteiras | todas as anotações, cada uma com o seu mês |
| Meses | uma linha por mês fechado: salário, dinheiro extra, contas, porquinhos, besteiras e quanto ficou livre |
| Quitadas | o que terminou de ser pago e em que mês |
| Negativadas | dívidas negativadas: o que é, quanto está em aberto e desde quando |
| Dinheiro extra | o que entrou além do salário, com o valor e o mês em que entrou |
| Importações | as últimas 30 importações de fatura, com o que cada uma mexeu, para o "Desfazer" saber ao que voltar |
| Config | nome, mês de referência, salário, margem, teto, fechamento da fatura, taxas de referência, score consultado, FGTS e controle de versão |

</details>

## 🧮 Como as contas são feitas

<details>
<summary><b>Rendimento dos porquinhos</b></summary>

A taxa usa a unidade de cada aplicação: **% do CDI** no CDB pós, na LCI/LCA, no Tesouro Selic, na caixinha e no fundo DI; **% ao ano** no prefixado; e **IPCA + % ao ano** no IPCA+. A **poupança** segue a regra oficial: 0,5% ao mês mais a TR quando a Selic passa de 8,5%, ou 70% da Selic mais a TR quando fica abaixo.

A taxa anual vira mensal por juros compostos, e o rendimento do mês é o saldo guardado vezes essa taxa. É uma estimativa: o valor aparece **antes do IR** no CDB e no Tesouro, porque a alíquota depende do prazo de cada aplicação, e como **isento** na LCI/LCA e na poupança.

As taxas de referência vêm das séries 4389 (CDI anualizado) e 13522 (IPCA acumulado em 12 meses) da API pública do Banco Central. A consulta acontece uma vez por mês, direto do navegador, e não leva nenhum dado seu.

</details>

<details>
<summary><b>Fatura do cartão e o mês do Bolso</b></summary>

Sem o dia de fechamento, o mês do Bolso segue o calendário, e o botão **Fechar o mês** fica em destaque nos 3 últimos dias. Com o dia preenchido, o mês vira nesse dia. Até o dia 15, o ciclo leva o nome do mês em que começa (a fatura de novembro fecha em 4 de dezembro); depois do dia 15, leva o nome do mês seguinte. O aviso de mês atrasado e a conta de "quanto dá por dia" nas besteiras seguem o mesmo ciclo.

</details>

<details>
<summary><b>FGTS</b></summary>

Quando o FGTS está ligado, cada mês fechado faz três coisas:

- **Depósito:** soma 8% do salário bruto (2% para jovem aprendiz; o percentual pode ser trocado). Com 13º salário, entram mais 8% dele, metade em novembro e metade em dezembro. No mês das férias, entram mais 8% sobre o terço de férias.
- **Rendimento:** o saldo rende 3% ao ano, capitalizados por mês (0,2466% ao mês), mais a TR do mês: `(1 + TR) × (1 + 0,2466%) − 1`. A TR muda todo mês, e o valor padrão é 0,15% ao mês.
- **Saldo novo:** saldo + rendimento + depósito.

A estimativa de 3 anos usa o salário de hoje e não conta aumentos, saques nem a distribuição anual de lucros do fundo. Desde 2024, o [STF garante](https://noticias.stf.jus.br/postsnoticias/saldos-do-fgts-devem-ser-corrigidas-no-minimo-pelo-indice-da-inflacao-decide-stf/) que o FGTS renda pelo menos a inflação (IPCA), então o saldo real tende a ser um pouco maior. Para alinhar com o extrato do app FGTS, basta corrigir o saldo.

</details>

## 🛡️ Segurança

| Camada | O que o projeto faz |
|---|---|
| 🔐 **Acesso** | O app do Google é publicado com acesso **Somente eu**, e o manifesto limita o script a duas permissões: suas planilhas e o seu e-mail, usado para mostrar a conta vinculada. |
| 🧹 **Entrada** | Tudo o que chega de fora (planilha, backup, `.xlsx`, fatura em `.csv`, armazenamento do navegador, API do Banco Central) passa por uma única validação: só campos conhecidos, números finitos, textos curtos sem caracteres de controle e datas em formato fixo. Textos livres são escapados antes de virar HTML. |
| 📄 **Fatura em CSV** | O arquivo é lido **dentro do navegador**, sem sair do aparelho: nenhuma linha da sua fatura vai para a internet. O tamanho é limitado a 2 MB e a 500 lançamentos, cada descrição é cortada em 200 caracteres antes de qualquer expressão regular (para um campo gigante não travar a aba) e a impressão digital da compra só aceita letras, números e `:.-`, nunca podendo virar fórmula na planilha. Nomes de estabelecimento como `__proto__` não contaminam nada, porque os índices internos nascem sem protótipo. |
| 🧮 **Planilha** | Textos que começam com `=`, `+`, `-` ou `@`, mesmo escondidos atrás de um caractere invisível, são gravados como texto e nunca viram fórmula. Leitura e gravação usam a mesma trava, e envios grandes demais ou fora do formato são recusados. |
| 🗝️ **Backups** | O arquivo de backup e o da troca entre aparelho e Google saem **protegidos com senha** por padrão: AES-256-GCM, com a chave derivada por PBKDF2-SHA256 em 600 mil iterações. Um arquivo alterado é recusado. |
| 🧱 **Página isolada** | A versão do link e do arquivo traz uma Content Security Policy que só deixa a página falar com as fontes do Google e com a API do Banco Central (para as taxas do mês). O referrer fica desligado, e a página se recusa a aparecer dentro de outro site (clickjacking). |
| 📦 **Cadeia de suprimentos** | Nenhuma biblioteca de terceiros dentro da página ou do servidor. As ferramentas têm versão exata; o `clasp` tem a árvore inteira travada no lockfile e conferida por hash; o npm não roda scripts de instalação; e o Dependabot espera 7 dias antes de sugerir uma versão nova. |
| ✅ **Publicação** | Todo pull request para `develop`, `release` e `main` roda lint, testes e `npm audit`. O GitHub Pages só recebe uma versão depois que eles passam, com as actions fixadas pelo SHA do commit. |

<details>
<summary><b>O que depende de você</b></summary>

- Mantenha **Quem pode acessar** em **Somente eu**.
- Não compartilhe a planilha: quem tiver acesso a ela vê tudo.
- Prefira os arquivos **com senha**, principalmente se for mandar por mensagem ou e-mail, e apague o arquivo depois de importar.
- Num computador emprestado, use **⋯ › Apagar dados deste aparelho**. No modo Google, os dados continuam na planilha.
- O `clasp` guarda uma chave de acesso em `~/.clasprc.json` (os scripts deixam esse arquivo legível só pelo seu usuário). Se não for atualizar a página por um tempo, rode `ferramentas/clasp/node_modules/.bin/clasp logout` ou revogue o acesso em <https://myaccount.google.com/permissions>.
- **Para quem mantém o projeto:** todas as páginas publicadas em `carolmoraiss.github.io` dividem o mesmo armazenamento do navegador. Não publique no Pages dessa conta código que não foi revisado; para isolar de vez, use um domínio próprio.
- O `clasp` 3.4.1, a versão mais recente, tem 8 alertas do `npm audit` (6 moderados e 2 altos) em dependências internas como `zod`, `minimatch` e `glob`. São falhas de travamento por excesso de dados locais, e a única correção disponível quebra o próprio `clasp`. Ele só roda na sua máquina na hora de instalar ou atualizar, sempre com a mesma árvore de 296 pacotes, e fica fora do `npm audit` do projeto. Se preferir não usar nenhuma dependência, faça a instalação pelo navegador.

</details>

## 🛠️ Por dentro

<p>
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black">
  <img alt="Google Apps Script" src="https://img.shields.io/badge/Apps%20Script-4285F4?logo=google&logoColor=white">
  <img alt="Google Sheets" src="https://img.shields.io/badge/Google%20Sheets-34A853?logo=googlesheets&logoColor=white">
  <img alt="Node.js test runner" src="https://img.shields.io/badge/node%3Atest-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="ESLint" src="https://img.shields.io/badge/ESLint-4B32C3?logo=eslint&logoColor=white">
  <img alt="Stylelint" src="https://img.shields.io/badge/Stylelint-263238?logo=stylelint&logoColor=white">
  <img alt="GitHub Actions" src="https://img.shields.io/badge/GitHub%20Actions-2088FF?logo=githubactions&logoColor=white">
</p>

- **Um único HTML, sem framework:** o Apps Script serve um arquivo HTML só, e esse mesmo arquivo abre sem internet no navegador. O `montar.py` junta `fonte/` em `dist/Index.html` (Apps Script) e `dist/bolso-em-dia.html` (link e arquivo, com CSP).
- **Recursos nativos do navegador:** gráficos em SVG, animações com Web Animations API e View Transitions, criptografia com Web Crypto, `.xlsx` lido com `DecompressionStream`. O Tostão é um SVG desenhado à mão e animado só com CSS; os GIFs deste README são quadros dele, tirados do próprio app.
- **Uma porta de entrada para os dados:** a função `normalizar()` valida tudo o que chega, e as migrações de formato acontecem logo depois dela.
- **Concorrência otimista:** o número de versão fica na aba Config. Uma gravação com versão desatualizada vira conflito em vez de sobrescrever, e o gatilho `onEdit` sobe a versão quando alguém edita a planilha à mão.

<details>
<summary><b>Desenvolvimento</b></summary>

Requisitos: Node.js 22.22.2 ou mais novo (ou 24.15+ ou 26+), npm e Python 3.

```bash
npm ci
npm run build    # gera dist/Index.html e dist/bolso-em-dia.html
npm run lint     # ESLint, Stylelint e html-validate
npm test         # cálculo, validação, criptografia, .xlsx e o Code.gs contra uma planilha simulada
npm run check    # lint, testes e npm audit
```

Os testes usam o executor nativo do Node (`node:test`) e rodam o `Code.gs` de verdade contra uma planilha simulada em memória, com dados fictícios. O teste do `.xlsx` faz a volta completa: grava pela planilha simulada, gera um `.xlsx` e lê de volta.

Todo pull request roda o workflow `verificar.yml`. A cada merge na `main`, o `pages.yml` roda `npm run check` e publica o `dist/bolso-em-dia.html` no GitHub Pages. Toda semana, o Dependabot abre PRs para a `develop` com atualizações dos pacotes npm, do `clasp` e das actions.

| Caminho | O que é |
|---|---|
| `fonte/cabecalho.html` | `<head>` da página, com os marcadores `{{CSP}}` e `{{ESTILO}}` |
| `fonte/estilo.css` | todo o CSS, com as cores em variáveis para os temas claro e escuro |
| `fonte/corpo.html` | marcação: abas, blocos, navegação e diálogos |
| `fonte/app.js` | cálculos, telas, Tostão, movimento, sincronização, backup, `.xlsx` e taxas |
| `Code.gs` | servidor no Apps Script: lê e grava a planilha |
| `appsscript.json` | manifesto: fuso horário, acesso **Somente eu** e as duas permissões |
| `montar.py` | junta `fonte/` nas duas saídas de `dist/` |
| `instalar.sh`, `atualizar.sh` | instalação e atualização pelo terminal, com o `clasp` de `ferramentas/clasp` |
| `ferramentas/clasp/` | o `clasp` com a árvore de dependências travada no lockfile |
| `testes/` | testes automatizados |
| `.github/` | verificação dos PRs, publicação no GitHub Pages e Dependabot |
| `docs/` | imagens e GIFs deste README |

**Duas saídas do mesmo código:** a versão do Apps Script não leva CSP própria, porque o Google serve a página num iframe isolado em `googleusercontent.com` e injeta os próprios scripts. A versão local leva uma CSP restrita e se esconde quando aberta dentro de um iframe de outro site; essa proteção fica desligada no modo arquivo, porque nenhum site consegue embutir um arquivo local.

**Media queries com `min-width`/`max-width`:** a sintaxe de intervalo (`width <= 600px`) não funciona no Safari anterior ao 16.4, ainda comum em Macs e iPhones mais antigos. A regra do Stylelint exige a forma compatível.

</details>

## 🆘 Problemas comuns

- **"Não foi possível abrir o arquivo" no celular:** acontece quando o navegador tem mais de uma conta Google conectada. Abra numa aba anônima entrando só com a sua conta, ou saia das outras contas nesse navegador.
- **O botão de imprimir não abre dentro do Google:** na aba **Relatório**, use **Abrir em nova aba** e imprima ou salve em PDF por lá.
- **A página abriu nas boas-vindas, mas eu já tinha dados:** use **Tenho um backup** e escolha o arquivo exportado (`.json`) ou a planilha baixada (`.xlsx`).
- **As taxas não atualizaram:** a consulta ao Banco Central tenta de novo sozinha; use **Atualizar agora** em **Porquinhos › Taxas de referência**, ou digite o valor.

## 📜 Licença

Copyright (C) 2026 Carol Morais

Este programa é software livre: você pode redistribuí-lo e/ou modificá-lo sob os termos da **Licença Pública Geral GNU**, conforme publicada pela Free Software Foundation, na versão 3 da licença ou (a seu critério) qualquer versão posterior.

Este programa é distribuído na esperança de que seja útil, mas **SEM NENHUMA GARANTIA**, nem mesmo a garantia implícita de COMERCIALIZAÇÃO ou ADEQUAÇÃO A UMA FINALIDADE ESPECÍFICA. Veja a [Licença Pública Geral GNU](LICENSE) para mais detalhes.

Na prática: você pode usar, estudar, alterar e redistribuir o Bolso em Dia à vontade, inclusive em empresa. A única condição é que, se publicar uma versão alterada, ela também saia sob a GPL-3.0, com o código aberto. O texto completo está em [`LICENSE`](LICENSE).

<p align="center"><sub>Feito com 💚 e muito cafezinho. O Tostão agradece cada real guardado.</sub></p>
