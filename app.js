/* =========================================================
   NÚCLEO: dados salvos no navegador, navegação, telas genéricas.
   ========================================================= */
const CHAVE_DB = "demo_mp_db_v4"; // mude o nome para forçar todos a recarregarem os dados
let DB = carregarDB();

function carregarDB() {
  try { const s = localStorage.getItem(CHAVE_DB); if (s) return JSON.parse(s); } catch (e) {}
  return gerarBase();
}
function salvarDB() { try { localStorage.setItem(CHAVE_DB, JSON.stringify(DB)); } catch (e) {} }
function resetarDados() {
  try { Object.keys(localStorage).filter((k) => k.startsWith("demo_mp")).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
  DB = gerarBase(); aviso("Dados iniciais restaurados"); navegar();
}

/* ---------- utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const brl = (n) => Math.round(+n || 0).toLocaleString("pt-BR"); // valores sem centavos, mais fáceis de ler na apresentação
const int = (n) => Math.round(+n || 0).toLocaleString("pt-BR");
const dataBR = (iso) => { if (!iso) return "-"; const [d, h] = String(iso).split("T"); const [a, m, dia] = d.split("-"); return `${dia}/${m}/${a}${h ? " " + h : ""}`; };
const p2 = (n) => String(n).padStart(2, "0");
const addDias = (iso, d) => { const x = new Date(iso + "T12:00"); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`; };
const inicioMes = (iso) => iso.slice(0, 8) + "01";
const PERIODO_INI = addDias(HOJE, -29); // filtros começam nos últimos 30 dias
const agoraHora = () => { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const somar = (lista, f) => lista.reduce((s, x) => s + (+f(x) || 0), 0);
function agrupar(lista, chaveFn) { const m = new Map(); lista.forEach((x) => { const k = chaveFn(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; }
function proximoId(tabela, chave = "id") { return Math.max(0, ...(DB[tabela] || []).map((x) => +x[chave] || 0)) + 1; }

function aviso(txt) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = txt;
  document.body.appendChild(t); setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2200);
}
function confirmar(txt, sim) {
  abrirModal(`<h4>Confirmar</h4><p>${esc(txt)}</p><div class="modal-foot"><button class="btn" data-fechar>Cancelar</button><button class="btn btn-danger" id="btnSim">Confirmar</button></div>`);
  $("#btnSim").onclick = () => { fecharModal(); sim(); };
}
function abrirModal(html, largo) {
  const m = $("#modal"); $("#modalBox").innerHTML = html; $("#modalBox").classList.toggle("largo", !!largo); m.classList.add("open");
  $$("[data-fechar]", m).forEach((b) => (b.onclick = fecharModal));
}
function fecharModal() { $("#modal").classList.remove("open"); }

function baixarCSV(nome, cabecalho, linhas) {
  const csv = [cabecalho, ...linhas].map((l) => l.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = nome + ".csv"; a.click();
}

/* ---------- gráficos simples em canvas ---------- */
function corCSS(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
const PALETA = ["#0f766e", "#f97316", "#0ea5e9", "#eab308", "#14b8a6", "#fb923c", "#6366f1", "#84cc16", "#64748b", "#ec4899"];
function prepararCanvas(cv, h) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth || 600;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px";
  const c = cv.getContext("2d"); c.scale(dpr, dpr); c.clearRect(0, 0, w, h); c.font = "12px sans-serif"; return [c, w];
}
function graficoBarras(cv, labels, valores, { h = 280, moeda = true, linha = false, horizontal = false } = {}) {
  if (!cv) return; const [c, w] = prepararCanvas(cv, h);
  c.fillStyle = corCSS("--text");
  if (!valores.length || valores.every((v) => !v)) { c.fillText("Sem dados no período", 10, 30); return; }
  const fmt = (v) => (moeda ? "R$ " : "") + int(v);
  if (horizontal) {
    const pad = { l: Math.min(200, w * 0.35), r: 80 }, bh = Math.min(26, (h - 10) / labels.length - 6), max = Math.max(...valores);
    labels.forEach((lb, i) => {
      const y = 5 + i * (bh + 6), bw = ((w - pad.l - pad.r) * valores[i]) / max;
      c.fillStyle = corCSS("--text"); c.textAlign = "right"; c.fillText(String(lb).slice(0, 28), pad.l - 8, y + bh / 2 + 4);
      c.fillStyle = PALETA[i % PALETA.length]; c.fillRect(pad.l, y, bw, bh);
      c.fillStyle = corCSS("--text"); c.textAlign = "left"; c.fillText(fmt(valores[i]), pad.l + bw + 6, y + bh / 2 + 4);
    });
    return;
  }
  const passoEixo = ((bruto) => { const m = 10 ** Math.floor(Math.log10(bruto || 1)); return [1, 2, 2.5, 5, 10].map((f) => f * m).find((s) => s >= bruto); })(Math.max(...valores) * 1.05 / 4);
  const pad = { l: 75, r: 10, t: 15, b: 34 }, max = passoEixo * 4 || 1, gw = w - pad.l - pad.r, gh = h - pad.t - pad.b;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + gh - (gh * i) / 4; c.strokeStyle = corCSS("--border"); c.beginPath(); c.moveTo(pad.l, y); c.lineTo(w - pad.r, y); c.stroke();
    c.fillStyle = corCSS("--text"); c.textAlign = "right"; c.fillText(fmt((max * i) / 4), pad.l - 6, y + 4);
  }
  const bw = gw / labels.length, passo = Math.ceil(labels.length / 14);
  const grad = c.createLinearGradient(0, pad.t, 0, pad.t + gh); grad.addColorStop(0, "#14b8a6"); grad.addColorStop(1, "#0f766e");
  if (linha) {
    c.strokeStyle = "#0f766e"; c.lineWidth = 2.5; c.beginPath();
    valores.forEach((v, i) => { const x = pad.l + i * bw + bw / 2, y = pad.t + gh - (v / max) * gh; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.lineWidth = 1;
    valores.forEach((v, i) => { const x = pad.l + i * bw + bw / 2, y = pad.t + gh - (v / max) * gh; c.fillStyle = "#f97316"; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); });
  } else valores.forEach((v, i) => { const bh = (v / max) * gh; c.fillStyle = grad; c.fillRect(pad.l + i * bw + bw * 0.18, pad.t + gh - bh, bw * 0.64, bh); });
  c.fillStyle = corCSS("--text"); c.textAlign = "center";
  const maxCh = Math.max(5, Math.floor((bw * passo) / 7)); labels.forEach((lb, i) => { if (i % passo === 0) c.fillText(String(lb).slice(0, maxCh), pad.l + i * bw + bw / 2, h - 12); });
}
function graficoPizza(cv, labels, valores, { h = 260, moeda = true } = {}) {
  if (!cv) return; const [c, w] = prepararCanvas(cv, h); const total = valores.reduce((a, b) => a + b, 0);
  if (!total) { c.fillStyle = corCSS("--text"); c.fillText("Sem dados no período", 10, 30); return; }
  const r = Math.min(h / 2 - 15, w / 4), cx = r + 15, cy = h / 2; let a = -Math.PI / 2;
  valores.forEach((v, i) => { const ang = (v / total) * Math.PI * 2; c.fillStyle = PALETA[i % PALETA.length]; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a, a + ang); c.fill(); a += ang; });
  c.fillStyle = corCSS("--panel"); c.beginPath(); c.arc(cx, cy, r * 0.55, 0, 7); c.fill();
  labels.forEach((lb, i) => {
    const y = 20 + i * 22; if (y > h - 10) return;
    c.fillStyle = PALETA[i % PALETA.length]; c.fillRect(cx + r + 25, y - 9, 12, 12);
    c.fillStyle = corCSS("--text"); c.textAlign = "left";
    c.fillText(`${String(lb).slice(0, 24)} — ${moeda ? "R$ " + brl(valores[i]) : int(valores[i])} (${((valores[i] / total) * 100).toFixed(1)}%)`, cx + r + 43, y + 1);
  });
}

