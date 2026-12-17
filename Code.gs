
const FUSO = 'America/Fortaleza';
const ABAS = { contas: 'Contas', cartao: 'Cartão', anuais: 'Anuais', porquinhos: 'Porquinhos', besteiras: 'Besteiras', meses: 'Meses', quitadas: 'Quitadas', negativadas: 'Negativadas', extras: 'Dinheiro extra', importacoes: 'Importações', config: 'Config' };
const CATEGORIAS = { casa: 'Casa e contas', transporte: 'Transporte', alimentacao: 'Alimentação', saude: 'Saúde', educacao: 'Educação', assinaturas: 'Assinaturas', cuidados: 'Cuidados pessoais', emprestimos: 'Empréstimos', outros: 'Outros' };
const CAT_BESTEIRA = { delivery: 'Delivery', lanche: 'Lanche e café', online: 'Compras online', lazer: 'Lazer', outros: 'Outros' };
const APLICACOES = { parado: 'Sem rendimento', poupanca: 'Poupança', caixinha: 'Conta remunerada ou caixinha', cdb: 'CDB pós-fixado', cdbPre: 'CDB prefixado', cdbIpca: 'CDB IPCA+',
  lci: 'LCI ou LCA', tesouroSelic: 'Tesouro Selic', tesouroPre: 'Tesouro Prefixado', tesouroIpca: 'Tesouro IPCA+', fundo: 'Fundo DI ou renda fixa', outros: 'Outro' };
const NOMES_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const TEXTO = '@', DINHEIRO = 'R$ #,##0.00', INTEIRO = '0', PORCENTO = '0.0', TAXA = '0.0000';
const REF_MAX = 160;
const IMPORT_MAX = 30;
const EXTRA_MAX = 300;
const PULADOS_MAX = 60;
const JSON_MAX = 40000;

