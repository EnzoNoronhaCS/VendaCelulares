/* =========================================================
   RELATÓRIOS — cada um recebe as vendas do período e devolve
   colunas + linhas (+ indicadores e gráfico opcionais).
   fmt das colunas: dinheiro, num, pct, data. total:true soma no rodapé.
   ========================================================= */
const D = (l, total = true) => ({ l, fmt: "dinheiro", total });
const N = (l, total = true) => ({ l, fmt: "num", total });
const T = (l) => ({ l });
const P = (l) => ({ l, fmt: "pct" });

const vendedorDe = (v) => nomeDe("vendedores", v.vendedorId);
const clienteDe = (v) => nomeDe("clientes", v.clienteId);
const diaDe = (v) => dataBR(v.data.slice(0, 10)).slice(0, 5);
const lojaDe = (v) => DB.empresas[v.cod % DB.empresas.length].nome;
function modeloDoItem(i) { const e = DB.estoque.find((x) => x.id === i.produtoId); return e ? (e.tipo === "Aparelho" ? nomeDe("modelos", e.modeloId) : e.descricao) : i.descricao.split(" - ")[0]; }
function itemEstoque(i) { return DB.estoque.find((x) => x.id === i.produtoId) || {}; }
const osNoPeriodo = (p, campo = "abertura") => DB.os.filter((o) => o[campo] >= p.ini && o[campo] <= p.fim);

/* agrupa vendas por uma dimensão: [dim, qtd, faturamento, lucro] ordenado por faturamento */
function porDimensao(vendas, dimFn, ordenarPorDim = false) {
  const linhas = [...agrupar(vendas, dimFn)].map(([k, vs]) => [k, vs.length, somar(vs, totalVenda), somar(vs, (v) => totalVenda(v) - custoVenda(v))]);
  return ordenarPorDim ? linhas : linhas.sort((a, b) => b[2] - a[2]);
}
const colsDim = (l) => [T(l), N("Vendas"), D("Faturamento (R$)"), D("Lucro (R$)")];
/* tabela cruzada: linhas x colunas somando valor */
function cruzar(vendas, linhaFn, colunaFn, valorFn, rotulo) {
  const cols = [...new Set(vendas.map(colunaFn))].sort();
  const linhas = [...agrupar(vendas, linhaFn)].map(([k, vs]) => { const vals = cols.map((c) => somar(vs.filter((v) => colunaFn(v) === c), valorFn)); return [k, ...vals, vals.reduce((a, b) => a + b, 0)]; });
  return { colunas: [T(rotulo), ...cols.map((c) => D(c)), D("Total")], linhas };
}
function kpisVendas(vendas) {
  const fat = somar(vendas, totalVenda), luc = somar(vendas, (v) => totalVenda(v) - custoVenda(v));
  return [kpi("Faturamento", "fa-chart-line", brl(fat), { moeda: true }), kpi("Lucro", "fa-coins", brl(luc), { moeda: true }),
    kpi("Vendas", "fa-receipt", int(vendas.length)), kpi("Ticket médio", "fa-shopping-bag", brl(vendas.length ? fat / vendas.length : 0), { moeda: true })];
}
const ordemDia = (vendas) => [...vendas].sort((a, b) => a.data.localeCompare(b.data));

