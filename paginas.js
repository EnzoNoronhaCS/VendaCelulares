/* =========================================================
   PÁGINAS ESPECIAIS (que não são uma lista simples)
   ========================================================= */

/* ---------- alertas e contadores usados na Tela Inicial ---------- */
const CONTADORES = {
  abaixoMinimo: () => DB.estoque.filter((e) => e.tipo === "Acessório" && e.quantidade <= e.minimo).length + DB.pecas.filter((p) => p.quantidade <= p.minimo).length,
  aniversariantes: () => DB.clientes.filter((c) => c.nascimento && c.nascimento.slice(5) === HOJE.slice(5)).length,
  osVencidas: () => DB.os.filter((o) => o.previsao < HOJE && !["Entregue", "Pronta"].includes(o.situacao)).length,
};
function alertasSistema() {
  const a = [];
  DB.estoque.filter((e) => e.tipo === "Acessório" && e.quantidade <= e.minimo).forEach((e) => a.push({ icone: "fa-box", cor: "#FF9800", texto: `Estoque baixo: ${e.descricao} (${e.quantidade} un., mínimo ${e.minimo})`, rota: "rel/semEstoque" }));
  DB.pecas.filter((p) => p.quantidade <= p.minimo).forEach((p) => a.push({ icone: "fa-tools", cor: "#FF9800", texto: `Peça abaixo do mínimo: ${p.nome} (${p.quantidade} un.)`, rota: "crud/pecas" }));
  DB.os.filter((o) => o.previsao < HOJE && !["Entregue", "Pronta"].includes(o.situacao)).forEach((o) => a.push({ icone: "fa-hammer", cor: "#F44336", texto: `OS ${o.cod} com previsão vencida em ${dataBR(o.previsao)} (${nomeDe("clientes", o.clienteId)})`, rota: "kanban" }));
  DB.despesas.filter((d) => !d.pago && d.vencimento <= addDias(HOJE, 3)).forEach((d) => a.push({ icone: "fa-file-invoice-dollar", cor: d.vencimento < HOJE ? "#F44336" : "#FF9800", texto: `Conta "${d.descricao}" ${d.vencimento < HOJE ? "vencida" : "vence"} em ${dataBR(d.vencimento)} — R$ ${brl(d.valor)}`, rota: "crud/despesas" }));
  DB.clientes.filter((c) => c.nascimento && c.nascimento.slice(5) === HOJE.slice(5)).forEach((c) => a.push({ icone: "fa-birthday-cake", cor: "#00BCD4", texto: `Hoje é aniversário de ${c.nome}`, rota: "rel/aniversario" }));
  return a;
}

/* ---------- TELA INICIAL ---------- */
const estadoHome = { ini: PERIODO_INI, fim: HOJE }; // período inicial dos widgets da Tela Inicial
PAGINAS.home = () => `
  <div class="row-top">
    <section class="card">
      <div class="tabs"><button class="tab active" data-tab="atalhos">Atalhos</button><button class="tab" data-tab="avisos">Avisos (${alertasSistema().length})</button></div>
      <div class="tab-pane active" id="tab-atalhos">
        <div class="right"><a class="btn btn-xs" href="#/configHome"><i class="fa fa-cog"></i> Configurar</a></div>
        <div class="atalhos">${ATALHOS.map((a) => `<a class="btn ${a.destaque ? "btn-primary" : ""}" href="#/${a.rota}"><i class="fas ${a.icone}" style="${a.cor ? "color:" + a.cor : ""}"></i> ${a.contador ? CONTADORES[a.contador]() + " " : ""}${a.texto}</a>`).join("")}</div>
      </div>
      <div class="tab-pane" id="tab-avisos"><div class="right"><a class="btn btn-xs" href="#/alertas"><i class="fa fa-table"></i> Ver todos</a></div>
        ${alertasSistema().slice(0, 6).map((x) => `<a class="alerta" href="#/${x.rota}"><i class="fas ${x.icone}" style="color:${x.cor}"></i> ${esc(x.texto)}</a>`).join("") || '<div class="alerta">Não há notificações</div>'}</div>
    </section>
    <section class="banner"><div class="slides" id="slides">
      <div class="slide s1"><h3>Black Friday</h3><p>Até 20% de desconto em seminovos selecionados</p></div>
      <div class="slide s2"><h3>Novidades do sistema</h3><p>Novo relatório de comissões já disponível</p></div>
      <div class="slide s3"><h3>Indique a Órbita</h3><p>Indique um amigo e ganhe R$ 50 em crédito</p></div>
    </div><div class="dots" id="dots"></div></section>
  </div>
  <section class="card">
    <div class="card-head"><span>Meus Widgets</span></div>
    ${filtroPeriodo("homeFiltro", estadoHome.ini, estadoHome.fim)}
    <div class="widgets">
      <div class="widget half"><div class="widget-head">Gráfico ordem de serviço <i class="fas fa-question-circle" title="Valor total de OS independente de status no período filtrado"></i></div><div class="widget-body"><canvas id="gOS"></canvas></div></div>
      <div class="widget half"><div class="widget-head">Gráfico de vendas <i class="fas fa-question-circle" title="Valor total de vendas concluídas no período filtrado"></i></div><div class="widget-body"><canvas id="gVendas"></canvas></div></div>
      <div class="widget full"><div class="widget-head">Dashboard diário de Vendas</div><div class="widget-body" id="homeDash"></div></div>
    </div>
  </section>`;