const COLUNAS = {
  contas: [['ID', TEXTO, 90], ['Conta', TEXTO, 200], ['Categoria', TEXTO, 150], ['Valor por mês', DINHEIRO, 120], ['Parcelas restantes', INTEIRO, 140]],
  cartao: [['ID', TEXTO, 90], ['Descrição', TEXTO, 220], ['Valor da parcela', DINHEIRO, 130], ['Parcela atual', INTEIRO, 110], ['Total de parcelas', INTEIRO, 130], ['Parcelas restantes', INTEIRO, 140],
    ['Veio da fatura (não mexa)', TEXTO, 210]],
  anuais: [['ID', TEXTO, 90], ['Gasto', TEXTO, 200], ['Valor no ano', DINHEIRO, 120], ['Mês de vencimento ou da 1ª parcela (1 a 12)', INTEIRO, 290], ['Parcelas', INTEIRO, 90], ['Já separado (só à vista)', DINHEIRO, 180], ['Desconta do saldo do mês (sim ou não)', TEXTO, 250]],
  porquinhos: [['ID', TEXTO, 90], ['Porquinho', TEXTO, 200], ['Meta', DINHEIRO, 120], ['Guardado', DINHEIRO, 120], ['Até (AAAA-MM)', TEXTO, 120], ['Guardo por mês', DINHEIRO, 140], ['Exemplo', TEXTO, 80],
    ['Onde está', TEXTO, 160], ['Aplicação', TEXTO, 200], ['Taxa (% do CDI, % ao ano ou IPCA + % ao ano)', TAXA, 300],
    ['Meses em que não guardei (AAAA-MM, separados por vírgula)', TEXTO, 330]],
  besteiras: [['ID', TEXTO, 90], ['Data', TEXTO, 100], ['Mês', TEXTO, 90], ['O que foi', TEXTO, 220], ['Tipo', TEXTO, 140], ['Valor', DINHEIRO, 100], ['Exemplo', TEXTO, 80]],
  meses: [['Mês', TEXTO, 90], ['Ano', INTEIRO, 70], ['Nome do mês', TEXTO, 110], ['Salário', DINHEIRO, 120], ['Contas, cartão e anuais', DINHEIRO, 180], ['Cartão', DINHEIRO, 110], ['Anuais', DINHEIRO, 110], ['Porquinhos', DINHEIRO, 120], ['Teto de besteira', DINHEIRO, 130], ['Besteira gasta', DINHEIRO, 120], ['Livre', DINHEIRO, 110], ['Dinheiro extra', DINHEIRO, 130]],
  quitadas: [['Item', TEXTO, 220], ['Mês da última parcela', TEXTO, 170], ['Onde', TEXTO, 100]],
  negativadas: [['ID', TEXTO, 90], ['Dívida negativada', TEXTO, 220], ['Valor em aberto', DINHEIRO, 140], ['Desde (AAAA-MM-DD)', TEXTO, 160]],
  extras: [['ID', TEXTO, 90], ['De onde veio', TEXTO, 220], ['Valor', DINHEIRO, 120], ['Mês (AAAA-MM)', TEXTO, 130]],
  importacoes: [['ID', TEXTO, 90], ['Data', TEXTO, 110], ['Hora', TEXTO, 70], ['Arquivo', TEXTO, 220], ['Mês da fatura', TEXTO, 130],
    ['Lançadas', INTEIRO, 90], ['Completadas', INTEIRO, 110], ['Tiradas', INTEIRO, 90], ['Como estava antes (não mexa)', TEXTO, 260]]
};
const CONFIG = [
  ['versao', 'Versão dos dados. Sobe sozinha a cada salvamento ou edição na planilha.', INTEIRO],
  ['atualizadoEm', 'Última vez que os dados mudaram.', TEXTO],
  ['mesRef', 'Mês de referência da página (AAAA-MM).', TEXTO],
  ['salario', 'Salário líquido.', DINHEIRO],
  ['margem', 'Margem para imprevistos, em % do salário.', PORCENTO],
  ['tetoBesteira', 'Teto de besteira por mês.', DINHEIRO],
  ['limiteCartao', 'Limite do cartão (opcional).', DINHEIRO],
  ['dados', 'Versão do pacote de dados da página.', INTEIRO],
  ['nome', 'Seu nome, como a página te chama.', TEXTO],
  ['criadoEm', 'Quando você começou a usar (AAAA-MM-DD).', TEXTO],
  ['fgtsAtivo', 'Acompanha o FGTS (sim ou não).', TEXTO],
  ['fgtsSaldo', 'Saldo do FGTS, atualizado a cada mês fechado.', DINHEIRO],
  ['fgtsBruto', 'Salário bruto, base do depósito do FGTS.', DINHEIRO],
  ['fgtsDeposito', 'Depósito do FGTS, em % do salário bruto.', PORCENTO],
  ['fgtsTR', 'TR usada no rendimento do FGTS, em % ao mês.', TAXA],
  ['fgts13', 'Recebe 13º salário (sim ou não).', TEXTO],
  ['fgtsFerias', 'Mês das férias (1 a 12), para o adicional de 1/3.', INTEIRO],
  ['diaFechamento', 'Dia em que a fatura do cartão fecha (1 a 31). Em branco, o mês vira no fim do calendário.', INTEIRO],
  ['cdi', 'CDI ao ano, em %, para estimar o rendimento dos porquinhos.', TAXA],
  ['ipca', 'IPCA em 12 meses, em %, para estimar o rendimento dos porquinhos.', TAXA],
  ['cdiEm', 'Data do CDI no Banco Central (AAAA-MM-DD). Em branco: digitado à mão.', TEXTO],
  ['ipcaEm', 'Mês do IPCA no Banco Central (AAAA-MM-DD). Em branco: digitado à mão.', TEXTO],
  ['taxasBuscadasEm', 'Última consulta das taxas ao Banco Central (AAAA-MM-DD).', TEXTO],
  ['score', 'Score de crédito que você consultou (0 a 1000). Digitado à mão: o Bolso não consulta birô nenhum.', INTEIRO],
  ['scoreEm', 'Data em que você consultou o score (AAAA-MM-DD).', TEXTO]
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Bolso em Dia')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function carregarDados() {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ss = planilha_(), cfg = lerConfig_(ss);
    const conta = Session.getEffectiveUser().getEmail();
    if (!num_(cfg.versao)) return { vazio: true, planilhaUrl: ss.getUrl(), conta };
    return { estado: montarEstado_(ss, cfg), versao: num_(cfg.versao), atualizadoEm: txt_(cfg.atualizadoEm), planilhaUrl: ss.getUrl(), conta };
  } finally {
    lock.releaseLock();
  }
}