/* ---------- blocos visuais reutilizáveis ---------- */
function kpi(label, icone, valor, { moeda, proj, compact, barra, unidade, dica } = {}) {
  return `<div class="kpi ${compact ? "compact" : ""}" ${dica ? `title="${esc(dica)}"` : ""}>
    <div class="kpi-head"><span class="kpi-label">${label}</span><span class="kpi-icon"><i class="fas ${icone}"></i></span></div>
    <div class="kpi-value">${moeda ? "<small>R$</small>" : ""}${valor}${unidade || ""}</div>
    ${proj ? `<div class="kpi-proj" title="Estimativa para o fechamento do mês, com base na média diária do período"><i class="fas fa-magic"></i><span>Projeção do mês</span><strong>${proj}</strong></div>` : ""}
    ${barra !== undefined ? `<div class="kpi-bar"><span style="width:${Math.max(0, Math.min(100, barra))}%"></span></div>` : ""}
  </div>`;
}
function filtroPeriodo(id, ini, fim) {
  return `<form class="filtros" id="${id}"><label>Data Inicial<input type="date" name="ini" value="${ini}"></label>
    <label>Data Final<input type="date" name="fim" value="${fim}"></label><button class="btn btn-sm" type="submit"><i class="fa fa-filter"></i> Filtrar</button></form>`;
}
function tabelaHTML(colunas, linhas, { totais = true, vazio = "Nenhum registro encontrado" } = {}) {
  const num = (c) => ["dinheiro", "num", "pct"].includes(c.fmt);
  const f = (v, c) => c.fmt === "dinheiro" ? brl(v) : c.fmt === "num" ? int(v) : c.fmt === "pct" ? (+v).toFixed(1) + "%" : c.fmt === "data" ? dataBR(v) : esc(v);
  const corpo = linhas.length ? linhas.map((l) => `<tr>${l.map((v, i) => `<td class="${num(colunas[i]) ? "num" : ""}${num(colunas[i]) && v < 0 ? " neg" : ""}">${f(v, colunas[i])}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${colunas.length}">${vazio}</td></tr>`;
  const rod = totais && linhas.length && colunas.some((c) => c.total) ? `<tfoot><tr>${colunas.map((c, i) => `<td class="${num(c) ? "num" : ""}">${c.total ? f(somar(linhas, (l) => l[i]), c) : i === 0 ? "Total" : ""}</td>`).join("")}</tr></tfoot>` : "";
  return `<div class="table-wrap"><table><thead><tr>${colunas.map((c) => `<th class="${num(c) ? "num" : ""}">${c.l}</th>`).join("")}</tr></thead><tbody>${corpo}</tbody>${rod}</table></div>`;
}

/* ---------- navegação ---------- */
const PAGINAS = {}; // preenchido em paginas.js: PAGINAS.nome = (args) => html  (e opcional PAGINAS_POS.nome = () => {})
const PAGINAS_POS = {};
function caminhoMenu(rota) {
  let achado = null;
  const busca = (itens, pais) => itens.forEach(([t, , , r]) => { if (achado) return; if (Array.isArray(r)) busca(r, [...pais, t]); else if (r === rota) achado = [...pais, t]; });
  busca(MENU_COMPLETO, []); return achado;
}
function navegar() {
  const rota = (location.hash.replace(/^#\/?/, "") || "home");
  const [tipo, nome, extra] = rota.split("/");
  let html, pos;
  try {
    if (tipo === "crud") { html = paginaCrud(nome, extra); pos = () => posCrud(nome, extra); }
    else if (tipo === "rel") { html = paginaRelatorio(nome); pos = () => posRelatorio(nome); }
    else if (tipo === "param") { html = paginaParametros(nome); pos = () => posParametros(nome); }
    else if (PAGINAS[tipo]) { html = PAGINAS[tipo](nome); pos = PAGINAS_POS[tipo]; }
    else html = `<div class="card"><h3>Página não encontrada</h3><p>Rota: ${esc(rota)}</p></div>`;
  } catch (e) { console.error(e); html = `<div class="card">Erro ao montar a página: ${esc(e.message)}</div>`; }
  const extras = { pdv: ["Vendas", "Venda - PDV", "Nova venda"], ajuda: ["Ajuda", "Manual do usuário"], atualizacoes: ["Ajuda", "Atualizações do sistema"], "crud/solicitacoes": ["Ajuda", "Solicitações de melhoria"], "param/perfil": ["Perfil"] };
  const cam = extras[rota] || caminhoMenu(rota) || caminhoMenu(tipo === "crud" ? `crud/${nome}` : rota) || [document.title];
  const titulo = rota === "home" ? `Olá, ${USUARIO.nome.split(" ")[0].toLowerCase().replace(/^./, (c) => c.toUpperCase())}` : cam[cam.length - 1];
  $("#conteudo").innerHTML = `<div class="page-head"><ol class="breadcrumb"><li><a href="#/home"><i class="fas fa-home"></i> Início</a></li>${(rota === "home" ? [] : cam.slice(0, -1)).map((c) => `<li>${esc(c)}</li>`).join("")}</ol><h1>${esc(titulo)}</h1></div>` + html;
  fecharPainel(); fecharGaveta(); if (window.fecharBusca) fecharBusca(); marcarAtivo();
  window.redesenhar = null; window.aposSalvarCrud = null;
  const cont = $("#conteudo"); cont.onclick = cont.onchange = cont.oninput = null;
  if (pos) pos();
  window.scrollTo(0, 0);
}

/* ---------- CRUD genérico ---------- */
const estadoCrud = {};
function opcoesCampo(c) {
  if (c.t === "lista") return c.o.map((x) => [x, x]);
  if (c.t === "db") return (DB[c.o] || []).map((x) => [x.nome, x.nome]);
  if (c.t === "ref") return (DB[c.o] || []).map((x) => [x.id, x.nome || x.modelo || x.descricao || x.id]);
  return [];
}
function valorExibicao(c, reg) {
  const v = c.t === "calc" ? c.f(reg) : reg[c.k];
  const fmt = c.fmt || c.t;
  if (fmt === "dinheiro") return brl(v);
  if (fmt === "pct") return (+v || 0).toLocaleString("pt-BR") + "%";
  if (fmt === "data" || fmt === "datahora") return dataBR(v);
  if (fmt === "bool") return v ? '<span class="tag ok">Sim</span>' : '<span class="tag">Não</span>';
  if (fmt === "ref") return esc(nomeDe(c.o, v));
  if (["status", "situacao"].includes(c.k)) return `<span class="tag ${/conclu|entreg|autoriz|pag|ativo|aprov|assinad|receb|regular|dispon|fechado/i.test(v) ? "ok" : /cancel|bloq|vencid|rejeit|expir/i.test(v) ? "erro" : "alerta"}">${esc(v)}</span>`;
  return esc(v);
}
function textoBusca(cfg, reg) { return cfg.campos.map((c) => (c.t === "ref" ? nomeDe(c.o, reg[c.k]) : c.t === "calc" ? c.f(reg) : reg[c.k])).join(" ").toLowerCase(); }

function paginaCrud(nome, extra) {
  const cfg = CADASTROS[nome]; if (!cfg) return `<div class="card">Cadastro "${esc(nome)}" não configurado.</div>`;
  const st = (estadoCrud[nome] = estadoCrud[nome] || { busca: "", pagina: 0, ordem: cfg.ordem || "", filtros: { ...(cfg.filtroPadrao || {}) } });
  const colunasFiltro = cfg.campos.filter((c) => ["lista", "db"].includes(c.t) && c.lista !== false).slice(0, 2);
  return `<section class="card">
    <div class="card-head"><span>${cfg.titulo} <small class="muted" id="crudConta"></small></span>
      <div class="acoes">
        <button class="btn" id="crudCsv"><i class="fas fa-file-csv"></i> Exportar</button>
        ${cfg.somenteLeitura ? "" : `<button class="btn btn-primary" id="crudNovo"><i class="fas fa-plus"></i> ${cfg.novo === "pdv" ? "Nova venda" : "Novo"}</button>`}
      </div></div>
    <div class="filtros">
      <label class="grow">Buscar<input id="crudBusca" placeholder="Digite para filtrar..." value="${esc(st.busca)}"></label>
      ${colunasFiltro.map((c) => `<label>${c.l}<select data-filtro="${c.k}"><option value="">Todos</option>${opcoesCampo(c).map(([v, l]) => `<option ${st.filtros[c.k] == v ? "selected" : ""} value="${esc(v)}">${esc(l)}</option>`).join("")}</select></label>`).join("")}
    </div>
    <div id="crudTabela"></div>
  </section>`;
}
function linhasCrud(nome) {
  const cfg = CADASTROS[nome], st = estadoCrud[nome];
  let lista = (DB[nome] || []).filter((r) => (!st.busca || textoBusca(cfg, r).includes(st.busca.toLowerCase())) && Object.entries(st.filtros).every(([k, v]) => !v || r[k] == v));
  if (st.ordem) {
    const desc = st.ordem.startsWith("-"), k = st.ordem.replace("-", ""), c = cfg.campos.find((x) => x.k === k);
    const val = (r) => (c && c.t === "calc" ? c.f(r) : c && c.t === "ref" ? nomeDe(c.o, r[k]) : r[k]);
    lista = [...lista].sort((a, b) => { const x = val(a), y = val(b); const r = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "pt-BR", { numeric: true }); return desc ? -r : r; });
  }
  return lista;
}
function desenharTabelaCrud(nome) {
  const cfg = CADASTROS[nome], st = estadoCrud[nome], chave = cfg.chave || "id";
  const cols = cfg.campos.filter((c) => c.lista !== false), lista = linhasCrud(nome), por = 15;
  const pags = Math.max(1, Math.ceil(lista.length / por)); st.pagina = Math.min(st.pagina, pags - 1);
  const pagina = lista.slice(st.pagina * por, st.pagina * por + por);
  const num = (c) => ["dinheiro", "num", "pct"].includes(c.fmt || c.t);
  $("#crudConta").textContent = `(${lista.length} registro${lista.length === 1 ? "" : "s"})`;
  $("#crudTabela").innerHTML = `<div class="table-wrap"><table><thead><tr>${cols.map((c) => `<th class="sort ${num(c) ? "num" : ""}" data-k="${c.k}">${c.l} ${st.ordem.replace("-", "") === c.k ? (st.ordem.startsWith("-") ? "▼" : "▲") : ""}</th>`).join("")}<th class="num">Ações</th></tr></thead>
    <tbody>${pagina.length ? pagina.map((r) => `<tr>${cols.map((c) => `<td class="${num(c) ? "num" : ""}">${valorExibicao(c, r)}</td>`).join("")}
      <td class="num nowrap"><button class="btn btn-xs" data-ver="${r[chave]}" title="${cfg.somenteLeitura ? "Ver" : "Editar"}"><i class="fas ${cfg.somenteLeitura ? "fa-eye" : "fa-edit"}"></i></button>${cfg.somenteLeitura ? "" : ` <button class="btn btn-xs" data-del="${r[chave]}" title="Excluir"><i class="fas fa-trash" style="color:#e53935"></i></button>`}</td></tr>`).join("") : `<tr><td colspan="${cols.length + 1}">Nenhum registro encontrado</td></tr>`}</tbody></table></div>
    <div class="paginacao"><button class="btn btn-xs" data-pag="-1" ${st.pagina ? "" : "disabled"}>‹ Anterior</button><span>Página ${st.pagina + 1} de ${pags}</span><button class="btn btn-xs" data-pag="1" ${st.pagina < pags - 1 ? "" : "disabled"}>Próxima ›</button></div>`;
}
function posCrud(nome, extra) {
  const cfg = CADASTROS[nome]; if (!cfg) return; const st = estadoCrud[nome], chave = cfg.chave || "id";
  desenharTabelaCrud(nome);
  $("#crudBusca").oninput = (e) => { st.busca = e.target.value; st.pagina = 0; desenharTabelaCrud(nome); };
  $$("[data-filtro]").forEach((s) => (s.onchange = () => { st.filtros[s.dataset.filtro] = s.value; st.pagina = 0; desenharTabelaCrud(nome); }));
  $("#crudTabela").onclick = (e) => {
    const b = e.target.closest("button, th.sort"); if (!b) return;
    if (b.dataset.k) { st.ordem = st.ordem === b.dataset.k ? "-" + b.dataset.k : b.dataset.k; desenharTabelaCrud(nome); }
    if (b.dataset.pag) { st.pagina += +b.dataset.pag; desenharTabelaCrud(nome); }
    if (b.dataset.ver) formularioCrud(nome, DB[nome].find((r) => r[chave] == b.dataset.ver));
    if (b.dataset.del) confirmar("Excluir este registro?", () => { DB[nome] = DB[nome].filter((r) => r[chave] != b.dataset.del); salvarDB(); desenharTabelaCrud(nome); aviso("Registro excluído"); });
  };
  const novo = $("#crudNovo"); if (novo) novo.onclick = () => (cfg.novo ? (location.hash = "#/" + cfg.novo) : formularioCrud(nome, null));
  $("#crudCsv").onclick = () => { const cols = cfg.campos.filter((c) => c.lista !== false); baixarCSV(nome, cols.map((c) => c.l), linhasCrud(nome).map((r) => cols.map((c) => valorExibicao(c, r).replace(/<[^>]+>/g, "")))); };
  if (extra === "novo") formularioCrud(nome, null);
}
function campoHTML(c, v, ro) {
  const dis = ro || c.ro ? "disabled" : "", nm = `name="${c.k}"`;
  if (c.t === "bool") return `<label class="check"><input type="checkbox" ${nm} ${v ? "checked" : ""} ${dis}> ${c.l}</label>`;
  let inp;
  if (["lista", "db", "ref"].includes(c.t)) inp = `<select ${nm} ${dis}><option value=""></option>${opcoesCampo(c).map(([o, l]) => `<option value="${esc(o)}" ${o == v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  else if (c.t === "area") inp = `<textarea ${nm} rows="3" ${dis}>${esc(v)}</textarea>`;
  else if (c.t === "calc") inp = `<input value="${esc(String(valorExibicao(c, v || {})).replace(/<[^>]+>/g, ""))}" disabled>`;
  else {
    const tipo = { num: "number", dinheiro: "number", pct: "number", data: "date", datahora: "datetime-local" }[c.t] || "text";
    inp = `<input type="${tipo}" ${nm} ${["dinheiro", "pct"].includes(c.t) ? 'step="0.01"' : ""} value="${esc(v ?? "")}" ${dis}>`;
  }
  return `<label class="${c.t === "area" ? "full" : ""}">${c.l}${inp}</label>`;
}
function formularioCrud(nome, reg) {
  const cfg = CADASTROS[nome], chave = cfg.chave || "id", ro = cfg.somenteLeitura;
  const campos = cfg.campos.filter((c) => c.t !== "calc" || reg);
  abrirModal(`<form id="formCrud"><h4>${reg ? (ro ? "Detalhes" : "Editar") : "Novo"} — ${cfg.titulo} <button type="button" class="close" data-fechar>×</button></h4>
    <div class="form-grid">${campos.map((c) => campoHTML(c, c.t === "calc" ? reg : reg ? reg[c.k] : c.k === chave ? proximoId(nome, chave) : c.t === "data" ? HOJE : c.t === "bool" ? true : "", ro)).join("")}</div>
    ${nome === "vendas" && reg ? `<h5>Itens</h5>${tabelaHTML([{ l: "Produto" }, { l: "Qtd.", fmt: "num" }, { l: "Valor (R$)", fmt: "dinheiro" }, { l: "Custo (R$)", fmt: "dinheiro" }], reg.itens.map((i) => [i.descricao, i.qtd || 1, i.valor, i.custo]), { totais: false })}<p>Desconto: R$ ${brl(reg.desconto)}</p>` : ""}
    <div class="modal-foot"><button type="button" class="btn" data-fechar>${ro ? "Fechar" : "Cancelar"}</button>${ro ? "" : '<button class="btn btn-primary" type="submit">Salvar</button>'}</div></form>`, true);
  if (ro) return;
  $("#formCrud").onsubmit = (e) => {
    e.preventDefault(); const f = e.target, novo = reg ? { ...reg } : {};
    cfg.campos.forEach((c) => {
      if (c.t === "calc" || c.ro) return; const el = f.elements[c.k]; if (!el) return;
      novo[c.k] = c.t === "bool" ? el.checked : ["num", "dinheiro", "pct"].includes(c.t) ? +el.value || 0 : c.t === "ref" ? (+el.value || null) : el.value;
    });
    if (reg) Object.assign(reg, novo); else { novo[chave] = proximoId(nome, chave); DB[nome].push(novo); }
    salvarDB(); fecharModal(); aviso(reg ? "Registro atualizado" : "Registro cadastrado");
    if ($("#crudTabela")) desenharTabelaCrud(nome); else if (window.aposSalvarCrud) window.aposSalvarCrud();
  };
}

/* ---------- parâmetros ---------- */
function paginaParametros(nome) {
  const cfg = PARAMETROS[nome]; if (!cfg) return `<div class="card">Parâmetros "${esc(nome)}" não configurados.</div>`;
  let salvos = {}; try { salvos = JSON.parse(localStorage.getItem("demo_mp_param_" + nome) || "{}"); } catch (e) {}
  return `<section class="card"><div class="card-head"><span>${cfg.titulo}</span></div><form id="formParam" class="form-grid">
    ${cfg.campos.map(([l, t, pad], i) => { const v = salvos[i] ?? pad; return t === "bool" ? `<label class="check"><input type="checkbox" name="p${i}" ${v ? "checked" : ""}> ${l}</label>` : `<label>${l}<input name="p${i}" type="${t === "num" ? "number" : "text"}" value="${esc(v)}"></label>`; }).join("")}
    <div class="full right"><button class="btn btn-primary"><i class="fas fa-save"></i> Salvar</button></div></form></section>`;
}
function posParametros(nome) {
  const f = $("#formParam"); if (!f) return;
  f.onsubmit = (e) => { e.preventDefault(); const cfg = PARAMETROS[nome], v = {}; cfg.campos.forEach(([, t], i) => { const el = f.elements["p" + i]; v[i] = t === "bool" ? el.checked : t === "num" ? +el.value : el.value; }); try { localStorage.setItem("demo_mp_param_" + nome, JSON.stringify(v)); } catch (er) {} aviso("Parâmetros salvos"); };
}

/* ---------- relatórios genéricos (definidos em relatorios.js) ---------- */
const estadoRel = { ini: PERIODO_INI, fim: HOJE };
function paginaRelatorio(nome) {
  const r = RELATORIOS[nome]; if (!r) return `<div class="card">Relatório "${esc(nome)}" não configurado.</div>`;
  return `<section class="card"><div class="card-head"><span>${r.titulo}</span><button class="btn" id="relCsv"><i class="fas fa-file-csv"></i> Exportar</button></div>
    ${r.semData ? "" : filtroPeriodo("relFiltro", estadoRel.ini, estadoRel.fim)}
    ${r.descricao ? `<p class="muted">${r.descricao}</p>` : ""}<div id="relKpis"></div>
    ${r.grafico ? '<div class="widget"><div class="widget-body"><canvas id="relGrafico"></canvas></div></div>' : ""}<div id="relTabela"></div></section>`;
}
function posRelatorio(nome) {
  const r = RELATORIOS[nome]; if (!r) return;
  const desenhar = () => {
    const vendas = DB.vendas.filter((v) => r.semData || (v.data.slice(0, 10) >= estadoRel.ini && v.data.slice(0, 10) <= estadoRel.fim));
    const res = r.gerar(vendas, estadoRel);
    $("#relKpis").innerHTML = res.kpis ? `<div class="dd-grid dd-grid-${Math.min(4, res.kpis.length)}">${res.kpis.join("")}</div>` : "";
    $("#relTabela").innerHTML = tabelaHTML(res.colunas, res.linhas);
    if (r.grafico) {
      const g = res.grafico || { labels: res.linhas.map((l) => l[0]), valores: res.linhas.map((l) => l[r.grafico.col ?? 1]) };
      const lim = r.grafico.max || 15;
      const fn = r.grafico.tipo === "pizza" ? graficoPizza : graficoBarras;
      fn($("#relGrafico"), g.labels.slice(0, lim), g.valores.slice(0, lim), { moeda: r.grafico.moeda !== false, linha: r.grafico.tipo === "linha", horizontal: r.grafico.tipo === "horizontal", h: r.grafico.tipo === "horizontal" ? Math.max(120, Math.min(lim, g.labels.length) * 32 + 10) : 280 });
    }
    $("#relCsv").onclick = () => baixarCSV(nome, res.colunas.map((c) => c.l), res.linhas);
  };
  window.redesenhar = desenhar;
  const f = $("#relFiltro"); if (f) f.onsubmit = (e) => { e.preventDefault(); estadoRel.ini = f.ini.value; estadoRel.fim = f.fim.value; desenhar(); };
  desenhar();
}

/* ---------- navegação: barra de módulos + painel + gaveta (celular) + busca rápida ---------- */
const semAcento = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function folhas(itens, pais = []) { return itens.flatMap(([t, i, c, r]) => (Array.isArray(r) ? folhas(r, [...pais, t]) : [{ texto: t, icone: i, cor: c, rota: r, caminho: pais }])); }
function moduloDaRota(rota) { return MENU_COMPLETO.findIndex(([, , , r]) => (Array.isArray(r) ? folhas(r).some((f) => f.rota === rota) : r === rota)); }
function fecharPainel() { $("#painel").classList.remove("open"); $$(".modulo").forEach((x) => x.classList.remove("aberto")); }
function fecharGaveta() { $("#gaveta").classList.remove("open"); }
function marcarAtivo() {
  const rota = location.hash.replace(/^#\/?/, "") || "home", base = rota.split("/").slice(0, 2).join("/");
  const m = moduloDaRota(rota) >= 0 ? moduloDaRota(rota) : moduloDaRota(base);
  $$(".modulo").forEach((b) => b.classList.toggle("ativo", +b.dataset.mod === m));
  $$("#painel a, #gavetaMenu a").forEach((a) => a.classList.toggle("ativo", a.dataset.rota === rota || a.dataset.rota === base));
}
function montarMenu() {
  // barra horizontal
  $("#modulos").innerHTML = MENU.map(([t, i, , r, et], k) => Array.isArray(r)
    ? `<button class="modulo" data-mod="${k}"><i class="fas ${i}"></i><span>${t}</span>${et === "Novo" ? '<em class="novo">novo</em>' : ""}<i class="fas fa-chevron-down seta"></i></button>`
    : `<a class="modulo" href="#/${r}" data-mod="${k}"><i class="fas ${i}"></i><span>${t}</span></a>`).join("");
  $("#modulos").onclick = (e) => {
    const b = e.target.closest("button.modulo"); if (!b) return fecharPainel();
    e.stopPropagation();
    if (b.classList.contains("aberto")) return fecharPainel();
    $$(".modulo").forEach((x) => x.classList.remove("aberto")); b.classList.add("aberto");
    const [titulo, , , filhos] = MENU[b.dataset.mod];
    const diretos = filhos.filter((f) => !Array.isArray(f[3])), grupos = filhos.filter((f) => Array.isArray(f[3]));
    const colunas = [...(diretos.length ? [[titulo, diretos]] : []), ...grupos.map((g) => [g[0], g[3]])];
    $("#painel").innerHTML = `<div class="painel-in">${colunas.map(([t, itens]) => `<div class="painel-col"><h6>${esc(t)}</h6>${folhas(itens).map((f) => `<a href="#/${f.rota}" data-rota="${f.rota}"><i class="fas ${f.icone}"></i>${esc(f.texto)}</a>`).join("")}</div>`).join("")}</div>`;
    $("#painel").style.top = $(".modulos-barra").getBoundingClientRect().bottom + "px";
    $("#painel").classList.add("open"); marcarAtivo();
  };
  $("#painel").onclick = (e) => { e.stopPropagation(); if (e.target.closest("a")) fecharPainel(); };
  document.addEventListener("click", fecharPainel);

  // gaveta lateral em sanfona (telas pequenas)
  const criar = ([texto, icone, , rota]) => {
    const li = document.createElement("li"), filhos = Array.isArray(rota);
    li.innerHTML = `<a href="${filhos ? "#" : "#/" + rota}" ${filhos ? "" : `data-rota="${rota}"`}><i class="fas ${icone}"></i><span>${esc(texto)}</span>${filhos ? '<i class="fas fa-chevron-down seta"></i>' : ""}</a>`;
    if (filhos) { $("a", li).onclick = (e) => { e.preventDefault(); li.classList.toggle("open"); }; const ul = document.createElement("ul"); rota.forEach((f) => ul.appendChild(criar(f))); li.appendChild(ul); }
    else $("a", li).onclick = fecharGaveta;
    return li;
  };
  MENU.forEach((m) => $("#gavetaMenu").appendChild(criar(m)));
  $("#btnMenu").onclick = () => $("#gaveta").classList.add("open");
  $("#gavetaFundo").onclick = fecharGaveta;

  // busca rápida de telas (Ctrl+K)
  const todas = folhas(MENU_COMPLETO).filter((f, k, arr) => arr.findIndex((x) => x.rota === f.rota) === k);
  let sel = 0;
  const filtrar = () => {
    const t = semAcento($("#buscaInput").value.trim());
    const l = todas.filter((f) => !t || t.split(/\s+/).every((p) => semAcento(f.texto + " " + f.caminho.join(" ")).includes(p))).slice(0, 14);
    sel = 0;
    $("#buscaRes").innerHTML = l.map((f, k) => `<a href="#/${f.rota}" class="${k ? "" : "sel"}"><i class="fas ${f.icone}"></i><span>${esc(f.texto)}<small>${esc(f.caminho.join(" › ") || "Início")}</small></span><i class="fas fa-arrow-right ir"></i></a>`).join("") || '<p class="muted vazio-busca">Nenhuma tela encontrada</p>';
  };
  window.abrirBusca = () => { $("#busca").classList.add("open"); $("#buscaInput").value = ""; filtrar(); $("#buscaInput").focus(); };
  window.fecharBusca = () => $("#busca").classList.remove("open");
  $("#btnBusca").onclick = (e) => { e.stopPropagation(); abrirBusca(); };
  $("#buscaInput").oninput = filtrar;
  $("#buscaInput").onkeydown = (e) => {
    const itens = $$("#buscaRes a"); if (!itens.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + itens.length) % itens.length; itens.forEach((a, k) => a.classList.toggle("sel", k === sel)); itens[sel].scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); location.hash = itens[sel].getAttribute("href"); fecharBusca(); }
  };
  $("#busca").onclick = (e) => { if (e.target.id === "busca" || e.target.closest("a")) fecharBusca(); };
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); abrirBusca(); }
    if (e.key === "Escape") { fecharPainel(); fecharBusca(); fecharGaveta(); }
  });
}
function montarCabecalho() {
  document.title = LOJA.nome;
  $("#selEmpresa").innerHTML = DB.empresas.map((e) => `<option value="${e.id}">${esc(e.nome)}</option>`).join("");
  $$(".avatar-ini").forEach((a) => (a.textContent = USUARIO.iniciais));
  $$(".nome-usuario").forEach((a) => (a.textContent = USUARIO.nome));
  $("#planoInfo").textContent = `Plano ${USUARIO.plano}`;
  $$("[data-drop]").forEach((d) => (d.onclick = (e) => { e.stopPropagation(); fecharPainel(); const m = $(d.dataset.drop); const ab = m.classList.contains("open"); $$(".dropdown").forEach((x) => x.classList.remove("open")); if (!ab) m.classList.add("open"); }));
  document.addEventListener("click", () => $$(".dropdown").forEach((x) => x.classList.remove("open")));
  const icTema = () => ($("#themeToggle").innerHTML = `<i class="fas ${document.documentElement.dataset.theme === "dark" ? "fa-sun" : "fa-moon"}"></i>`);
  $("#themeToggle").onclick = () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t; icTema();
    try { localStorage.setItem("demo_mp_tema", t); } catch (e) {} navegar();
  };
  try { const t = localStorage.getItem("demo_mp_tema"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  icTema();
  $("#modal").onclick = (e) => { if (e.target.id === "modal") fecharModal(); };
  $("#ballNotif").textContent = alertasSistema().length;
}

window.addEventListener("hashchange", navegar);
window.addEventListener("resize", () => { clearTimeout(window._rz); window._rz = setTimeout(() => window.redesenhar && window.redesenhar(), 250); });
document.addEventListener("DOMContentLoaded", () => { montarCabecalho(); montarMenu(); navegar(); });