let timerBanner;
PAGINAS_POS.home = () => {
  $$(".tab").forEach((t) => (t.onclick = () => { $$(".tab, .tab-pane").forEach((x) => x.classList.remove("active")); t.classList.add("active"); $("#tab-" + t.dataset.tab).classList.add("active"); }));
  const n = $("#slides").children.length; let atual = 0;
  $("#dots").innerHTML = Array.from({ length: n }, (_, i) => `<button data-i="${i}"></button>`).join("");
  const ir = (i) => { atual = i; $("#slides").style.transform = `translateX(-${i * 100}%)`; $$("#dots button").forEach((d, j) => d.classList.toggle("active", j === i)); };
  $("#dots").onclick = (e) => e.target.dataset.i && ir(+e.target.dataset.i);
  ir(0); clearInterval(timerBanner); timerBanner = setInterval(() => $("#slides") ? ir((atual + 1) % n) : clearInterval(timerBanner), 5000);
  const desenhar = () => {
    const { ini, fim } = estadoHome, vs = DB.vendas.filter((v) => v.data.slice(0, 10) >= ini && v.data.slice(0, 10) <= fim);
    const os = DB.os.filter((o) => o.abertura >= ini && o.abertura <= fim);
    const sit = [...agrupar(os, (o) => o.situacao)];
    graficoBarras($("#gOS"), sit.map((s) => s[0]), sit.map((s) => somar(s[1], (o) => o.valor)));
    const dias = [...agrupar([...vs].sort((a, b) => a.data.localeCompare(b.data)), (v) => v.data.slice(0, 10))];
    graficoBarras($("#gVendas"), dias.map((d) => dataBR(d[0]).slice(0, 5)), dias.map((d) => somar(d[1], totalVenda)));
    const fat = somar(vs, totalVenda), luc = somar(vs, (v) => totalVenda(v) - custoVenda(v)), qtd = vs.length, itens = somar(vs, (v) => v.itens.length);
    // projeção: média diária do mês até a data final × dias do mês
    const vm = DB.vendas.filter((v) => v.data.slice(0, 10) >= inicioMes(fim) && v.data.slice(0, 10) <= fim), diaN = +fim.slice(8), diasMes = new Date(+fim.slice(0, 4), +fim.slice(5, 7), 0).getDate(), f = diasMes / diaN;
    $("#homeDash").innerHTML = `<div class="dd-grid dd-grid-4">
      ${kpi("Faturamento", "fa-chart-line", brl(fat), { moeda: true, proj: "R$ " + brl(somar(vm, totalVenda) * f) })}
      ${kpi("Lucro", "fa-coins", brl(luc), { moeda: true, proj: "R$ " + brl(somar(vm, (v) => totalVenda(v) - custoVenda(v)) * f) })}
      ${kpi("Vendas realizadas", "fa-receipt", int(qtd), { proj: int(vm.length * f) })}
      ${kpi("Produtos vendidos", "fa-box-open", int(itens), { proj: int(somar(vm, (v) => v.itens.length) * f) })}</div>
      <div class="dd-grid dd-grid-3">${kpi("Ticket médio", "fa-shopping-bag", brl(qtd ? fat / qtd : 0), { moeda: true, compact: true })}
      ${kpi("Lucro médio por venda", "fa-hand-holding-usd", brl(qtd ? luc / qtd : 0), { moeda: true, compact: true })}
      ${kpi("Percentual de lucro", "fa-percentage", (fat ? (luc / fat) * 100 : 0).toFixed(1).replace(".", ","), { compact: true, barra: fat ? (luc / fat) * 100 : 0, unidade: "<small>%</small>" })}</div>
      <div class="dd-section-title">Últimas vendas realizadas</div>
      ${tabelaHTML([{ l: "Cód. da Venda" }, { l: "Data da Venda" }, { l: "Vendedor" }, { l: "Cliente" }, { l: "Produto" }, { l: "Valor produtos (R$)", fmt: "dinheiro", total: true }, { l: "Desconto (R$)", fmt: "dinheiro", total: true }, { l: "Valor Total (R$)", fmt: "dinheiro", total: true }, { l: "Lucro (R$)", fmt: "dinheiro", total: true }],
        [...vs].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 10).map((v) => [v.cod, dataBR(v.data), nomeDe("vendedores", v.vendedorId), nomeDe("clientes", v.clienteId), v.itens.map((i) => i.descricao).join(" + "), totalVenda(v) + v.desconto, v.desconto, totalVenda(v), totalVenda(v) - custoVenda(v)]), { vazio: "Nenhuma venda no período" })}`;
  };
  const f = $("#homeFiltro"); f.onsubmit = (e) => { e.preventDefault(); estadoHome.ini = f.ini.value; estadoHome.fim = f.fim.value; desenhar(); };
  desenhar(); window.redesenhar = desenhar;
};

/* ---------- PDV (nova venda) ---------- */
let carrinho = [];
PAGINAS.pdv = () => {
  carrinho = [];
  const opt = (t, campo = "nome") => DB[t].map((x) => `<option value="${x.id}">${esc(x[campo])}</option>`).join("");
  const optN = (t) => DB[t].map((x) => `<option>${esc(x.nome)}</option>`).join("");
  return `<div class="pdv">
    <section class="card"><div class="card-head"><span><i class="fas fa-cart-plus"></i> Venda - PDV</span><a class="btn" href="#/crud/vendas"><i class="fas fa-list"></i> Ver vendas</a></div>
      <div class="form-grid">
        <label>Cliente<select id="pdvCliente">${opt("clientes")}</select></label>
        <label>Vendedor<select id="pdvVendedor">${opt("vendedores")}</select></label>
        <label class="full">Adicionar produto (busque por modelo, cor ou IMEI)<input id="pdvBusca" placeholder="Ex.: iPhone 13, Preto, 3512..."></label>
      </div>
      <div id="pdvResultados" class="pdv-result"></div>
      <h5>Itens da venda</h5><div id="pdvCarrinho"></div>
    </section>
    <section class="card pdv-resumo"><div class="card-head"><span>Pagamento</span></div>
      <div class="form-grid uma">
        <label>Desconto (R$)<input id="pdvDesconto" type="number" step="0.01" value="0"></label>
        <label>Forma de pagamento<select id="pdvForma">${optN("formasPagamento")}</select></label>
        <label>Canal de venda<select id="pdvCanal">${optN("canais")}</select></label>
        <label>Tipo de venda<select id="pdvTipo">${optN("tiposVenda")}</select></label>
        <label>Entrega<select id="pdvEntrega">${optN("tiposEntrega")}</select></label>
      </div>
      <div class="pdv-total"><span>Total</span><strong id="pdvTotal">R$ 0,00</strong></div>
      <button class="btn btn-primary btn-lg" id="pdvFinalizar"><i class="fas fa-check"></i> Finalizar venda</button>
    </section></div>`;
};
PAGINAS_POS.pdv = () => {
  const disponiveis = () => DB.estoque.filter((e) => e.status === "Disponível" && e.quantidade > 0 && !carrinho.some((c) => c.produtoId === e.id && e.tipo === "Aparelho"));
  const atual = () => {
    const bruto = somar(carrinho, (i) => i.valor * i.qtd), total = Math.max(0, bruto - (+$("#pdvDesconto").value || 0));
    $("#pdvTotal").textContent = "R$ " + brl(total);
    $("#pdvCarrinho").innerHTML = carrinho.length ? `<div class="table-wrap"><table><thead><tr><th>Produto</th><th class="num">Qtd.</th><th class="num">Valor (R$)</th><th class="num">Subtotal (R$)</th><th></th></tr></thead><tbody>
      ${carrinho.map((i, k) => `<tr><td>${esc(i.descricao)}</td><td class="num">${i.tipo === "Aparelho" ? 1 : `<input class="mini" type="number" min="1" value="${i.qtd}" data-q="${k}">`}</td><td class="num"><input class="mini" type="number" step="0.01" value="${i.valor}" data-v="${k}"></td><td class="num">${brl(i.valor * i.qtd)}</td><td><button class="btn btn-xs" data-rm="${k}"><i class="fas fa-trash"></i></button></td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Nenhum item adicionado. Busque um produto acima.</p>';
  };
  const buscar = () => {
    const t = $("#pdvBusca").value.toLowerCase().trim();
    const res = disponiveis().filter((e) => !t || `${e.descricao} ${e.cor} ${e.imei} ${e.estado}`.toLowerCase().includes(t)).slice(0, 8);
    $("#pdvResultados").innerHTML = res.map((e) => `<button class="pdv-item" data-add="${e.id}"><b>${esc(e.descricao)}</b> <span>${e.tipo === "Aparelho" ? `${esc(e.cor)} · ${esc(e.estado)} · IMEI ${e.imei}` : `${e.quantidade} em estoque`}</span><strong>R$ ${brl(e.preco)}</strong></button>`).join("") || '<p class="muted">Nada encontrado.</p>';
  };
  $("#pdvBusca").oninput = buscar; buscar();
  $("#pdvResultados").onclick = (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return; const p = DB.estoque.find((x) => x.id == b.dataset.add);
    const ja = carrinho.find((c) => c.produtoId === p.id);
    if (ja) ja.qtd++; else carrinho.push({ produtoId: p.id, tipo: p.tipo, descricao: p.tipo === "Aparelho" ? `${p.descricao} ${p.cor} (${p.estado}) - IMEI ${p.imei}` : p.descricao, valor: p.preco, custo: p.custo, qtd: 1 });
    atual(); buscar();
  };
  $("#pdvCarrinho").oninput = (e) => { const t = e.target; if (t.dataset.q) carrinho[t.dataset.q].qtd = Math.max(1, +t.value || 1); if (t.dataset.v) carrinho[t.dataset.v].valor = +t.value || 0; $("#pdvTotal").textContent = "R$ " + brl(Math.max(0, somar(carrinho, (i) => i.valor * i.qtd) - (+$("#pdvDesconto").value || 0))); };
  $("#pdvCarrinho").onchange = atual;
  $("#pdvCarrinho").onclick = (e) => { const b = e.target.closest("[data-rm]"); if (b) { carrinho.splice(+b.dataset.rm, 1); atual(); buscar(); } };
  $("#pdvDesconto").oninput = atual;
  $("#pdvFinalizar").onclick = () => {
    if (!carrinho.length) return aviso("Adicione pelo menos um produto");
    const v = { cod: proximoId("vendas", "cod"), data: `${HOJE}T${agoraHora()}`, vendedorId: +$("#pdvVendedor").value, clienteId: +$("#pdvCliente").value,
      itens: carrinho.map(({ produtoId, descricao, valor, custo, qtd }) => ({ produtoId, descricao, valor, custo, qtd })), desconto: +$("#pdvDesconto").value || 0,
      forma: $("#pdvForma").value, canal: $("#pdvCanal").value, tipoVenda: $("#pdvTipo").value, entrega: $("#pdvEntrega").value, status: "Concluída", garantiaDias: carrinho[0].tipo === "Aparelho" ? 90 : 30 };
    v.itens.forEach((i) => { const p = DB.estoque.find((x) => x.id === i.produtoId); if (p.tipo === "Aparelho") p.status = "Vendido"; else p.quantidade = Math.max(0, p.quantidade - i.qtd);
      DB.movEstoque.push({ id: proximoId("movEstoque"), data: HOJE, produtoId: p.id, tipo: "Saída", quantidade: i.qtd, motivo: "Venda " + v.cod }); });
    DB.vendas.push(v);
    DB.receitas.push({ id: proximoId("receitas"), descricao: "Venda " + v.cod, categoria: "Vendas", valor: totalVenda(v), vencimento: HOJE, pago: true, forma: v.forma, contaId: v.forma === "Dinheiro" ? 3 : 1 });
    salvarDB();
    abrirModal(`<h4>Venda ${v.cod} concluída <button class="close" data-fechar>×</button></h4><div class="recibo">
      <p><b>Cliente:</b> ${esc(nomeDe("clientes", v.clienteId))}<br><b>Vendedor:</b> ${esc(nomeDe("vendedores", v.vendedorId))}<br><b>Data:</b> ${dataBR(v.data)}</p>
      ${tabelaHTML([{ l: "Produto" }, { l: "Qtd.", fmt: "num" }, { l: "Valor (R$)", fmt: "dinheiro" }], v.itens.map((i) => [i.descricao, i.qtd, i.valor * i.qtd]), { totais: false })}
      <p>Desconto: R$ ${brl(v.desconto)}<br><b>Total: R$ ${brl(totalVenda(v))}</b> (${esc(v.forma)})</p></div>
      <div class="modal-foot"><button class="btn" onclick="window.print()"><i class="fas fa-print"></i> Imprimir</button><button class="btn" data-fechar onclick="navegar()">Nova venda</button><a class="btn btn-primary" href="#/home" onclick="fecharModal()">Ir para a Tela Inicial</a></div>`);
  };
  atual();
};