function salvarDados(json, versaoBase) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ss = planilha_(), cfg = lerConfig_(ss), atual = num_(cfg.versao) || 0;
    if (atual > 0 && Number(versaoBase) !== atual) {
      return { conflito: true, versao: atual, atualizadoEm: txt_(cfg.atualizadoEm), estado: montarEstado_(ss, cfg), planilhaUrl: ss.getUrl() };
    }
    if (typeof json !== 'string' || json.length > LIMITE_JSON) throw new Error('Os dados enviados são grandes demais.');
    const s = JSON.parse(json), quando = agora_();
    if (!s || typeof s !== 'object' || !Array.isArray(s.contas)) throw new Error('Formato de dados inválido.');
    const fg = s.fgts && typeof s.fgts === 'object' ? s.fgts : {};
    escreverTudo_(ss, s);
    escreverConfig_(ss, {
      versao: atual + 1, atualizadoEm: quando, mesRef: mesTxt_(s.mesRef), salario: numero_(s.salario), margem: numero_(s.margem),
      tetoBesteira: numero_((s.besteira || {}).teto), limiteCartao: numero_((s.cartao || {}).limite), dados: numero_(s.dados),
      nome: texto_((s.perfil || {}).nome, 60), criadoEm: dataTxt_((s.perfil || {}).criadoEm),
      fgtsAtivo: fg.ativo === true ? 'sim' : 'não', fgtsSaldo: numero_(fg.saldo), fgtsBruto: numero_(fg.bruto), fgtsDeposito: numero_(fg.aliquota),
      fgtsTR: numero_(fg.tr), fgts13: fg.decimo === false ? 'não' : 'sim', fgtsFerias: numero_(fg.ferias),
      diaFechamento: numero_((s.cartao || {}).fechamento), cdi: numero_((s.taxas || {}).cdi), ipca: numero_((s.taxas || {}).ipca),
      cdiEm: dataTxt_((s.taxas || {}).cdiEm), ipcaEm: dataTxt_((s.taxas || {}).ipcaEm), taxasBuscadasEm: dataTxt_((s.taxas || {}).buscadoEm),
      score: numero_((s.score || {}).valor), scoreEm: dataTxt_((s.score || {}).em)
    });
    limparAbaPadrao_(ss);
    return { ok: true, versao: atual + 1, atualizadoEm: quando, planilhaUrl: ss.getUrl() };
  } finally {
    lock.releaseLock();
  }
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const ss = e.source, sh = e.range.getSheet();
    if (sh.getName() === ABAS.config && e.range.getColumn() === 2 && e.range.getRow() <= 3) return;
    const v = num_(lerConfig_(ss).versao);
    if (!v) return;
    definirConfig_(ss, 'versao', v + 1);
    definirConfig_(ss, 'atualizadoEm', agora_() + ' (planilha)');
  } catch {}
}