const RELATORIOS = {
  historicoVendas: { titulo: "Histórico de Vendas", grafico: { tipo: "linha" },
    gerar: (vs) => {
      const dias = porDimensao(ordemDia(vs), diaDe, true);
      return { kpis: kpisVendas(vs), grafico: { labels: dias.map((d) => d[0]), valores: dias.map((d) => d[2]) },
        colunas: [N("Cód.", false), T("Data"), T("Vendedor"), T("Cliente"), T("Produtos"), T("Pagamento"), D("Desconto (R$)"), D("Total (R$)"), D("Lucro (R$)")],
        linhas: ordemDia(vs).reverse().map((v) => [v.cod, dataBR(v.data), vendedorDe(v), clienteDe(v), v.itens.map(modeloDoItem).join(", "), v.forma, v.desconto, totalVenda(v), totalVenda(v) - custoVenda(v)]) };
    } },
  vendas: { titulo: "Relatório de vendas (por dia)", grafico: { tipo: "linha", col: 2, max: 60 },
    gerar: (vs) => ({ kpis: kpisVendas(vs), colunas: [T("Dia"), N("Vendas"), D("Faturamento (R$)"), D("Lucro (R$)")], linhas: porDimensao(ordemDia(vs), diaDe, true) }) },
  garantias: { titulo: "Monitoramento de garantias", semData: true, descricao: "Aparelhos vendidos e a situação da garantia hoje.",
    gerar: (vs) => {
      const linhas = vs.filter((v) => itemEstoque(v.itens[0]).tipo === "Aparelho").map((v) => {
        const fim = addDias(v.data.slice(0, 10), v.garantiaDias || 90), dias = Math.round((new Date(fim) - new Date(HOJE)) / 864e5);
        return [v.cod, clienteDe(v), modeloDoItem(v.itens[0]), dataBR(v.data.slice(0, 10)), dataBR(fim), dias, dias < 0 ? "Vencida" : dias <= 15 ? "Vencendo" : "Ativa"];
      }).sort((a, b) => a[5] - b[5]);
      return { colunas: [N("Venda", false), T("Cliente"), T("Aparelho"), T("Venda em"), T("Garantia até"), N("Dias restantes", false), T("Situação")], linhas,
        kpis: [kpi("Ativas", "fa-shield-alt", linhas.filter((l) => l[6] === "Ativa").length), kpi("Vencendo (15 dias)", "fa-exclamation", linhas.filter((l) => l[6] === "Vencendo").length), kpi("Vencidas", "fa-times", linhas.filter((l) => l[6] === "Vencida").length)] };
    } },
  semEstoque: { titulo: "Produtos Vendidos / Sem Estoque", semData: true, descricao: "Modelos e acessórios que precisam de reposição.",
    gerar: () => {
      const modelos = DB.modelos.map((m) => { const disp = DB.estoque.filter((e) => e.modeloId === m.id && e.status === "Disponível").length, vend = DB.estoque.filter((e) => e.modeloId === m.id && e.status === "Vendido").length; return [m.modelo, "Aparelho", vend, disp, 1]; }).filter((l) => l[3] <= 1);
      const aces = DB.estoque.filter((e) => e.tipo === "Acessório" && e.quantidade <= e.minimo).map((e) => [e.descricao, "Acessório", DB.vendas.filter((v) => v.itens.some((i) => i.produtoId === e.id)).length, e.quantidade, e.minimo]);
      return { colunas: [T("Produto"), T("Tipo"), N("Vendidos", false), N("Em estoque", false), N("Mínimo", false)], linhas: [...modelos, ...aces] };
    } },
  perfilClientes: { titulo: "Perfil de Clientes (por cidade)", grafico: { tipo: "pizza", col: 2 },
    gerar: (vs) => ({ colunas: [T("Cidade"), N("Vendas"), D("Faturamento (R$)"), D("Lucro (R$)")], linhas: porDimensao(vs, (v) => (DB.clientes.find((c) => c.id === v.clienteId) || {}).cidade || "-") }) },
  rankingClientes: { titulo: "Ranking de Clientes", grafico: { tipo: "horizontal", col: 2, max: 10 },
    gerar: (vs) => ({ colunas: colsDim("Cliente"), linhas: porDimensao(vs.filter((v) => v.clienteId !== 1), clienteDe) }) },
  aniversario: { titulo: "Aniversariantes do mês", semData: true,
    gerar: () => ({ colunas: [T("Cliente"), T("Nascimento"), N("Idade", false), T("Telefone"), T("Quando")],
      linhas: DB.clientes.filter((c) => c.nascimento && c.nascimento.slice(5, 7) === HOJE.slice(5, 7)).sort((a, b) => a.nascimento.slice(8).localeCompare(b.nascimento.slice(8)))
        .map((c) => [c.nome, dataBR(c.nascimento), +HOJE.slice(0, 4) - +c.nascimento.slice(0, 4), c.telefone, c.nascimento.slice(5) === HOJE.slice(5) ? "🎂 Hoje" : c.nascimento.slice(5) < HOJE.slice(5) ? "Já passou" : "Em breve"]) }) },
  financeiro: { titulo: "Relatório Financeiro (receitas x despesas por categoria)", grafico: { tipo: "horizontal", col: 3 },
    gerar: (vs, p) => {
      const rec = DB.receitas.filter((r) => r.vencimento >= p.ini && r.vencimento <= p.fim), des = DB.despesas.filter((r) => r.vencimento >= p.ini && r.vencimento <= p.fim);
      const linhas = [...[...agrupar(rec, (r) => r.categoria)].map(([k, l]) => [k, "Receita", l.length, somar(l, (r) => r.valor)]), ...[...agrupar(des, (r) => r.categoria)].map(([k, l]) => [k, "Despesa", l.length, -somar(l, (r) => r.valor)])];
      const tr = somar(rec, (r) => r.valor), td = somar(des, (r) => r.valor);
      return { linhas, colunas: [T("Categoria"), T("Tipo"), N("Lançamentos"), D("Valor (R$)")], grafico: { labels: linhas.map((l) => l[0] + " (" + l[1] + ")"), valores: linhas.map((l) => Math.abs(l[3])) },
        kpis: [kpi("Receitas", "fa-plus", brl(tr), { moeda: true }), kpi("Despesas", "fa-minus", brl(td), { moeda: true }), kpi("Resultado", "fa-balance-scale", brl(tr - td), { moeda: true })] };
    } },
  contaVendas: { titulo: "Conta bancária integrada x vendas (taxas por forma de pagamento)",
    gerar: (vs) => ({ colunas: [T("Forma"), N("Vendas"), D("Vendido (R$)"), P("Taxa"), D("Valor da taxa (R$)"), D("Líquido previsto (R$)"), N("Prazo (dias)", false)],
      linhas: [...agrupar(vs, (v) => v.forma)].map(([f, l]) => { const fp = DB.formasPagamento.find((x) => x.nome === f) || { taxa: 0, prazo: 0 }, b = somar(l, totalVenda); return [f, l.length, b, fp.taxa, (b * fp.taxa) / 100, b - (b * fp.taxa) / 100, fp.prazo]; }) }) },
  finVendas: { titulo: "Relatório Financeiro - Vendas", grafico: { tipo: "barras", col: 4, max: 60 },
    gerar: (vs) => ({ kpis: kpisVendas(vs), colunas: [T("Dia"), N("Vendas"), D("Faturamento (R$)"), D("Custo (R$)"), D("Lucro (R$)"), P("Margem")],
      linhas: [...agrupar(ordemDia(vs), diaDe)].map(([d, l]) => { const f = somar(l, totalVenda), c = somar(l, custoVenda); return [d, l.length, f, c, f - c, f ? ((f - c) / f) * 100 : 0]; }) }) },
  finVendasOS: { titulo: "Relatório Financeiro - Vendas + OS", grafico: { tipo: "barras", col: 3, max: 60 },
    gerar: (vs, p) => {
      const os = osNoPeriodo(p, "previsao").filter((o) => o.situacao === "Entregue");
      const dias = [...new Set([...vs.map((v) => v.data.slice(0, 10)), ...os.map((o) => o.previsao)])].sort();
      const linhas = dias.map((d) => { const a = somar(vs.filter((v) => v.data.startsWith(d)), totalVenda), b = somar(os.filter((o) => o.previsao === d), (o) => o.valor); return [dataBR(d).slice(0, 5), a, b, a + b]; });
      return { colunas: [T("Dia"), D("Vendas (R$)"), D("OS entregues (R$)"), D("Total (R$)")], linhas };
    } },
  multiLoja: { titulo: "Relatório Financeiro Multi Lojas", grafico: { tipo: "pizza", col: 2 },
    gerar: (vs) => ({ colunas: colsDim("Loja"), linhas: porDimensao(vs, lojaDe) }) },
  formasPgto: { titulo: "Formas de pagamento", grafico: { tipo: "pizza", col: 2 },
    gerar: (vs) => ({ colunas: colsDim("Forma de pagamento"), linhas: porDimensao(vs, (v) => v.forma) }) },
  formasDia: { titulo: "Formas de pagamento por dia", gerar: (vs) => cruzar(ordemDia(vs), diaDe, (v) => v.forma, totalVenda, "Dia") },
  formasDiaTipo: { titulo: "Formas de pagamento por tipo de venda", gerar: (vs) => cruzar(vs, (v) => v.tipoVenda, (v) => v.forma, totalVenda, "Tipo de venda") },
  produtosVendidos: { titulo: "Produtos Vendidos", grafico: { tipo: "horizontal", col: 2, max: 10 },
    gerar: (vs) => {
      const itens = vs.flatMap((v) => v.itens);
      const linhas = [...agrupar(itens, modeloDoItem)].map(([k, l]) => [k, somar(l, (i) => i.qtd || 1), somar(l, (i) => i.valor * (i.qtd || 1)), somar(l, (i) => i.custo * (i.qtd || 1)), somar(l, (i) => (i.valor - i.custo) * (i.qtd || 1))]).sort((a, b) => b[2] - a[2]);
      return { colunas: [T("Produto"), N("Qtd."), D("Vendido (R$)"), D("Custo (R$)"), D("Lucro (R$)")], linhas };
    } },
  itensDia: { titulo: "Itens vendidos por dia", grafico: { tipo: "barras", col: 1, moeda: false, max: 60 },
    gerar: (vs) => ({ colunas: [T("Dia"), N("Itens"), D("Valor (R$)")], linhas: [...agrupar(ordemDia(vs), diaDe)].map(([d, l]) => [d, somar(l, (v) => v.itens.length), somar(l, totalVenda)]) }) },
  resumoEstoque: { titulo: "Resumo de Estoque", semData: true, grafico: { tipo: "pizza", col: 3 },
    gerar: () => {
      const disp = DB.estoque.filter((e) => e.status === "Disponível");
      const linhas = [...agrupar(disp, (e) => e.tipo + " - " + e.marca)].map(([k, l]) => [k, somar(l, (e) => e.quantidade), somar(l, (e) => e.custo * e.quantidade), somar(l, (e) => e.preco * e.quantidade)]);
      return { colunas: [T("Tipo / Marca"), N("Qtd."), D("Valor de custo (R$)"), D("Valor de venda (R$)")], linhas,
        kpis: [kpi("Itens em estoque", "fa-boxes", int(somar(disp, (e) => e.quantidade))), kpi("Custo total", "fa-coins", brl(somar(disp, (e) => e.custo * e.quantidade)), { moeda: true }), kpi("Valor de venda", "fa-tags", brl(somar(disp, (e) => e.preco * e.quantidade)), { moeda: true })] };
    } },
  detalheEstoque: { titulo: "Detalhes do Estoque", semData: true,
    gerar: () => ({ colunas: [T("Produto"), T("Cor"), T("Estado"), T("IMEI"), N("Qtd."), D("Custo (R$)", false), D("Preço (R$)", false), P("Margem")],
      linhas: DB.estoque.filter((e) => e.status === "Disponível").map((e) => [e.descricao, e.cor, e.estado, e.imei || "-", e.quantidade, e.custo, e.preco, ((e.preco - e.custo) / e.preco) * 100]) }) },
  estoqueModelo: { titulo: "Estoque por Aparelho (modelo)", semData: true, grafico: { tipo: "horizontal", col: 1, moeda: false, max: 20 },
    gerar: () => ({ colunas: [T("Modelo"), N("Qtd."), D("Custo (R$)"), D("Venda (R$)")], linhas: [...agrupar(DB.estoque.filter((e) => e.tipo === "Aparelho" && e.status === "Disponível"), (e) => nomeDe("modelos", e.modeloId))].map(([k, l]) => [k, l.length, somar(l, (e) => e.custo), somar(l, (e) => e.preco)]).sort((a, b) => b[1] - a[1]) }) },
  estoqueModeloGb: { titulo: "Estoque por Modelo - GB", semData: true,
    gerar: () => ({ colunas: [T("Modelo - GB"), N("Qtd."), D("Custo (R$)"), D("Venda (R$)")], linhas: [...agrupar(DB.estoque.filter((e) => e.tipo === "Aparelho" && e.status === "Disponível"), (e) => e.descricao)].map(([k, l]) => [k, l.length, somar(l, (e) => e.custo), somar(l, (e) => e.preco)]).sort((a, b) => a[0].localeCompare(b[0])) }) },
  estoqueModeloGbCor: { titulo: "Estoque por Modelo - GB - Cor", semData: true,
    gerar: () => ({ colunas: [T("Modelo - GB - Cor"), N("Qtd."), D("Custo (R$)"), D("Venda (R$)")], linhas: [...agrupar(DB.estoque.filter((e) => e.tipo === "Aparelho" && e.status === "Disponível"), (e) => e.descricao + " - " + e.cor)].map(([k, l]) => [k, l.length, somar(l, (e) => e.custo), somar(l, (e) => e.preco)]).sort((a, b) => a[0].localeCompare(b[0])) }) },
  resumoDia: { titulo: "Resumo do dia (vendas e OS)", descricao: "Usa a Data Final do filtro como o dia do resumo.",
    gerar: (vsPeriodo, p) => {
      const vs = DB.vendas.filter((v) => v.data.startsWith(p.fim)), osAb = DB.os.filter((o) => o.abertura === p.fim), osEnt = DB.os.filter((o) => o.previsao === p.fim && o.situacao === "Entregue");
      return { kpis: [...kpisVendas(vs).slice(0, 3), kpi("OS abertas no dia", "fa-hammer", osAb.length)],
        colunas: [T("Hora"), T("Tipo"), T("Descrição"), T("Responsável"), D("Valor (R$)")],
        linhas: [...vs.map((v) => [v.data.slice(11), "Venda " + v.cod, v.itens.map(modeloDoItem).join(", "), vendedorDe(v), totalVenda(v)]), ...osAb.map((o) => ["-", "OS " + o.cod + " (aberta)", o.aparelho + " - " + o.defeito, nomeDe("tecnicos", o.tecnicoId), o.valor]), ...osEnt.map((o) => ["-", "OS " + o.cod + " (entregue)", o.aparelho, nomeDe("tecnicos", o.tecnicoId), o.valor])] };
    } },
  historicoMes: { titulo: "Relatório Histórico de Venda (por mês)", semData: true, grafico: { tipo: "barras", col: 2 },
    gerar: (vs) => ({ colunas: [T("Mês"), N("Vendas"), D("Faturamento (R$)"), D("Lucro (R$)")], linhas: porDimensao(ordemDia(vs), (v) => v.data.slice(5, 7) + "/" + v.data.slice(0, 4), true) }) },
  recap: { titulo: "Relatório Recap Anual", semData: true, grafico: { tipo: "linha", col: 2 },
    gerar: (vs) => ({ kpis: kpisVendas(vs), colunas: [T("Mês"), N("Vendas"), D("Faturamento (R$)"), D("Lucro (R$)"), D("Ticket médio (R$)", false)],
      linhas: porDimensao(ordemDia(vs), (v) => v.data.slice(5, 7) + "/" + v.data.slice(0, 4), true).map((l) => [...l, l[2] / l[1]]) }) },
  upgrade: { titulo: "Vendas de upgrade e downgrade (com troca)",
    gerar: (vs) => { const u = vs.filter((v) => v.tipoVenda.startsWith("Upgrade")); return { kpis: kpisVendas(u), colunas: [N("Cód.", false), T("Data"), T("Cliente"), T("Aparelho novo"), T("Vendedor"), D("Total (R$)")], linhas: u.map((v) => [v.cod, dataBR(v.data), clienteDe(v), v.itens.map(modeloDoItem).join(", "), vendedorDe(v), totalVenda(v)]) }; } },
  detalheOS: { titulo: "Detalhes de OS (abertas no período)",
    gerar: (vs, p) => ({ colunas: [N("OS", false), T("Abertura"), T("Cliente"), T("Aparelho"), T("Defeito"), T("Técnico"), T("Situação"), D("Valor (R$)")],
      linhas: osNoPeriodo(p).map((o) => [o.cod, dataBR(o.abertura), nomeDe("clientes", o.clienteId), o.aparelho, o.defeito, nomeDe("tecnicos", o.tecnicoId), o.situacao, o.valor]) }) },
  os: { titulo: "Relatório de OS (por situação)", grafico: { tipo: "pizza", col: 1, moeda: false },
    gerar: (vs, p) => ({ colunas: [T("Situação"), N("Quantidade"), D("Valor (R$)"), D("Lucro (R$)")], linhas: [...agrupar(osNoPeriodo(p), (o) => o.situacao)].map(([k, l]) => [k, l.length, somar(l, (o) => o.valor), somar(l, (o) => o.valor - o.custo)]) }) },
  nfVendas: { titulo: "Histórico NFs - Vendas",
    gerar: (vs) => ({ colunas: [N("Venda", false), T("Data"), T("Cliente"), D("Valor (R$)"), T("Nota"), T("Situação")],
      linhas: vs.map((v) => { const n = DB.nfe.find((x) => x.vendaCod === v.cod); return [v.cod, dataBR(v.data), clienteDe(v), totalVenda(v), n ? `${n.modelo} ${n.numero}` : "-", n ? n.status : "Sem nota"]; }) }) },
  nfe: { titulo: "Relatório de NF", grafico: { tipo: "pizza", col: 2 },
    gerar: (vs, p) => ({ colunas: [T("Situação"), N("Notas"), D("Valor (R$)")], linhas: [...agrupar(DB.nfe.filter((n) => n.emissao >= p.ini && n.emissao <= p.fim), (n) => n.status)].map(([k, l]) => [k, l.length, somar(l, (n) => n.valor)]) }) },
  rankingVendedores: { titulo: "Ranking de Vendedores", grafico: { tipo: "horizontal", col: 2 },
    gerar: (vs) => ({ colunas: colsDim("Vendedor"), linhas: porDimensao(vs, vendedorDe) }) },
  comissoes: { titulo: "Comissões (vendedores e técnicos)",
    gerar: (vs, p) => {
      const lv = DB.vendedores.map((x) => { const f = somar(vs.filter((v) => v.vendedorId === x.id), totalVenda); return [x.nome, "Vendedor", f, x.comissao, (f * x.comissao) / 100]; });
      const lt = DB.tecnicos.map((t) => { const f = somar(osNoPeriodo(p, "previsao").filter((o) => o.tecnicoId === t.id && o.situacao === "Entregue"), (o) => o.valor); return [t.nome, "Técnico", f, t.comissao, (f * t.comissao) / 100]; });
      return { colunas: [T("Nome"), T("Função"), D("Base (R$)"), P("Comissão"), D("A pagar (R$)")], linhas: [...lv, ...lt] };
    } },
  vendedoresMulti: { titulo: "Vendedores Multi Empresa", gerar: (vs) => cruzar(vs, vendedorDe, lojaDe, totalVenda, "Vendedor") },
  vendedorDia: { titulo: "Vendas por vendedor (por dia)", gerar: (vs) => cruzar(ordemDia(vs), diaDe, vendedorDe, totalVenda, "Dia") },
  vendedorForma: { titulo: "Total por vendedor e forma de pagamento", gerar: (vs) => cruzar(vs, vendedorDe, (v) => v.forma, totalVenda, "Vendedor") },
  tipoEntrega: { titulo: "Vendas por Tipo de Entrega", grafico: { tipo: "pizza", col: 2 }, gerar: (vs) => ({ colunas: colsDim("Tipo de entrega"), linhas: porDimensao(vs, (v) => v.entrega) }) },
  tipoProduto: { titulo: "Relatório de Tipos de Produtos", grafico: { tipo: "pizza", col: 2 },
    gerar: (vs) => { const it = vs.flatMap((v) => v.itens); return { colunas: [T("Tipo"), N("Itens"), D("Vendido (R$)"), D("Lucro (R$)")], linhas: [...agrupar(it, (i) => itemEstoque(i).tipo || "Outro")].map(([k, l]) => [k, l.length, somar(l, (i) => i.valor), somar(l, (i) => i.valor - i.custo)]) }; } },
  consolidada: { titulo: "Venda Consolidada (por tipo de venda)", grafico: { tipo: "pizza", col: 2 }, gerar: (vs) => ({ kpis: kpisVendas(vs), colunas: colsDim("Tipo de venda"), linhas: porDimensao(vs, (v) => v.tipoVenda) }) },
  canal: { titulo: "Vendas por Canal de Venda", grafico: { tipo: "pizza", col: 2 }, gerar: (vs) => ({ colunas: colsDim("Canal"), linhas: porDimensao(vs, (v) => v.canal) }) },
  estadoAparelho: { titulo: "Vendas por Estado do Aparelho", grafico: { tipo: "pizza", col: 2 },
    gerar: (vs) => ({ colunas: colsDim("Estado"), linhas: porDimensao(vs.filter((v) => itemEstoque(v.itens[0]).tipo === "Aparelho"), (v) => itemEstoque(v.itens[0]).estado) }) },
  funil: { titulo: "Funil de vendas", semData: true, grafico: { tipo: "horizontal", col: 1, moeda: false },
    gerar: () => {
      const o = DB.orcamentos, contato = DB.blue.length + DB.indicacoes.length + o.length;
      return { colunas: [T("Etapa"), N("Quantidade", false), P("Conversão")], linhas: [["Contatos / leads", contato, 100], ["Orçamentos", o.length, (o.length / contato) * 100], ["Convertidos em venda", o.filter((x) => x.status.startsWith("Convertido")).length, (o.filter((x) => x.status.startsWith("Convertido")).length / contato) * 100]] };
    } },
};