/* ---------- KANBAN DE OS ---------- */
PAGINAS.kanban = () => `<section class="card"><div class="card-head"><span>Ordens de Serviço - Kanban <small class="muted">(arraste os cartões para mudar a situação)</small></span><a class="btn btn-primary" href="#/crud/os/novo"><i class="fas fa-plus"></i> Nova OS</a></div><div class="kanban" id="kanban"></div></section>`;
PAGINAS_POS.kanban = () => {
  const desenhar = () => {
    $("#kanban").innerHTML = DB.situacoesOS.map((s) => {
      const l = DB.os.filter((o) => o.situacao === s.nome).sort((a, b) => a.previsao.localeCompare(b.previsao));
      return `<div class="kcol" data-sit="${esc(s.nome)}"><div class="khead" style="border-color:${s.cor}">${esc(s.nome)} <span>${l.length}</span></div>
        ${l.map((o) => `<div class="kcard" draggable="true" data-cod="${o.cod}"><div class="kc-top"><b>OS ${o.cod}</b><span class="tag ${o.prioridade === "Urgente" ? "erro" : o.prioridade === "Alta" ? "alerta" : ""}">${esc(o.prioridade)}</span></div>
          <div>${esc(nomeDe("clientes", o.clienteId))}</div><small>${esc(o.aparelho)} · ${esc(o.defeito)}</small>
          <div class="kc-foot"><span class="${o.previsao < HOJE && !["Entregue", "Pronta"].includes(o.situacao) ? "vencida" : ""}"><i class="far fa-clock"></i> ${dataBR(o.previsao)}</span><span>R$ ${brl(o.valor)}</span></div></div>`).join("")}</div>`;
    }).join("");
  };
  desenhar();
  const k = $("#kanban"); let arrastando = null;
  k.ondragstart = (e) => { arrastando = e.target.dataset.cod; e.target.classList.add("drag"); };
  k.ondragover = (e) => { e.preventDefault(); const c = e.target.closest(".kcol"); $$(".kcol").forEach((x) => x.classList.toggle("over", x === c)); };
  k.ondrop = (e) => { e.preventDefault(); const c = e.target.closest(".kcol"); if (!c || !arrastando) return; const o = DB.os.find((x) => x.cod == arrastando); o.situacao = c.dataset.sit; salvarDB(); arrastando = null; desenhar(); aviso(`OS ${o.cod} → ${o.situacao}`); };
  k.ondragend = () => $$(".kcol").forEach((x) => x.classList.remove("over"));
  k.onclick = (e) => { const c = e.target.closest(".kcard"); if (!c) return; formularioCrud("os", DB.os.find((x) => x.cod == c.dataset.cod)); };
  window.aposSalvarCrud = desenhar;
};

/* ---------- DASHBOARDS ---------- */
const estadoDash = { ini: PERIODO_INI, fim: HOJE, vendedor: 1 };
function paginaDash(titulo, extraFiltro = "") {
  return `<section class="card"><div class="card-head"><span>${titulo}</span></div>
    <form class="filtros" id="dashFiltro"><label>Data Inicial<input type="date" name="ini" value="${estadoDash.ini}"></label><label>Data Final<input type="date" name="fim" value="${estadoDash.fim}"></label>${extraFiltro}<button class="btn btn-sm"><i class="fa fa-filter"></i> Filtrar</button></form>
    <div id="dash"></div></section>`;
}
function posDash(render) {
  const f = $("#dashFiltro");
  const desenhar = () => { const vs = DB.vendas.filter((v) => v.data.slice(0, 10) >= estadoDash.ini && v.data.slice(0, 10) <= estadoDash.fim); render(vs); };
  f.onsubmit = (e) => { e.preventDefault(); estadoDash.ini = f.ini.value; estadoDash.fim = f.fim.value; if (f.vendedor) estadoDash.vendedor = +f.vendedor.value; desenhar(); };
  desenhar(); window.redesenhar = desenhar;
}
const blocoGrafico = (id, titulo, meia = true) => `<div class="widget ${meia ? "half" : "full"}"><div class="widget-head">${titulo}</div><div class="widget-body"><canvas id="${id}"></canvas></div></div>`;