function montarEstado_(ss, cfg) {
  const ler = function (chave) { return lerAba_(ss, chave); };
  return {
    v: 1,
    dados: num_(cfg.dados) || 1,
    perfil: { nome: txt_(cfg.nome), criadoEm: txt_(cfg.criadoEm, 'yyyy-MM-dd') },
    mesRef: txt_(cfg.mesRef, 'yyyy-MM'),
    salario: num_(cfg.salario) || 0,
    margem: num_(cfg.margem) == null ? 10 : num_(cfg.margem),
    fgts: {
      ativo: txt_(cfg.fgtsAtivo).toLowerCase() === 'sim', saldo: num_(cfg.fgtsSaldo) || 0, bruto: num_(cfg.fgtsBruto) || 0, aliquota: num_(cfg.fgtsDeposito),
      tr: num_(cfg.fgtsTR), decimo: txt_(cfg.fgts13).toLowerCase() !== 'não', ferias: num_(cfg.fgtsFerias)
    },
    contas: ler('contas').map((r) => {
      return { id: txt_(r[0]), nome: txt_(r[1]), categoria: chave_(r[2], CATEGORIAS), valor: num_(r[3]) || 0, parcelas: num_(r[4]) };
    }),
    cartao: {
      limite: num_(cfg.limiteCartao),
      fechamento: num_(cfg.diaFechamento),
      itens: ler('cartao').map((r) => {
        const atual = num_(r[3]), total = num_(r[4]);
        return { id: txt_(r[0]), nome: txt_(r[1]), valor: num_(r[2]) || 0, total,
          parcelas: total ? total - Math.min(atual || 1, total) + 1 : num_(r[5]), origem: txt_(r[6]) };
      })
    },
    anuais: ler('anuais').map((r) => {
      return { id: txt_(r[0]), nome: txt_(r[1]), valor: num_(r[2]), mes: num_(r[3]), parcelas: num_(r[4]) || 1, reservado: num_(r[5]) || 0,
        desconta: !/^n[ãa]o$/.test(txt_(r[6]).toLowerCase()) };
    }),
    porquinhos: ler('porquinhos').map((r) => {
      return { id: txt_(r[0]), nome: txt_(r[1]), meta: num_(r[2]) || 0, guardado: num_(r[3]) || 0,
        ate: txt_(r[4], 'yyyy-MM') || null, mensal: num_(r[5]), exemplo: txt_(r[6]).toLowerCase() === 'sim',
        onde: txt_(r[7]), aplicacao: txt_(r[8]) ? chave_(r[8], APLICACOES) : '', taxa: num_(r[9]), pulados: meses_(r[10]) };
    }),
    taxas: { cdi: num_(cfg.cdi), ipca: num_(cfg.ipca), cdiEm: txt_(cfg.cdiEm, 'yyyy-MM-dd'), ipcaEm: txt_(cfg.ipcaEm, 'yyyy-MM-dd'),
      buscadoEm: txt_(cfg.taxasBuscadasEm, 'yyyy-MM-dd') },
    besteira: {
      teto: num_(cfg.tetoBesteira) || 0,
      gastos: ler('besteiras').map((r) => {
        return { id: txt_(r[0]), data: txt_(r[1], 'yyyy-MM-dd'), mes: txt_(r[2], 'yyyy-MM'), desc: txt_(r[3]),
          cat: chave_(r[4], CAT_BESTEIRA), valor: num_(r[5]) || 0, exemplo: txt_(r[6]).toLowerCase() === 'sim' };
      })
    },
    historico: ler('meses').map((r) => {
      return { mes: txt_(r[0], 'yyyy-MM'), salario: num_(r[3]) || 0, obrigatorio: num_(r[4]) || 0, cartao: num_(r[5]) || 0,
        anuais: num_(r[6]) || 0, porquinhos: num_(r[7]) || 0, teto: num_(r[8]) || 0, besteira: num_(r[9]) || 0, livre: num_(r[10]) || 0,
        extras: num_(r[11]) || 0 };
    }),
    extras: ler('extras').map((r) => {
      return { id: txt_(r[0]), nome: txt_(r[1]), valor: num_(r[2]) || 0, mes: txt_(r[3], 'yyyy-MM') };
    }),
    score: { valor: num_(cfg.score), em: txt_(cfg.scoreEm, 'yyyy-MM-dd') },
    negativadas: ler('negativadas').map((r) => {
      return { id: txt_(r[0]), nome: txt_(r[1]), valor: num_(r[2]) || 0, em: txt_(r[3], 'yyyy-MM-dd') };
    }),
    quitadas: ler('quitadas').map((r) => {
      return { nome: txt_(r[0]), mes: txt_(r[1], 'yyyy-MM'), onde: txt_(r[2]) };
    }),
    importacoes: ler('importacoes').map((r) => {
      return { id: txt_(r[0]), em: txt_(r[1], 'yyyy-MM-dd'), hora: txt_(r[2]), arquivo: txt_(r[3]), mes: txt_(r[4], 'yyyy-MM'),
        lancados: num_(r[5]) || 0, completados: num_(r[6]) || 0, tirados: num_(r[7]) || 0, tocados: json_(r[8]) };
    })
  };
}

function lerAba_(ss, chave) {
  const sh = ss.getSheetByName(ABAS[chave]), n = COLUNAS[chave].length;
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues()
    .filter((r) => { return r.some((c) => { return c !== '' && c !== null; }); });
}

function lerConfig_(ss) {
  const sh = ss.getSheetByName(ABAS.config), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach((r) => { if (r[0]) o[String(r[0]).trim()] = r[1]; });
  return o;
}

function escreverTudo_(ss, s) {
  const lista = function (v, max) { return Array.isArray(v) ? v.filter((x) => { return x && typeof x === 'object'; }).slice(0, max) : []; };
  const cartao = (s.cartao && typeof s.cartao === 'object') ? s.cartao : {};
  const besteira = (s.besteira && typeof s.besteira === 'object') ? s.besteira : {};
  escreverAba_(ss, 'contas', lista(s.contas, 500).map((c) => {
    return [id_(c.id), texto_(c.nome), rotulo_(CATEGORIAS, c.categoria), numero_(c.valor), numero_(c.parcelas)];
  }));
  escreverAba_(ss, 'cartao', lista(cartao.itens, 500).map((i) => {
    const total = numero_(i.total), rest = numero_(i.parcelas);
    return [id_(i.id), texto_(i.nome), numero_(i.valor), total && rest ? total - rest + 1 : '', total, rest, texto_(i.origem, REF_MAX)];
  }));
  escreverAba_(ss, 'anuais', lista(s.anuais, 200).map((a) => {
    return [id_(a.id), texto_(a.nome), numero_(a.valor), numero_(a.mes), numero_(a.parcelas) || 1, numero_(a.reservado) || 0, a.desconta === false ? 'não' : 'sim'];
  }));
  escreverAba_(ss, 'porquinhos', lista(s.porquinhos, 200).map((p) => {
    return [id_(p.id), texto_(p.nome), numero_(p.meta) || '', numero_(p.guardado) || 0, mesTxt_(p.ate), numero_(p.mensal), p.exemplo ? 'sim' : '',
      texto_(p.onde, 40), p.aplicacao ? rotulo_(APLICACOES, p.aplicacao) : '', numero_(p.taxa), mesesTxt_(p.pulados)];
  }));
  escreverAba_(ss, 'besteiras', lista(besteira.gastos, 5000)
    .map((g) => { return [id_(g.id), dataTxt_(g.data), mesTxt_(g.mes), texto_(g.desc, 200), rotulo_(CAT_BESTEIRA, g.cat), numero_(g.valor), g.exemplo ? 'sim' : '']; })
    .sort((a, b) => { return (a[2] + a[1]).localeCompare(b[2] + b[1]); }));
  escreverAba_(ss, 'meses', lista(s.historico, 600).filter((h) => { return mesTxt_(h.mes); })
    .sort((a, b) => { return a.mes.localeCompare(b.mes); })
    .map((h) => {
      return [h.mes, Number(h.mes.slice(0, 4)), NOMES_MESES[Number(h.mes.slice(5, 7)) - 1], numero_(h.salario), numero_(h.obrigatorio), numero_(h.cartao),
        numero_(h.anuais), numero_(h.porquinhos), numero_(h.teto), numero_(h.besteira), numero_(h.livre), numero_(h.extras) || 0];
    }));
  escreverAba_(ss, 'quitadas', lista(s.quitadas, 600).map((q) => { return [texto_(q.nome), mesTxt_(q.mes), q.onde === 'Cartão' ? 'Cartão' : 'Conta']; }));
  escreverAba_(ss, 'negativadas', lista(s.negativadas, 100).map((d) => { return [id_(d.id), texto_(d.nome, 80), numero_(d.valor) || 0, dataTxt_(d.em)]; }));
  escreverAba_(ss, 'extras', lista(s.extras, EXTRA_MAX).map((e) => { return [id_(e.id), texto_(e.nome, 80), numero_(e.valor) || 0, mesTxt_(e.mes)]; }));
  escreverAba_(ss, 'importacoes', lista(s.importacoes, IMPORT_MAX).map((im) => {
    return [texto_(im.id, 40), dataTxt_(im.em), texto_(im.hora, 5), texto_(im.arquivo), mesTxt_(im.mes),
      numero_(im.lancados), numero_(im.completados), numero_(im.tirados), jsonTxt_(im.tocados)];
  }));
}

function escreverAba_(ss, chave, linhas) {
  const cols = COLUNAS[chave], sh = prepararAba_(ss, ABAS[chave], cols);
  const ultima = sh.getLastRow();
  if (ultima > 1) sh.getRange(2, 1, ultima - 1, cols.length).clearContent();
  if (!linhas.length) return;
  const rg = sh.getRange(2, 1, linhas.length, cols.length);
  rg.setNumberFormats(linhas.map(() => { return cols.map((c) => { return c[1]; }); }));
  rg.setValues(linhas.map((l) => { return l.map((v) => { return v == null ? '' : v; }); }));
}