PAGINAS.dashOS = () => paginaDash("Dashboard de Ordens de Serviço");
PAGINAS_POS.dashOS = () => posDash(() => {
  const os = DB.os.filter((o) => o.abertura >= estadoDash.ini && o.abertura <= estadoDash.fim), venc = DB.os.filter((o) => o.previsao < HOJE && !["Entregue", "Pronta"].includes(o.situacao));
  $("#dash").innerHTML = `<div class="dd-grid dd-grid-4">${kpi("OS abertas no período", "fa-hammer", os.length)}${kpi("Em andamento", "fa-cogs", os.filter((o) => !["Entregue", "Pronta"].includes(o.situacao)).length)}${kpi("Prontas p/ retirada", "fa-check", os.filter((o) => o.situacao === "Pronta").length)}${kpi("Valor total", "fa-coins", brl(somar(os, (o) => o.valor)), { moeda: true })}</div>
    <div class="widgets">${blocoGrafico("g1", "OS por situação")}${blocoGrafico("g2", "Valor por técnico")}</div>
    <div class="dd-section-title">OS com previsão vencida (${venc.length})</div>${tabelaHTML([{ l: "OS" }, { l: "Cliente" }, { l: "Aparelho" }, { l: "Previsão", fmt: "data" }, { l: "Situação" }, { l: "Técnico" }], venc.map((o) => [o.cod, nomeDe("clientes", o.clienteId), o.aparelho, o.previsao, o.situacao, nomeDe("tecnicos", o.tecnicoId)]))}`;
  const s = [...agrupar(os, (o) => o.situacao)]; graficoPizza($("#g1"), s.map((x) => x[0]), s.map((x) => x[1].length), { moeda: false });
  const t = [...agrupar(os, (o) => nomeDe("tecnicos", o.tecnicoId))]; graficoBarras($("#g2"), t.map((x) => x[0]), t.map((x) => somar(x[1], (o) => o.valor)));
});

PAGINAS.dashVendedor = () => paginaDash("Dashboard do Vendedor", `<label>Vendedor<select name="vendedor">${DB.vendedores.map((v) => `<option value="${v.id}" ${v.id == estadoDash.vendedor ? "selected" : ""}>${esc(v.nome)}</option>`).join("")}</select></label>`);
PAGINAS_POS.dashVendedor = () => posDash((todas) => {
  const vs = todas.filter((v) => v.vendedorId == estadoDash.vendedor), vd = DB.vendedores.find((x) => x.id == estadoDash.vendedor), fat = somar(vs, totalVenda);
  const meta = DB.metas.find((m) => m.vendedorId == vd.id && m.mes === estadoDash.fim.slice(0, 7)), pm = meta ? (fat / meta.valor) * 100 : 0;
  $("#dash").innerHTML = `<div class="dd-grid dd-grid-4">${kpisVendas(vs).join("")}</div><div class="dd-grid dd-grid-3">${kpi("Meta do mês", "fa-bullseye", meta ? brl(meta.valor) : "-", { moeda: !!meta, compact: true })}${kpi("% da meta", "fa-percentage", pm.toFixed(1).replace(".", ","), { compact: true, barra: pm, unidade: "<small>%</small>" })}${kpi("Comissão estimada", "fa-money-bill", brl((fat * vd.comissao) / 100), { moeda: true, compact: true })}</div>
    <div class="widgets">${blocoGrafico("g1", "Vendas por dia")}${blocoGrafico("g2", "Formas de pagamento")}</div>`;
  const d = [...agrupar([...vs].sort((a, b) => a.data.localeCompare(b.data)), diaDe)]; graficoBarras($("#g1"), d.map((x) => x[0]), d.map((x) => somar(x[1], totalVenda)));
  const f = [...agrupar(vs, (v) => v.forma)]; graficoPizza($("#g2"), f.map((x) => x[0]), f.map((x) => somar(x[1], totalVenda)));
});

PAGINAS.dashProjecao = () => paginaDash("Dashboard Analítico de Projeções");
PAGINAS_POS.dashProjecao = () => posDash(() => {
  const fim = estadoDash.fim, mes = DB.vendas.filter((v) => v.data.slice(0, 10) >= inicioMes(fim) && v.data.slice(0, 10) <= fim);
  const ant = addDias(inicioMes(fim), -1), mesAnt = DB.vendas.filter((v) => v.data.slice(0, 7) === ant.slice(0, 7));
  const diaN = +fim.slice(8), diasMes = new Date(+fim.slice(0, 4), +fim.slice(5, 7), 0).getDate();
  const fat = somar(mes, totalVenda), proj = (fat / diaN) * diasMes, fatAnt = somar(mesAnt, totalVenda), varp = fatAnt ? ((proj - fatAnt) / fatAnt) * 100 : 0;
  $("#dash").innerHTML = `<div class="dd-grid dd-grid-4">${kpi("Faturamento no mês", "fa-chart-line", brl(fat), { moeda: true })}${kpi("Projeção de fechamento", "fa-magic", brl(proj), { moeda: true })}${kpi("Mês anterior", "fa-history", brl(fatAnt), { moeda: true })}${kpi("Variação projetada", "fa-percentage", varp.toFixed(1).replace(".", ","), { unidade: "<small>%</small>" })}</div>
    <div class="widgets">${blocoGrafico("g1", "Faturamento acumulado no mês (real)", false)}</div>`;
  let ac = 0; const labels = [], vals = [];
  for (let d = 1; d <= diaN; d++) { const iso = fim.slice(0, 8) + p2(d); ac += somar(mes.filter((v) => v.data.startsWith(iso)), totalVenda); labels.push(p2(d)); vals.push(ac); }
  graficoBarras($("#g1"), labels, vals, { linha: true });
});

PAGINAS.dashMetas = () => paginaDash("Dashboard de Metas");
PAGINAS_POS.dashMetas = () => posDash(() => {
  // mostra cada mês do período filtrado, do mais recente para o mais antigo
  const meses = [...new Set(DB.metas.map((m) => m.mes))].filter((m) => m >= estadoDash.ini.slice(0, 7) && m <= estadoDash.fim.slice(0, 7)).sort().reverse();
  $("#dash").innerHTML = meses.map((mes) => `<h5>Metas de ${mes.slice(5)}/${mes.slice(0, 4)}${mes === HOJE.slice(0, 7) ? " (mês atual, em andamento)" : ""}</h5><div class="metas">${DB.metas.filter((m) => m.mes === mes).map((m) => {
    const r = somar(DB.vendas.filter((v) => v.vendedorId == m.vendedorId && v.data.startsWith(mes)), totalVenda), p = (r / m.valor) * 100;
    return `<div class="meta"><div class="meta-top"><b>${esc(nomeDe("vendedores", m.vendedorId))}</b><span>R$ ${brl(r)} de R$ ${brl(m.valor)}</span></div><div class="kpi-bar grande"><span style="width:${Math.min(100, p)}%"></span></div><small>${Math.round(p)}% da meta</small></div>`;
  }).join("")}</div>`).join("") || "<p>Nenhuma meta cadastrada no período (cadastre em Vendas › Configurações › Metas).</p>";
});

function numeroFake(seed) { let x = Math.sin(seed) * 10000; return x - Math.floor(x); }
PAGINAS.dashAds = () => paginaDash("Dashboard de Performance (Meta Ads)");
PAGINAS_POS.dashAds = () => posDash(() => {
  const camps = ["Black Friday iPhone", "Seminovos com garantia", "Assistência técnica", "Acessórios em promoção"].map((n, i) => { const imp = Math.round(8000 + numeroFake(i + 1) * 30000), cliques = Math.round(imp * (0.01 + numeroFake(i + 7) * 0.03)), gasto = Math.round(150 + numeroFake(i + 3) * 600), conv = Math.round(cliques * (0.02 + numeroFake(i + 11) * 0.05)); return [n, imp, cliques, (cliques / imp) * 100, gasto, conv, gasto / Math.max(1, conv)]; });
  $("#dash").innerHTML = `<div class="dd-grid dd-grid-4">${kpi("Investimento", "fa-dollar-sign", brl(somar(camps, (c) => c[4])), { moeda: true })}${kpi("Impressões", "fa-eye", int(somar(camps, (c) => c[1])))}${kpi("Cliques", "fa-mouse-pointer", int(somar(camps, (c) => c[2])))}${kpi("Conversões", "fa-shopping-cart", int(somar(camps, (c) => c[5])))}</div>
    <div class="widgets">${blocoGrafico("g1", "Investimento por campanha", false)}</div>${tabelaHTML([{ l: "Campanha" }, { l: "Impressões", fmt: "num", total: true }, { l: "Cliques", fmt: "num", total: true }, { l: "CTR", fmt: "pct" }, { l: "Investido (R$)", fmt: "dinheiro", total: true }, { l: "Conversões", fmt: "num", total: true }, { l: "Custo por conversão (R$)", fmt: "dinheiro" }], camps)}`;
  graficoBarras($("#g1"), camps.map((c) => c[0]), camps.map((c) => c[4]), { horizontal: true, h: 160 });
});