function escreverConfig_(ss, o) {
  const sh = prepararAba_(ss, ABAS.config, [['Chave', TEXTO, 140], ['Valor', TEXTO, 170], ['O que é', TEXTO, 420]]);
  const linhas = CONFIG.map((c) => { return [c[0], o[c[0]] == null ? '' : o[c[0]], c[1]]; });
  const rg = sh.getRange(2, 1, linhas.length, 3);
  rg.setNumberFormats(CONFIG.map((c) => { return [TEXTO, c[2], TEXTO]; }));
  rg.setValues(linhas);
}

function definirConfig_(ss, chave, valor) {
  const sh = ss.getSheetByName(ABAS.config);
  const i = CONFIG.map((c) => { return c[0]; }).indexOf(chave);
  if (sh && i >= 0) sh.getRange(i + 2, 2).setValue(valor);
}

function prepararAba_(ss, nome, cols) {
  let sh = ss.getSheetByName(nome);
  if (!sh) sh = ss.insertSheet(nome);
  const cab = sh.getRange(1, 1, 1, cols.length).getValues()[0];
  const desde = cab[0] ? cab.findIndex((v) => { return v === '' || v === null; }) : 0;
  if (desde >= 0) {
    const novas = cols.slice(desde);
    sh.getRange(1, desde + 1, 1, novas.length).setValues([novas.map((c) => { return c[0]; })])
      .setFontWeight('bold').setBackground('#0b5a50').setFontColor('#ffffff');
    if (!desde) sh.setFrozenRows(1);
    novas.forEach((c, i) => { sh.setColumnWidth(desde + i + 1, c[2]); });
  }
  return sh;
}

function limparAbaPadrao_(ss) {
  ['Página1', 'Planilha1', 'Sheet1'].forEach((n) => {
    const sh = ss.getSheetByName(n);
    if (sh && ss.getSheets().length > 1 && sh.getLastRow() === 0) ss.deleteSheet(sh);
  });
}

function planilha_() {
  const ativa = SpreadsheetApp.getActiveSpreadsheet();
  if (ativa) return ativa;
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('PLANILHA_ID');
  if (id) return SpreadsheetApp.openById(id);
  const nova = SpreadsheetApp.create('Bolso em Dia · dados');
  props.setProperty('PLANILHA_ID', nova.getId());
  return nova;
}

function num_(v) {
  if (v === '' || v === null || v === undefined || v instanceof Date) return null;
  if (typeof v === 'number') return isFinite(v) ? v : null;
  let s = String(v).replace(/[^\d,.-]/g, '');
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s);
  return s && isFinite(n) ? n : null;
}

function txt_(v, formato) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return Utilities.formatDate(v, FUSO, formato || 'yyyy-MM-dd');
  return String(v).trim().replace(/^'(?=[=+\-@])/, '');
}

function chave_(rotulo, mapa) {
  const t = txt_(rotulo).toLowerCase();
  for (const k in mapa) if (k === t || mapa[k].toLowerCase() === t) return k;
  return 'outros';
}

function agora_() {
  return Utilities.formatDate(new Date(), FUSO, 'dd/MM/yyyy HH:mm:ss');
}

const LIMITE_JSON = 2000000;

function json_(v) {
  const s = String(v == null ? '' : v).replace(/^'/, '');
  if (!s || s.length > JSON_MAX) return [];
  try { const o = JSON.parse(s); return Array.isArray(o) ? o : []; } catch { return []; }
}

function jsonTxt_(v) {
  const s = JSON.stringify(Array.isArray(v) ? v : []);
  return s.length > JSON_MAX ? '[]' : s;
}

function texto_(v, max) {
  const s = String(v == null ? '' : v).replace(/\p{Cc}/gu, ' ').replace(/^\p{Cf}+/u, '').slice(0, max || 120);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function numero_(v) { return (typeof v === 'number' && isFinite(v) && Math.abs(v) < 1e10) ? v : ''; }
function id_(v) { return (typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v)) ? v : ''; }
function mesTxt_(v) { return (typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)) ? v : ''; }
function meses_(v) { return String(v == null ? '' : v).split(/[,;\s]+/).map(mesTxt_).filter(Boolean).slice(0, PULADOS_MAX); }
function mesesTxt_(v) { return (Array.isArray(v) ? v : []).map(mesTxt_).filter(Boolean).slice(0, PULADOS_MAX).join(', '); }
function dataTxt_(v) { return (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? v : ''; }
function rotulo_(mapa, k) { return Object.prototype.hasOwnProperty.call(mapa, k) ? mapa[k] : 'Outros'; }