PAGINAS.dashAcessos = () => paginaDash("Dashboard de acessos do catálogo online");
PAGINAS_POS.dashAcessos = () => posDash(() => {
  const dias = []; for (let d = estadoDash.ini; d <= estadoDash.fim; d = addDias(d, 1)) dias.push(d);
  const vis = dias.map((d) => Math.round(40 + numeroFake(+d.replace(/-/g, "")) * 120));
  const top = DB.catalogo.filter((c) => c.publicado).map((c) => [nomeDe("modelos", c.modeloId), Math.round(numeroFake(c.modeloId * 3) * 300)]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  $("#dash").innerHTML = `<div class="dd-grid dd-grid-3">${kpi("Visitas", "fa-eye", int(somar(vis, (x) => x)))}${kpi("Média por dia", "fa-chart-line", int(somar(vis, (x) => x) / Math.max(1, vis.length)))}${kpi("Cliques no WhatsApp", "fa-comment", int(somar(vis, (x) => x) * 0.08))}</div>
    <div class="widgets">${blocoGrafico("g1", "Visitas por dia")}${blocoGrafico("g2", "Produtos mais vistos")}</div>`;
  graficoBarras($("#g1"), dias.map((d) => dataBR(d).slice(0, 5)), vis, { moeda: false, linha: true });
  graficoBarras($("#g2"), top.map((t) => t[0]), top.map((t) => t[1]), { moeda: false, horizontal: true, h: 280 });
});

/* ---------- SIMULADORES ---------- */
const FATOR_ESTADO = { Novo: 1, Seminovo: 0.85, Vitrine: 0.95, Recondicionado: 0.75, "Com defeito": 0.45 };
PAGINAS.simUpgrade = () => `<section class="card"><div class="card-head"><span><i class="fas fa-calculator"></i> Simulador de Upgrade</span></div>
  <div class="form-grid">
    <label>Aparelho do cliente (entrada)<select id="suModelo">${DB.precosDia.map((p) => `<option value="${p.id}">${esc(nomeDe("modelos", p.modeloId))}</option>`).join("")}</select></label>
    <label>Estado do aparelho do cliente<select id="suEstado">${Object.keys(FATOR_ESTADO).filter((e) => e !== "Novo").map((e) => `<option>${e}</option>`).join("")}</select></label>
    <label class="full">Aparelho que o cliente vai levar<select id="suNovo">${DB.estoque.filter((e) => e.tipo === "Aparelho" && e.status === "Disponível").sort((a, b) => a.descricao.localeCompare(b.descricao)).map((e) => `<option value="${e.id}">${esc(e.descricao)} ${esc(e.cor)} (${e.estado}) — R$ ${brl(e.preco)}</option>`).join("")}</select></label>
    <label>Parcelas no cartão<select id="suParc">${Array.from({ length: 12 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select></label>
  </div><div id="suRes"></div></section>`;
PAGINAS_POS.simUpgrade = () => {
  const calc = () => {
    const pd = DB.precosDia.find((p) => p.id == $("#suModelo").value), aval = Math.round((pd.compraUsado * FATOR_ESTADO[$("#suEstado").value]) / 0.85 / 50) * 50;
    const novo = DB.estoque.find((e) => e.id == $("#suNovo").value), dif = Math.max(0, novo.preco - aval), n = +$("#suParc").value, taxa = n === 1 ? 3.5 : 3.5 + (n - 1) * 1.2, total = dif / (1 - taxa / 100);
    $("#suRes").innerHTML = `<div class="dd-grid dd-grid-4">${kpi("Avaliação do usado", "fa-mobile-alt", brl(aval), { moeda: true })}${kpi("Preço do novo", "fa-tag", brl(novo.preco), { moeda: true })}${kpi("Diferença a pagar", "fa-exchange-alt", brl(dif), { moeda: true })}${kpi(`${n}x no cartão (taxa ${taxa.toFixed(2)}%)`, "fa-credit-card", brl(total / n), { moeda: true, unidade: `<small> /mês · total R$ ${brl(total)}</small>` })}</div>`;
  };
  $$("#suModelo,#suEstado,#suNovo,#suParc").forEach((x) => (x.onchange = calc)); calc();
};
PAGINAS.simTaxa = () => `<section class="card"><div class="card-head"><span><i class="fas fa-credit-card"></i> Simulador de Taxa de Cartão</span></div>
  <div class="form-grid"><label>Valor que a loja quer receber (R$)<input id="stValor" type="number" step="0.01" value="1000"></label>
  <label>Taxa do débito (%)<input id="stDeb" type="number" step="0.01" value="1.5"></label><label>Taxa do crédito à vista (%)<input id="stCred" type="number" step="0.01" value="3.5"></label><label>Acréscimo por parcela (%)<input id="stParc" type="number" step="0.01" value="1.2"></label></div><div id="stRes"></div></section>`;
PAGINAS_POS.simTaxa = () => {
  const calc = () => {
    const v = +$("#stValor").value || 0, linhas = [["Débito", 1, +$("#stDeb").value]];
    for (let n = 1; n <= 12; n++) linhas.push([n === 1 ? "Crédito à vista" : `Crédito ${n}x`, n, +$("#stCred").value + (n - 1) * +$("#stParc").value]);
    $("#stRes").innerHTML = tabelaHTML([{ l: "Modalidade" }, { l: "Taxa", fmt: "pct" }, { l: "Cobrar do cliente (R$)", fmt: "dinheiro" }, { l: "Valor da parcela (R$)", fmt: "dinheiro" }, { l: "Loja recebe (R$)", fmt: "dinheiro" }],
      linhas.map(([m, n, t]) => { const c = v / (1 - t / 100); return [m, t, Math.ceil(c / 10) * 10, Math.ceil(c / n), v]; }), { totais: false });
  };
  $$("#stValor,#stDeb,#stCred,#stParc").forEach((x) => (x.oninput = calc)); calc();
};

/* ---------- ESTOQUE: IMEI e inventário ---------- */
PAGINAS.imei = () => `<section class="card"><div class="card-head"><span>Histórico de IMEI</span></div>
  <div class="filtros"><label class="grow">IMEI<input id="imeiBusca" list="imeis" placeholder="Digite ou escolha um IMEI"></label><datalist id="imeis">${DB.estoque.filter((e) => e.imei).map((e) => `<option value="${e.imei}">${esc(e.descricao)}</option>`).join("")}</datalist></div><div id="imeiRes"><p class="muted">Escolha um IMEI para ver o histórico.</p></div></section>`;
PAGINAS_POS.imei = () => {
  $("#imeiBusca").oninput = (e) => {
    const p = DB.estoque.find((x) => x.imei === e.target.value.trim()); if (!p) return ($("#imeiRes").innerHTML = '<p class="muted">IMEI não encontrado.</p>');
    const ev = [[p.entrada, "Entrada no estoque", `Fornecedor: ${nomeDe("fornecedores", p.fornecedorId)} · custo R$ ${brl(p.custo)}`]];
    DB.certificados.filter((c) => c.produtoId === p.id).forEach((c) => ev.push([c.data, "Consulta de procedência", "Resultado: " + c.resultado]));
    DB.vendas.filter((v) => v.itens.some((i) => i.produtoId === p.id)).forEach((v) => ev.push([v.data.slice(0, 10), "Vendido", `Venda ${v.cod} para ${nomeDe("clientes", v.clienteId)} por R$ ${brl(totalVenda(v))}`]));
    $("#imeiRes").innerHTML = `<h4>${esc(p.descricao)} ${esc(p.cor)} — ${esc(p.estado)} <span class="tag ${p.status === "Vendido" ? "" : "ok"}">${p.status}</span></h4><ul class="timeline">${ev.sort((a, b) => a[0].localeCompare(b[0])).map(([d, t, x]) => `<li><b>${dataBR(d)}</b> — ${t}<br><small>${esc(x)}</small></li>`).join("")}</ul>`;
  };
};
PAGINAS.inventario = () => `<section class="card"><div class="card-head"><span>Inventário <small class="muted">— marque os aparelhos encontrados e conte os acessórios</small></span><button class="btn btn-primary" id="invFim"><i class="fas fa-check"></i> Finalizar inventário</button></div>
  <div class="dd-grid dd-grid-3" id="invKpis"></div>
  <h5>Aparelhos</h5><div class="table-wrap"><table><thead><tr><th>OK</th><th>Produto</th><th>Cor</th><th>IMEI</th></tr></thead><tbody>${DB.estoque.filter((e) => e.tipo === "Aparelho" && e.status === "Disponível").map((e) => `<tr><td><input type="checkbox" data-ap="${e.id}"></td><td>${esc(e.descricao)}</td><td>${esc(e.cor)}</td><td>${e.imei}</td></tr>`).join("")}</tbody></table></div>
  <h5>Acessórios</h5><div class="table-wrap"><table><thead><tr><th>Produto</th><th class="num">No sistema</th><th class="num">Contado</th><th class="num">Diferença</th></tr></thead><tbody>${DB.estoque.filter((e) => e.tipo === "Acessório").map((e) => `<tr><td>${esc(e.descricao)}</td><td class="num">${e.quantidade}</td><td class="num"><input class="mini" type="number" min="0" value="${e.quantidade}" data-ac="${e.id}"></td><td class="num" id="dif${e.id}">0</td></tr>`).join("")}</tbody></table></div></section>`;
PAGINAS_POS.inventario = () => {
  const kp = () => { const t = $$("[data-ap]").length, ok = $$("[data-ap]:checked").length; $("#invKpis").innerHTML = kpi("Aparelhos esperados", "fa-mobile-alt", t, { compact: true }) + kpi("Conferidos", "fa-check", ok, { compact: true, barra: t ? (ok / t) * 100 : 0 }) + kpi("Não encontrados", "fa-question", t - ok, { compact: true }); };
  $("#conteudo").onchange = kp; $("#conteudo").oninput = (e) => { const i = e.target.dataset.ac; if (i) { const p = DB.estoque.find((x) => x.id == i); $("#dif" + i).textContent = (+e.target.value || 0) - p.quantidade; } };
  $("#invFim").onclick = () => confirmar("Aplicar os ajustes de quantidade dos acessórios?", () => {
    let n = 0; $$("[data-ac]").forEach((inp) => { const p = DB.estoque.find((x) => x.id == inp.dataset.ac), novo = +inp.value || 0; if (novo !== p.quantidade) { DB.movEstoque.push({ id: proximoId("movEstoque"), data: HOJE, produtoId: p.id, tipo: "Ajuste", quantidade: novo - p.quantidade, motivo: "Inventário" }); p.quantidade = novo; n++; } });
    salvarDB(); aviso(`Inventário finalizado: ${n} ajuste(s)`); navegar();
  });
  kp();
};

/* ---------- FINANCEIRO ---------- */
const estadoFin = { ini: PERIODO_INI, fim: HOJE };
PAGINAS.fluxo = () => `<section class="card"><div class="card-head"><span>Movimentações Financeiras</span></div>${filtroPeriodo("finFiltro", estadoFin.ini, estadoFin.fim)}<div id="finRes"></div></section>`;
PAGINAS_POS.fluxo = () => {
  const desenhar = () => {
    const mov = [...DB.receitas.filter((r) => r.pago).map((r) => [r.vencimento, r.descricao, r.categoria, r.valor]), ...DB.despesas.filter((d) => d.pago).map((d) => [d.vencimento, d.descricao, d.categoria, -d.valor])].filter((m) => m[0] >= estadoFin.ini && m[0] <= estadoFin.fim).sort((a, b) => a[0].localeCompare(b[0]));
    let s = 0; const linhas = mov.map((m) => { s += m[3]; return [m[0], m[1], m[2], m[3] > 0 ? m[3] : 0, m[3] < 0 ? -m[3] : 0, s]; });
    const dias = [...agrupar(linhas, (l) => l[0])].map(([d, l]) => [dataBR(d).slice(0, 5), l[l.length - 1][5]]);
    $("#finRes").innerHTML = `<div class="dd-grid dd-grid-3">${kpi("Entradas", "fa-arrow-down", brl(somar(linhas, (l) => l[3])), { moeda: true })}${kpi("Saídas", "fa-arrow-up", brl(somar(linhas, (l) => l[4])), { moeda: true })}${kpi("Saldo do período", "fa-balance-scale", brl(s), { moeda: true })}</div>
      <div class="widget"><div class="widget-head">Saldo acumulado</div><div class="widget-body"><canvas id="g1"></canvas></div></div>
      ${tabelaHTML([{ l: "Data", fmt: "data" }, { l: "Descrição" }, { l: "Categoria" }, { l: "Entrada (R$)", fmt: "dinheiro", total: true }, { l: "Saída (R$)", fmt: "dinheiro", total: true }, { l: "Saldo (R$)", fmt: "dinheiro" }], linhas)}`;
    graficoBarras($("#g1"), dias.map((d) => d[0]), dias.map((d) => d[1]), { linha: true });
  };
  const f = $("#finFiltro"); f.onsubmit = (e) => { e.preventDefault(); estadoFin.ini = f.ini.value; estadoFin.fim = f.fim.value; desenhar(); }; desenhar(); window.redesenhar = desenhar;
};
PAGINAS.conciliacao = () => `<section class="card"><div class="card-head"><span>Conciliação Bancária — ${esc(DB.bancos[0].nome)}</span></div><p class="muted">Extrato do banco x lançamentos do sistema. Marque os itens conferidos.</p><div id="concRes"></div></section>`;
PAGINAS_POS.conciliacao = () => {
  let ok = {}; try { ok = JSON.parse(localStorage.getItem("demo_mp_conc") || "{}"); } catch (e) {}
  const ext = [...DB.receitas.filter((r) => r.contaId === 1 && r.vencimento >= addDias(HOJE, -10)).map((r) => ["R" + r.id, r.vencimento, r.descricao, r.valor]), ...DB.despesas.filter((d) => d.pago && d.vencimento >= addDias(HOJE, -30)).map((d) => ["D" + d.id, d.vencimento, d.descricao, -d.valor])].sort((a, b) => b[1].localeCompare(a[1]));
  const desenhar = () => {
    const c = ext.filter((e) => ok[e[0]]).length;
    $("#concRes").innerHTML = `<div class="dd-grid dd-grid-3">${kpi("Lançamentos no extrato", "fa-list", ext.length, { compact: true })}${kpi("Conciliados", "fa-check", c, { compact: true, barra: (c / ext.length) * 100 })}${kpi("Pendentes", "fa-clock", ext.length - c, { compact: true })}</div>
      <div class="table-wrap"><table><thead><tr><th>Conciliado</th><th>Data</th><th>Descrição</th><th class="num">Valor (R$)</th></tr></thead><tbody>${ext.map((e) => `<tr><td><input type="checkbox" data-c="${e[0]}" ${ok[e[0]] ? "checked" : ""}></td><td>${dataBR(e[1])}</td><td>${esc(e[2])}</td><td class="num" style="color:${e[3] < 0 ? "#e53935" : "#16a34a"}">${brl(e[3])}</td></tr>`).join("")}</tbody></table></div>`;
  };
  $("#concRes").onchange = (e) => { if (e.target.dataset.c) { ok[e.target.dataset.c] = e.target.checked; try { localStorage.setItem("demo_mp_conc", JSON.stringify(ok)); } catch (er) {} desenhar(); } };
  desenhar();
};
let mesCal = HOJE.slice(0, 7);
PAGINAS.calendario = () => `<section class="card"><div class="card-head"><span>Calendário financeiro</span><div class="acoes"><button class="btn" data-m="-1">‹</button><b id="calMes"></b><button class="btn" data-m="1">›</button></div></div>
  <div class="legenda"><span class="ev desp">Conta a pagar</span><span class="ev pago">Conta paga</span><span class="ev os">Previsão de OS</span></div><div id="cal"></div><div id="calDia"></div></section>`;
PAGINAS_POS.calendario = () => {
  const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const eventos = (d) => [...DB.despesas.filter((x) => x.vencimento === d).map((x) => [x.pago ? "pago" : "desp", `${x.descricao} — R$ ${brl(x.valor)}`]), ...DB.os.filter((o) => o.previsao === d && o.situacao !== "Entregue").map((o) => ["os", `OS ${o.cod} — ${o.aparelho}`])];
  const desenhar = () => {
    const [a, m] = mesCal.split("-").map(Number), prim = new Date(a, m - 1, 1).getDay(), dias = new Date(a, m, 0).getDate();
    $("#calMes").textContent = ` ${meses[m - 1]} ${a} `;
    let h = '<div class="cal">' + ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => `<div class="cal-h">${d}</div>`).join("") + '<div class="cal-d vazio"></div>'.repeat(prim);
    for (let d = 1; d <= dias; d++) { const iso = `${mesCal}-${p2(d)}`, ev = eventos(iso); h += `<div class="cal-d ${iso === HOJE ? "hoje" : ""}" data-d="${iso}"><b>${d}</b>${ev.slice(0, 3).map(([t, x]) => `<span class="ev ${t}">${esc(x)}</span>`).join("")}${ev.length > 3 ? `<small>+${ev.length - 3}</small>` : ""}</div>`; }
    $("#cal").innerHTML = h + "</div>";
  };
  $(".card-head .acoes").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; const [a, m] = mesCal.split("-").map(Number), d = new Date(a, m - 1 + +b.dataset.m, 1); mesCal = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; desenhar(); };
  $("#cal").onclick = (e) => { const c = e.target.closest("[data-d]"); if (!c) return; const ev = eventos(c.dataset.d); $("#calDia").innerHTML = `<h5>${dataBR(c.dataset.d)}</h5>` + (ev.map(([t, x]) => `<div class="ev ${t}">${esc(x)}</div>`).join("") || '<p class="muted">Nada neste dia.</p>'); };
  desenhar();
};
PAGINAS.dre = () => `<section class="card"><div class="card-head"><span>DRE Gerencial</span></div>${filtroPeriodo("dreFiltro", estadoFin.ini, estadoFin.fim)}<div id="dreRes"></div></section>`;
PAGINAS_POS.dre = () => {
  const desenhar = () => {
    const { ini, fim } = estadoFin, vs = DB.vendas.filter((v) => v.data.slice(0, 10) >= ini && v.data.slice(0, 10) <= fim), os = DB.os.filter((o) => o.previsao >= ini && o.previsao <= fim && o.situacao === "Entregue");
    const desp = DB.despesas.filter((d) => d.vencimento >= ini && d.vencimento <= fim && d.categoria !== "Fornecedores");
    const rv = somar(vs, (v) => totalVenda(v) + v.desconto), desc = somar(vs, (v) => v.desconto), ros = somar(os, (o) => o.valor);
    const taxas = somar(vs, (v) => (totalVenda(v) * ((DB.formasPagamento.find((f) => f.nome === v.forma) || {}).taxa || 0)) / 100);
    const liq = rv - desc + ros - taxas, cmv = somar(vs, custoVenda), cos = somar(os, (o) => o.custo), bruto = liq - cmv - cos;
    const cats = [...agrupar(desp, (d) => d.categoria)].map(([k, l]) => [k, somar(l, (d) => d.valor)]), td = somar(cats, (c) => c[1]), res = bruto - td;
    const L = (t, v, cls = "") => `<tr class="${cls}"><td>${t}</td><td class="num ${v < 0 ? "neg" : ""}">${brl(v)}</td><td class="num">${rv + ros ? ((v / (rv + ros)) * 100).toFixed(1) + "%" : "-"}</td></tr>`;
    $("#dreRes").innerHTML = `<div class="table-wrap"><table class="dre"><thead><tr><th>Conta</th><th class="num">Valor (R$)</th><th class="num">% receita</th></tr></thead><tbody>
      ${L("Receita bruta de vendas", rv)}${L("Receita de serviços (OS entregues)", ros)}${L("(-) Descontos concedidos", -desc)}${L("(-) Taxas de cartão", -taxas)}${L("= Receita líquida", liq, "sub")}
      ${L("(-) Custo das mercadorias vendidas", -cmv)}${L("(-) Custo de peças/serviços", -cos)}${L("= Lucro bruto", bruto, "sub")}
      ${cats.map(([k, v]) => L("(-) " + k, -v)).join("")}${L("= Resultado do período", res, "total")}</tbody></table></div>`;
  };
  const f = $("#dreFiltro"); f.onsubmit = (e) => { e.preventDefault(); estadoFin.ini = f.ini.value; estadoFin.fim = f.fim.value; desenhar(); }; desenhar();
};

/* ---------- FERRAMENTAS ---------- */
PAGINAS.alertas = () => { const a = alertasSistema(); return `<section class="card"><div class="card-head"><span>Central de alertas (${a.length})</span></div>${a.map((x) => `<a class="alerta" href="#/${x.rota}"><i class="fas ${x.icone}" style="color:${x.cor}"></i> ${esc(x.texto)} <i class="fas fa-angle-right" style="margin-left:auto"></i></a>`).join("") || "<p>Nenhum alerta.</p>"}</section>`; };
PAGINAS.score = () => `<section class="card"><div class="card-head"><span>Consulta Score</span></div>
  <div class="filtros"><label>Cliente<select id="scCli"><option value="">Digitar CPF</option>${DB.clientes.slice(1).map((c) => `<option value="${c.cpf}">${esc(c.nome)}</option>`).join("")}</select></label><label class="grow">CPF<input id="scCpf" placeholder="000.000.000-00"></label><button class="btn btn-primary" id="scBtn">Consultar</button></div><div id="scRes"></div></section>`;
PAGINAS_POS.score = () => {
  $("#scCli").onchange = (e) => ($("#scCpf").value = e.target.value);
  $("#scBtn").onclick = () => {
    const cpf = $("#scCpf").value.replace(/\D/g, ""); if (cpf.length !== 11) return aviso("Digite um CPF com 11 dígitos");
    const sc = Math.round(300 + numeroFake(+cpf.slice(0, 9)) * 700), r = sc >= 700 ? ["Baixo risco", "ok"] : sc >= 500 ? ["Risco moderado", "alerta"] : ["Alto risco", "erro"];
    $("#scRes").innerHTML = `<div class="dd-grid dd-grid-3">${kpi("Score", "fa-chart-line", sc, { barra: sc / 10 })}${kpi("Classificação", "fa-shield-alt", `<span class="tag ${r[1]}">${r[0]}</span>`)}${kpi("Crediário sugerido", "fa-hand-holding-usd", brl(sc >= 700 ? 3000 : sc >= 500 ? 1200 : 0), { moeda: true })}</div>`;
  };
};
const APPS = [["WhatsApp Business", "fa-comment", "Envio automático de mensagens"], ["Mercado Livre", "fa-store", "Publicar produtos no marketplace"], ["Meta Ads", "fa-bullhorn", "Acompanhar anúncios"], ["Emissor NF-e", "fa-file-invoice", "Emissão fiscal"], ["Seguros", "fa-shield-alt", "Venda de seguro de aparelho"], ["Consulta IMEI", "fa-mobile-alt", "Procedência de aparelhos"], ["Assinatura digital", "fa-signature", "Termos assinados pelo celular"], ["Maquininha TEF", "fa-credit-card", "Integração com POS"]];
PAGINAS.apps = () => { let on = {}; try { on = JSON.parse(localStorage.getItem("demo_mp_apps") || "{}"); } catch (e) {}
  return `<section class="card"><div class="card-head"><span>Loja de apps</span></div><div class="cards-grid">${APPS.map(([n, i, d], k) => `<div class="app-card"><i class="fas ${i}"></i><b>${n}</b><small>${d}</small><button class="btn ${on[k] ? "" : "btn-primary"}" data-app="${k}">${on[k] ? "Instalado ✓" : "Instalar"}</button></div>`).join("")}</div></section>`; };
PAGINAS_POS.apps = () => { $("#conteudo").onclick = (e) => { const b = e.target.closest("[data-app]"); if (!b) return; let on = {}; try { on = JSON.parse(localStorage.getItem("demo_mp_apps") || "{}"); on[b.dataset.app] = !on[b.dataset.app]; localStorage.setItem("demo_mp_apps", JSON.stringify(on)); } catch (er) {} navegar(); }; };
PAGINAS.carteira = () => { const mov = DB.seguros.map((s) => [s.inicio, `Comissão seguro - venda ${s.vendaCod}`, s.valor * 0.3]); const saldo = somar(mov, (m) => m[2]);
  return `<section class="card"><div class="card-head"><span>Carteira</span></div><div class="dd-grid dd-grid-3">${kpi("Saldo disponível", "fa-wallet", brl(saldo), { moeda: true })}${kpi("A receber", "fa-clock", brl(saldo * 0.4), { moeda: true })}${kpi("Movimentações", "fa-list", mov.length)}</div>
  ${tabelaHTML([{ l: "Data", fmt: "data" }, { l: "Descrição" }, { l: "Valor (R$)", fmt: "dinheiro", total: true }], mov)}</section>`; };
function cardsDoMenu(titulo) {
  // página central: todos os grupos de telas de "Relatórios" ou "Configurações", com filtro
  return `<div class="filtros"><label class="grow">Procurar<input id="centralBusca" placeholder="Digite para filtrar..." autocomplete="off"></label></div>` +
    CENTRAIS[titulo].map(([g, i, , itens]) => `<div class="central-grupo"><h5><i class="fas ${i}"></i> ${esc(g)}</h5><div class="cards-grid">${folhas(itens).map((f) => `<a class="app-card link" href="#/${f.rota}"><i class="fas ${f.icone}"></i><b>${esc(f.texto)}</b></a>`).join("")}</div></div>`).join("");
}
function posCentral() {
  $("#centralBusca").oninput = (e) => {
    const t = semAcento(e.target.value.trim());
    $$(".central-grupo").forEach((g) => { let n = 0; $$(".app-card", g).forEach((c) => { const ok = !t || semAcento(c.textContent).includes(t); c.style.display = ok ? "" : "none"; n += ok; }); g.style.display = n ? "" : "none"; });
  };
}
PAGINAS.relHome = () => `<section class="card"><div class="card-head"><span>Todos os relatórios e dashboards</span></div>${cardsDoMenu("Relatórios")}</section>`;
PAGINAS.configHome = () => `<section class="card"><div class="card-head"><span>Todos os cadastros e parâmetros</span></div>${cardsDoMenu("Configurações")}</section>`;
PAGINAS_POS.relHome = posCentral;
PAGINAS_POS.configHome = posCentral;
PAGINAS.emBreve = () => `<section class="card vazio-grande"><i class="fas fa-coins"></i><h3>Cashback — em breve</h3><p>Esta funcionalidade ainda não está disponível.</p></section>`;
PAGINAS.ajuda = () => `<section class="card"><div class="card-head"><span>Manual do usuário (resumo)</span></div><ol class="manual">
  <li><b>Vender:</b> Vendas › Venda - PDV › Nova venda. Busque o produto, escolha cliente, vendedor e pagamento e finalize.</li>
  <li><b>Cadastrar aparelho:</b> Compras / Estoque › Estoque Atual › Novo. Informe modelo, cor, estado, IMEI, custo e preço.</li>
  <li><b>Ordem de serviço:</b> Ordem de Serviço › Nova. Acompanhe no Kanban arrastando os cartões.</li>
  <li><b>Financeiro:</b> lance despesas e receitas; veja o saldo em Movimentações Financeiras e o resultado no DRE.</li>
  <li><b>Relatórios:</b> escolha o período no filtro e use "Exportar" para baixar em CSV (abre no Excel).</li></ol></section>`;
PAGINAS.atualizacoes = () => `<section class="card"><div class="card-head"><span>Atualizações do sistema</span></div><ul class="timeline">
  <li><b>${dataBR(addDias(HOJE, -2))}</b> — Novo módulo de comissões</li><li><b>${dataBR(addDias(HOJE, -9))}</b> — Ferramentas da venda agrupadas em um menu</li><li><b>${dataBR(addDias(HOJE, -20))}</b> — Integração com Meta Ads</li></ul></section>`;
