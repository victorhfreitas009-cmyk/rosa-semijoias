"use strict";

/* ==========================================================================
   Tipos de peça e textos de cuidado
   ========================================================================== */
const CUIDADO = {
  aneis: "Tire o anel para lavar louça, tomar banho e dormir. Limpe com flanela seca.",
  pulseiras: "Evite banho de mar, piscina e perfume direto. Guarde esticada para não enroscar.",
  brincos: "Tire para dormir e para tomar banho. Guarde em saquinho, separando os pares.",
  colares: "Coloque o colar depois do perfume e do creme. Guarde pendurado ou esticado.",
  infantil: "Use com a supervisão de um adulto e guarde longe de crianças pequenas, que podem engolir as peças."
};

/* ==========================================================================
   Utilidades
   ========================================================================== */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const moeda = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const normaliza = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const porId = (id) => PRODUTOS.find((p) => p.id === id);

const guardar = {
  ler(chave, padrao) {
    try { const r = localStorage.getItem(chave); return r ? JSON.parse(r) : padrao; } catch { return padrao; }
  },
  gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* armazenamento indisponível */ }
  },
  apagar(chave) {
    try { localStorage.removeItem(chave); } catch { /* sem acesso */ }
  }
};

function aviso(texto) {
  const caixa = $("#avisos");
  const el = document.createElement("div");
  el.className = "aviso";
  el.textContent = texto;
  caixa.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translateY(8px)"; }, 2800);
  setTimeout(() => el.remove(), 3200);
}

async function copiar(texto, msg) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const t = document.createElement("textarea");
    t.value = texto; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } catch { /* sem suporte */ }
    t.remove();
  }
  aviso(msg);
}

/* ==========================================================================
   Estado
   ========================================================================== */
const estado = {
  cat: "todos",
  busca: "",
  ordem: "destaque",
  ativo: PRODUTOS[0].id,
  foto: 0,
  qtd: 1,
  carrinho: (guardar.ler(CHAVES.carrinho, []) || []).filter((i) => porId(i.id)),
  etapa: "cart",
  pedido: null
};

/* ==========================================================================
   Vitrine: filtros, abas e painel
   ========================================================================== */
function listaFiltrada() {
  const q = normaliza(estado.busca.trim());
  let lista = PRODUTOS.filter((p) => {
    if (p.ativo === false) return false;
    const okCat = estado.cat === "todos" || p.cat === estado.cat;
    const okBusca = !q || normaliza(p.nome + " " + p.desc + " " + NOME_TIPO[p.cat]).includes(q);
    return okCat && okBusca;
  });
  if (estado.ordem === "menor") lista = [...lista].sort((a, b) => a.preco - b.preco);
  if (estado.ordem === "maior") lista = [...lista].sort((a, b) => b.preco - a.preco);
  if (estado.ordem === "nome") lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  return lista;
}

function renderChips() {
  const q = normaliza(estado.busca.trim());
  const base = PRODUTOS.filter((p) => p.ativo !== false && (!q || normaliza(p.nome + " " + p.desc + " " + NOME_TIPO[p.cat]).includes(q)));
  $("#chips").innerHTML = CATEGORIAS.map((c) => {
    const n = c.id === "todos" ? base.length : base.filter((p) => p.cat === c.id).length;
    return `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${estado.cat === c.id}">${c.nome} <em>${n}</em></button>`;
  }).join("");
}

function renderAbas() {
  const lista = listaFiltrada();
  const abas = $("#abas");
  $("#resultado").textContent = lista.length === 1 ? "1 peça encontrada" : `${lista.length} peças encontradas`;

  if (!lista.length) {
    abas.innerHTML = "";
    $("#painel").innerHTML = `<div class="vazio"><h3>Nenhuma peça encontrada</h3><p>Tente outro nome ou volte para todas as peças.</p><button type="button" class="btn btn-prata" id="limparFiltros">Limpar busca e filtro</button></div>`;
    return;
  }
  if (!lista.some((p) => p.id === estado.ativo)) {
    estado.ativo = lista[0].id; estado.foto = 0; estado.qtd = 1;
  }
  abas.innerHTML = lista.map((p) => `
    <button type="button" class="aba" role="tab" id="aba-${p.id}" data-id="${p.id}" aria-selected="${p.id === estado.ativo}" aria-controls="painel" tabindex="${p.id === estado.ativo ? 0 : -1}">
      <img src="${esc(p.fotos[0])}" alt="" loading="lazy" decoding="async" width="58" height="58" />
      <span><strong>${esc(p.nome)}</strong><span>${estoqueDe(p) === 0 ? "Esgotado" : moeda(p.preco)}</span></span>
    </button>`).join("");
  renderPainel(false);
}

function renderPainel(animar = true) {
  const p = porId(estado.ativo);
  const painel = $("#painel");
  if (!p) return;
  const total = p.fotos.length;
  const foto = p.fotos[estado.foto];
  const est = estoqueDe(p);
  estado.qtd = Math.max(1, Math.min(estado.qtd, est === Infinity ? 20 : Math.max(1, est)));
  painel.setAttribute("aria-labelledby", "aba-" + p.id);
  painel.innerHTML = `
    <div class="galeria">
      <div class="palco" id="palco" title="Clique para ampliar">
        <img id="fotoPrincipal" src="${esc(foto)}" alt="${esc(p.nome)}, foto ${estado.foto + 1} de ${total}" decoding="async" />
        ${total > 1 ? `<button type="button" class="seta seta-esq" data-nav="-1" aria-label="Foto anterior"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="seta seta-dir" data-nav="1" aria-label="Próxima foto"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ""}
        <span class="contagem">${estado.foto + 1} de ${total}</span>
      </div>
      ${total > 1 ? `<div class="miniaturas" role="group" aria-label="Fotos de ${esc(p.nome)}">
        ${p.fotos.map((f, i) => `<button type="button" class="mini" data-foto="${i}" aria-label="Ver foto ${i + 1}" aria-current="${i === estado.foto}"><img src="${esc(f)}" alt="" loading="lazy" decoding="async" /></button>`).join("")}
      </div>` : ""}
      <p class="dica-zoom">Passe o mouse para aproximar. Clique para abrir a foto grande.</p>
    </div>

    <div class="info">
      <span class="info-tipo">${NOME_TIPO[p.cat]}</span>
      <h3>${esc(p.nome)}</h3>
      <p class="preco">${moeda(p.preco)}${est === 0 ? ' <span class="etiqueta etq-fim">Esgotado</span>' : est <= 5 ? ` <span class="etiqueta etq-poucas">${est === 1 ? "Resta 1 unidade" : "Restam " + est + " unidades"}</span>` : ""}</p>
      <p class="info-desc">${esc(p.desc)}</p>
      <dl class="detalhes">
        <div><dt>Fotos</dt><dd>${total} ${total === 1 ? "foto" : "fotos"} desta peça</dd></div>
        <div><dt>Cuidados</dt><dd>${esc(CUIDADO[p.cat])}</dd></div>
      </dl>
      ${est === 0 ? `<div class="compra"><p class="sem-estoque">Esta peça está esgotada no momento. Escreva para <a href="mailto:${esc(LOJA.email)}?subject=${encodeURIComponent("Quando volta: " + p.nome)}">${esc(LOJA.email)}</a> para saber quando volta.</p></div>` : `<div class="compra">
        <div class="qtd" role="group" aria-label="Quantidade">
          <button type="button" data-q="-1" aria-label="Diminuir quantidade">−</button>
          <output id="qtdPeca" aria-live="polite">${estado.qtd}</output>
          <button type="button" data-q="1" aria-label="Aumentar quantidade">+</button>
        </div>
        <div class="compra-botoes">
          <button type="button" class="btn btn-vermelho" id="btnAdd">Colocar na sacola</button>
          <button type="button" class="btn btn-prata" id="btnComprar">Comprar agora</button>
        </div>
      </div>`}
    </div>`;
  if (animar) { painel.classList.remove("troca"); void painel.offsetWidth; painel.classList.add("troca"); }
}

function atualizarFoto() {
  const p = porId(estado.ativo);
  const total = p.fotos.length;
  const img = $("#fotoPrincipal");
  img.src = p.fotos[estado.foto];
  img.alt = `${p.nome}, foto ${estado.foto + 1} de ${total}`;
  $(".contagem").textContent = `${estado.foto + 1} de ${total}`;
  $$(".mini").forEach((m, i) => m.setAttribute("aria-current", String(i === estado.foto)));
  const atual = $(`.mini[data-foto="${estado.foto}"]`);
  if (atual) atual.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
}

function irFoto(delta) {
  const total = porId(estado.ativo).fotos.length;
  estado.foto = (estado.foto + delta + total) % total;
  atualizarFoto();
}

function selecionar(id, opc = {}) {
  if (!porId(id)) return;
  estado.ativo = id; estado.foto = 0; estado.qtd = 1;
  $$(".aba").forEach((a) => {
    const sel = a.dataset.id === id;
    a.setAttribute("aria-selected", String(sel));
    a.tabIndex = sel ? 0 : -1;
  });
  renderPainel(true);
  if (consentimento()?.preferencias) guardar.gravar(CHAVES.ultima, id);
  const aba = $(`#aba-${id}`);
  const lista = $("#abas");
  if (aba && opc.centralizar !== false) {
    if (lista.scrollHeight > lista.clientHeight + 4 && getComputedStyle(lista).flexDirection === "column") {
      lista.scrollTo({ top: aba.offsetTop - lista.clientHeight / 2 + aba.clientHeight / 2, behavior: "smooth" });
    } else {
      lista.scrollTo({ left: aba.offsetLeft - lista.clientWidth / 2 + aba.clientWidth / 2, behavior: "smooth" });
    }
  }
  if (opc.rolar && window.matchMedia("(max-width: 960px)").matches) {
    $("#painel").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (opc.foco) $("#painel").focus({ preventScroll: true });
}

function contagensHero() {
  const v = PRODUTOS.filter((p) => p.ativo !== false);
  $("#numPecas").textContent = v.length;
  $("#numFotos").textContent = v.reduce((s, p) => s + p.fotos.length, 0);
}

function iniciarVitrine() {
  contagensHero();
  renderChips();
  renderAbas();

  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    estado.cat = b.dataset.cat;
    renderChips(); renderAbas();
  });
  $("#busca").addEventListener("input", (e) => { estado.busca = e.target.value; renderChips(); renderAbas(); });
  $("#ordem").addEventListener("change", (e) => { estado.ordem = e.target.value; renderAbas(); });

  $("#abas").addEventListener("click", (e) => {
    const a = e.target.closest(".aba");
    if (a) selecionar(a.dataset.id, { rolar: true });
  });
  $("#abas").addEventListener("keydown", (e) => {
    const abas = $$(".aba");
    const i = abas.findIndex((a) => a === document.activeElement);
    if (i < 0) return;
    const vertical = getComputedStyle($("#abas")).flexDirection === "column";
    const prox = vertical ? "ArrowDown" : "ArrowRight";
    const ant = vertical ? "ArrowUp" : "ArrowLeft";
    let n = null;
    if (e.key === prox) n = (i + 1) % abas.length;
    else if (e.key === ant) n = (i - 1 + abas.length) % abas.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = abas.length - 1;
    if (n === null) return;
    e.preventDefault();
    abas[n].focus();
    selecionar(abas[n].dataset.id);
  });

  const painel = $("#painel");
  painel.addEventListener("click", (e) => {
    if (e.target.closest("#limparFiltros")) {
      estado.cat = "todos"; estado.busca = ""; $("#busca").value = "";
      renderChips(); renderAbas(); return;
    }
    const nav = e.target.closest("[data-nav]");
    if (nav) { e.stopPropagation(); irFoto(Number(nav.dataset.nav)); return; }
    const mini = e.target.closest("[data-foto]");
    if (mini) { estado.foto = Number(mini.dataset.foto); atualizarFoto(); return; }
    const q = e.target.closest("[data-q]");
    if (q) {
      const lim = Math.min(20, estoqueDe(porId(estado.ativo)));
      estado.qtd = Math.min(lim, Math.max(1, estado.qtd + Number(q.dataset.q)));
      $("#qtdPeca").textContent = estado.qtd; return;
    }
    if (e.target.closest("#btnAdd")) { adicionar(estado.ativo, estado.qtd); return; }
    if (e.target.closest("#btnComprar")) { adicionar(estado.ativo, estado.qtd, true); abrirSacola(); return; }
    if (e.target.closest("#palco")) abrirFoto();
  });

  // Aproximação com o mouse sobre a foto
  painel.addEventListener("pointermove", (e) => {
    const palco = e.target.closest("#palco");
    if (!palco || e.pointerType !== "mouse" || e.target.closest(".seta")) return;
    const r = palco.getBoundingClientRect();
    const img = $("#fotoPrincipal");
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    palco.classList.add("zoom");
  });
  painel.addEventListener("pointerout", (e) => {
    const palco = e.target.closest("#palco");
    if (palco && !palco.contains(e.relatedTarget)) palco.classList.remove("zoom");
  });

  // Passar foto com o dedo
  let x0 = null;
  painel.addEventListener("touchstart", (e) => { if (e.target.closest("#palco")) x0 = e.touches[0].clientX; }, { passive: true });
  painel.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45 && porId(estado.ativo).fotos.length > 1) { irFoto(dx < 0 ? 1 : -1); }
  }, { passive: true });
  painel.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight" && porId(estado.ativo)) irFoto(1);
    if (e.key === "ArrowLeft" && porId(estado.ativo)) irFoto(-1);
  });
}

/* Foto ampliada */
function abrirFoto() {
  const dlg = $("#dlgFoto");
  mostrarFotoGrande();
  if (!dlg.open) dlg.showModal();
}
function mostrarFotoGrande() {
  const p = porId(estado.ativo);
  $("#fotoGrande").src = p.fotos[estado.foto];
  $("#fotoGrande").alt = `${p.nome}, foto ${estado.foto + 1} de ${p.fotos.length}`;
  $("#fotoLegenda").textContent = `${p.nome} (${estado.foto + 1} de ${p.fotos.length})`;
  const varias = p.fotos.length > 1;
  $("#fotoAnt").hidden = !varias; $("#fotoProx").hidden = !varias;
}
function iniciarFotoGrande() {
  $("#fotoAnt").addEventListener("click", () => { irFoto(-1); mostrarFotoGrande(); });
  $("#fotoProx").addEventListener("click", () => { irFoto(1); mostrarFotoGrande(); });
  $("#dlgFoto").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { irFoto(1); mostrarFotoGrande(); }
    if (e.key === "ArrowLeft") { irFoto(-1); mostrarFotoGrande(); }
  });
  $("#dlgFoto").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
}

/* ==========================================================================
   Sacola
   ========================================================================== */
function salvarSacola() { guardar.gravar(CHAVES.carrinho, estado.carrinho); }
function totalSacola() { return estado.carrinho.reduce((s, i) => s + (porId(i.id)?.preco || 0) * i.qtd, 0); }
function qtdSacola() { return estado.carrinho.reduce((s, i) => s + i.qtd, 0); }

function adicionar(id, qtd = 1, silencioso = false) {
  const p = porId(id);
  const lim = Math.min(50, estoqueDe(p));
  const item = estado.carrinho.find((i) => i.id === id);
  const atual = item ? item.qtd : 0;
  if (lim === 0) { aviso(`${p.nome} está esgotada.`); return; }
  if (atual + qtd > lim) {
    qtd = lim - atual;
    if (qtd <= 0) { aviso(`Só temos ${lim} ${lim === 1 ? "unidade" : "unidades"} de ${p.nome}, e já estão na sua sacola.`); return; }
    aviso(`Só temos ${lim} ${lim === 1 ? "unidade" : "unidades"} de ${p.nome}. Colocamos o máximo na sacola.`);
    silencioso = true;
  }
  if (item) item.qtd += qtd; else estado.carrinho.push({ id, qtd });
  estado.pedido = null; estado.etapa = "cart";
  salvarSacola(); renderContador(); renderSacola();
  if (!silencioso) aviso(`${porId(id).nome} foi para a sacola.`);
}
function mudarQtd(id, delta) {
  const item = estado.carrinho.find((i) => i.id === id);
  if (!item) return;
  const lim = Math.min(50, estoqueDe(porId(id)));
  if (delta > 0 && item.qtd >= lim) { aviso(`Só temos ${lim} ${lim === 1 ? "unidade" : "unidades"} desta peça.`); return; }
  item.qtd += delta;
  if (item.qtd <= 0) estado.carrinho = estado.carrinho.filter((i) => i.id !== id);
  estado.pedido = null;
  salvarSacola(); renderContador(); renderSacola();
}
function removerItem(id) {
  estado.carrinho = estado.carrinho.filter((i) => i.id !== id);
  estado.pedido = null;
  salvarSacola(); renderContador(); renderSacola();
}
function renderContador() {
  const c = $("#contador");
  c.textContent = qtdSacola();
  c.classList.add("pulo");
  setTimeout(() => c.classList.remove("pulo"), 260);
}

function linhasResumo() {
  return `<div><span>Peças (${qtdSacola()})</span><span>${moeda(totalSacola())}</span></div>
          <div class="total"><span>Total do pedido</span><strong>${moeda(totalSacola())}</strong></div>`;
}

function renderSacola() {
  const box = $("#itensSacola");
  if (!estado.carrinho.length) {
    box.innerHTML = `<div class="sacola-vazia"><p>Sua sacola está vazia.</p><button type="button" class="btn btn-prata" id="verPecas">Ver as peças</button></div>`;
    $("#resumoSacola").hidden = true;
    $("#irEntrega").hidden = true;
  } else {
    box.innerHTML = estado.carrinho.map((i) => {
      const p = porId(i.id);
      return `<div class="item" data-id="${p.id}">
        <img src="${esc(p.fotos[0])}" alt="${esc(p.nome)}" />
        <div>
          <h3>${esc(p.nome)}</h3>
          <div class="qtd" role="group" aria-label="Quantidade de ${esc(p.nome)}">
            <button type="button" data-d="-1" aria-label="Diminuir">−</button>
            <output>${i.qtd}</output>
            <button type="button" data-d="1" aria-label="Aumentar">+</button>
          </div>
        </div>
        <div class="item-dir"><span class="item-preco">${moeda(p.preco * i.qtd)}</span><button type="button" class="item-remover" data-rm="1">Remover</button></div>
      </div>`;
    }).join("");
    $("#resumoSacola").hidden = false;
    $("#resumoSacola").innerHTML = linhasResumo();
    $("#irEntrega").hidden = false;
  }
  $("#resumoEntrega").innerHTML = linhasResumo();
  definirEtapa(estado.pedido ? "pix" : estado.etapa);
}

function definirEtapa(etapa) {
  if (etapa === "entrega" && !estado.carrinho.length) etapa = "cart";
  estado.etapa = etapa;
  $("#vSacola").hidden = etapa !== "cart";
  $("#vEntrega").hidden = etapa !== "entrega";
  $("#vPix").hidden = etapa !== "pix";
  const ordem = ["cart", "entrega", "pix"];
  $$("#etapas li").forEach((li) => {
    const i = ordem.indexOf(li.dataset.etapa);
    li.classList.toggle("ativa", li.dataset.etapa === etapa);
    li.classList.toggle("feita", i < ordem.indexOf(etapa));
    if (li.dataset.etapa === etapa) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  $("#gavetaTitulo").textContent = etapa === "cart" ? "Sua sacola" : etapa === "entrega" ? "Dados de entrega" : "Pagamento por Pix";
  $("#gavetaCorpo").scrollTo({ top: 0 });
}

let focoAntes = null;
function abrirSacola() {
  focoAntes = document.activeElement;
  renderSacola();
  const g = $("#gaveta");
  $("#fundoSacola").hidden = false;
  g.classList.add("aberta");
  g.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  g.focus();
  if (consentimento()?.preferencias) preencherEntregaSalva();
}
function fecharSacola() {
  const g = $("#gaveta");
  g.classList.remove("aberta");
  g.setAttribute("aria-hidden", "true");
  $("#fundoSacola").hidden = true;
  document.body.style.overflow = "";
  if (focoAntes && focoAntes.focus) focoAntes.focus();
}

function iniciarSacola() {
  $("#abrirSacola").addEventListener("click", abrirSacola);
  $("#fecharSacola").addEventListener("click", fecharSacola);
  $("#fundoSacola").addEventListener("click", fecharSacola);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#gaveta").classList.contains("aberta") && !document.querySelector("dialog[open]")) fecharSacola();
  });
  $("#itensSacola").addEventListener("click", (e) => {
    if (e.target.closest("#verPecas")) { fecharSacola(); location.hash = "#pecas"; return; }
    const item = e.target.closest(".item");
    if (!item) return;
    const d = e.target.closest("[data-d]");
    if (d) mudarQtd(item.dataset.id, Number(d.dataset.d));
    if (e.target.closest("[data-rm]")) removerItem(item.dataset.id);
  });
  $("#irEntrega").addEventListener("click", () => { definirEtapa("entrega"); if (consentimento()?.preferencias) preencherEntregaSalva(); });
  $("#voltarSacola").addEventListener("click", () => definirEtapa("cart"));
  $("#novoPedido").addEventListener("click", () => {
    estado.carrinho = []; estado.pedido = null; estado.etapa = "cart";
    salvarSacola(); renderContador(); renderSacola();
  });
  iniciarEntrega();
  renderContador();
}

/* ==========================================================================
   Entrega: máscaras, CEP e envio
   ========================================================================== */
function mascaraCep(v) { const n = v.replace(/\D/g, "").slice(0, 8); return n.length > 5 ? n.slice(0, 5) + "-" + n.slice(5) : n; }
function mascaraTel(v) {
  const n = v.replace(/\D/g, "").slice(0, 11);
  if (n.length <= 2) return n;
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
}

function preencherEntregaSalva() {
  const d = guardar.ler(CHAVES.entrega, null);
  if (!d) return;
  const f = $("#formEntrega");
  const mapa = { nome: "nome", email: "email", tel: "tel", cep: "cep", rua: "rua", num: "num", comp: "comp", bairro: "bairro", cidade: "cidade", uf: "uf" };
  Object.entries(mapa).forEach(([k, nome]) => { if (d[k] && f.elements[nome] && !f.elements[nome].value) f.elements[nome].value = d[k]; });
}

function iniciarEntrega() {
  const f = $("#formEntrega");
  f.elements.cep.addEventListener("input", async (e) => {
    e.target.value = mascaraCep(e.target.value);
    const dica = $("#dicaCep");
    const cep = e.target.value.replace(/\D/g, "");
    if (cep.length < 8) { dica.textContent = "Preenche rua, bairro e cidade sozinho."; dica.className = "dica"; return; }
    dica.textContent = "Buscando endereço..."; dica.className = "dica";
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const d = await r.json();
      if (d.erro) throw new Error("não achou");
      if (d.logradouro) f.elements.rua.value = d.logradouro;
      if (d.bairro) f.elements.bairro.value = d.bairro;
      if (d.localidade) f.elements.cidade.value = d.localidade;
      if (d.uf) f.elements.uf.value = d.uf;
      dica.textContent = "Endereço encontrado. Confira e informe o número."; dica.className = "dica ok";
      f.elements.num.focus();
    } catch {
      dica.textContent = "Não achamos esse CEP. Preencha o endereço à mão."; dica.className = "dica ruim";
    }
  });
  f.elements.tel.addEventListener("input", (e) => { e.target.value = mascaraTel(e.target.value); });
  f.elements.uf.addEventListener("input", (e) => { e.target.value = e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase(); });
  $$("input", f).forEach((i) => i.addEventListener("input", () => i.classList.remove("invalido")));
  f.addEventListener("submit", finalizarPedido);
}

function finalizarPedido(e) {
  e.preventDefault();
  const f = e.currentTarget;
  const erro = $("#erroEntrega");
  erro.hidden = true;
  let primeiro = null;
  $$("input[required]", f).forEach((i) => {
    const vazio = i.type === "checkbox" ? !i.checked : !i.value.trim();
    const invalido = vazio || (i.type === "email" && !i.validity.valid);
    i.classList.toggle("invalido", invalido);
    if (invalido && !primeiro) primeiro = i;
  });
  const cepOk = f.elements.cep.value.replace(/\D/g, "").length === 8;
  const telOk = f.elements.tel.value.replace(/\D/g, "").length >= 10;
  if (!primeiro && !cepOk) { f.elements.cep.classList.add("invalido"); primeiro = f.elements.cep; }
  if (!primeiro && !telOk) { f.elements.tel.classList.add("invalido"); primeiro = f.elements.tel; }
  if (!estado.carrinho.length) { erro.textContent = "Sua sacola está vazia. Escolha uma peça antes de finalizar."; erro.hidden = false; return; }
  if (primeiro) {
    erro.textContent = primeiro.type === "checkbox"
      ? "Para continuar, marque a caixa de concordância com a política de privacidade."
      : "Confira os campos destacados. Todos os campos com endereço e contato são obrigatórios, menos o complemento.";
    erro.hidden = false;
    primeiro.focus();
    return;
  }

  const problema = estado.carrinho.find((i) => { const p = porId(i.id); return p.ativo === false || i.qtd > estoqueDe(p); });
  if (problema) {
    erro.textContent = `A peça "${porId(problema.id).nome}" não tem estoque suficiente. Volte para a sacola e ajuste a quantidade.`;
    erro.hidden = false;
    return;
  }

  const dados = {
    nome: f.elements.nome.value.trim(), email: f.elements.email.value.trim(), tel: f.elements.tel.value.trim(),
    cep: f.elements.cep.value.trim(), rua: f.elements.rua.value.trim(), num: f.elements.num.value.trim(),
    comp: f.elements.comp.value.trim(), bairro: f.elements.bairro.value.trim(), cidade: f.elements.cidade.value.trim(),
    uf: f.elements.uf.value.trim().toUpperCase()
  };
  const agora = new Date();
  const codigo = "RS-" + String(agora.getFullYear()).slice(2) + String(agora.getMonth() + 1).padStart(2, "0") + String(agora.getDate()).padStart(2, "0") + "-" + String(Math.floor(1000 + Math.random() * 9000));
  const itens = estado.carrinho.map((i) => ({ id: i.id, nome: porId(i.id).nome, qtd: i.qtd, preco: porId(i.id).preco }));
  const total = Math.round(totalSacola() * 100) / 100;
  const payload = gerarPix({ valor: total, txid: codigo.replace(/\W/g, "") });

  estado.pedido = { codigo, dados, itens, total, payload };
  if (consentimento()?.preferencias) guardar.gravar(CHAVES.entrega, dados);
  mostrarPix();
}

/* ==========================================================================
   Pix: código Copia e Cola (BR Code) e QR Code
   ========================================================================== */
function emv(id, valor) { return id + String(valor.length).padStart(2, "0") + valor; }
function crc16(texto) {
  let crc = 0xFFFF;
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
function semAcento(s) { return normaliza(s).replace(/[^a-z0-9 ]/g, "").toUpperCase(); }

function gerarPix({ valor, txid }) {
  const conta = emv("00", "br.gov.bcb.pix") + emv("01", LOJA.pixChave);
  let p = emv("00", "01") + emv("01", "11") + emv("26", conta) + emv("52", "0000") + emv("53", "986");
  if (valor > 0) p += emv("54", valor.toFixed(2));
  p += emv("58", "BR") + emv("59", semAcento(LOJA.pixNome).slice(0, 25)) + emv("60", semAcento(LOJA.pixCidade).slice(0, 15));
  p += emv("62", emv("05", (txid || "***").slice(0, 25)));
  p += "6304";
  return p + crc16(p);
}

function carregarScript(src) {
  return new Promise((ok, falha) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = falha;
    document.head.appendChild(s);
  });
}
async function desenharQr(texto) {
  const caixa = $("#qrCaixa");
  const aviso = $("#qrAviso");
  caixa.innerHTML = ""; aviso.hidden = true;
  try {
    if (typeof window.qrcode !== "function") {
      await carregarScript("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js");
    }
    const qr = window.qrcode(0, "M");
    qr.addData(texto);
    qr.make();
    caixa.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
    const svg = $("svg", caixa);
    if (svg) { svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "QR Code Pix do pedido"); }
  } catch {
    aviso.hidden = false;
  }
}

function mostrarPix() {
  const o = estado.pedido;
  if (!o) return;
  $("#pixCodigo").textContent = o.codigo;
  $("#pixValor").textContent = moeda(o.total);
  $("#pixCopiaCola").value = o.payload;
  $("#pixChaveTxt").textContent = LOJA.pixChave;
  const d = o.dados;
  $("#pixResumo").innerHTML = `
    <p><strong>Entrega para ${esc(d.nome)}</strong><br>${esc(d.rua)}, ${esc(d.num)}${d.comp ? " (" + esc(d.comp) + ")" : ""}, ${esc(d.bairro)}<br>${esc(d.cidade)}/${esc(d.uf)}, CEP ${esc(d.cep)}</p>
    <ul>${o.itens.map((i) => `<li>${i.qtd}x ${esc(i.nome)}</li>`).join("")}</ul>`;
  const corpo = [
    `Pedido ${o.codigo}`, "",
    `Nome: ${d.nome}`, `E-mail: ${d.email}`, `Telefone: ${d.tel}`,
    `Endereço: ${d.rua}, ${d.num}${d.comp ? " (" + d.comp + ")" : ""}, ${d.bairro}, ${d.cidade}/${d.uf}, CEP ${d.cep}`, "",
    "Peças:", ...o.itens.map((i) => `${i.qtd}x ${i.nome} (${moeda(i.preco)})`), "",
    `Total pago por Pix: ${moeda(o.total)}`, "", "Segue o comprovante em anexo."
  ].join("\n");
  $("#enviarEmail").href = `mailto:${LOJA.email}?subject=${encodeURIComponent("Pedido " + o.codigo)}&body=${encodeURIComponent(corpo)}`;
  definirEtapa("pix");
  desenharQr(o.payload);
}

function iniciarPix() {
  $("#copiarPix").addEventListener("click", () => copiar($("#pixCopiaCola").value, "Código Pix copiado."));
  $("#copiarChave").addEventListener("click", () => copiar(LOJA.pixChave, "Chave Pix copiada."));
  $("#pixCopiaCola").addEventListener("focus", (e) => e.target.select());
}

/* ==========================================================================
   LGPD: consentimento, cookies, política, exportar e apagar
   ========================================================================== */
function consentimento() {
  const c = guardar.ler(CHAVES.consent, null);
  return c && c.versao === VERSAO_CONSENT ? c : null;
}
function registrarConsentimento(preferencias) {
  guardar.gravar(CHAVES.consent, { versao: VERSAO_CONSENT, data: new Date().toISOString(), necessarios: true, preferencias: !!preferencias });
  if (!preferencias) { guardar.apagar(CHAVES.entrega); guardar.apagar(CHAVES.ultima); }
  else guardar.gravar(CHAVES.ultima, estado.ativo);
  $("#cookie").hidden = true;
  atualizarStatusConsent();
}
function atualizarStatusConsent() {
  const c = consentimento();
  $("#chkPref").checked = !!c?.preferencias;
  $("#statusConsent").textContent = c
    ? `Sua última escolha foi salva em ${new Date(c.data).toLocaleString("pt-BR")}.`
    : "Você ainda não fez uma escolha. Por enquanto só os cookies necessários estão ativos.";
}

function dadosDoUsuario() {
  return {
    gerado_em: new Date().toISOString(),
    loja: LOJA.nome,
    consentimento: guardar.ler(CHAVES.consent, null),
    sacola: estado.carrinho.map((i) => ({ peca: porId(i.id)?.nome, quantidade: i.qtd })),
    dados_de_entrega_salvos: guardar.ler(CHAVES.entrega, null),
    ultima_peca_vista: guardar.ler(CHAVES.ultima, null)
  };
}
function baixarDados() {
  const blob = new Blob([JSON.stringify(dadosDoUsuario(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "meus-dados-rosa-semijoias.json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  aviso("Arquivo com os seus dados baixado.");
}
function apagarTudo() {
  if (!confirm("Isso apaga a sacola, os dados de entrega salvos e o registro do seu consentimento neste aparelho. Continuar?")) return;
  Object.values(CHAVES).forEach((k) => guardar.apagar(k));
  estado.carrinho = []; estado.pedido = null; estado.etapa = "cart";
  $("#formEntrega").reset();
  renderContador(); renderSacola();
  atualizarStatusConsent();
  $$("dialog[open]").forEach((d) => d.close());
  $("#cookie").hidden = false;
  aviso("Dados apagados e consentimento revogado.");
}

function iniciarPrivacidade() {
  // Abrir janelas
  document.addEventListener("click", (e) => {
    const abrir = e.target.closest("[data-abrir]");
    if (abrir) {
      const dlg = document.getElementById(abrir.dataset.abrir);
      if (!dlg) return;
      if (dlg.id === "dlgCookies") atualizarStatusConsent();
      const aberto = document.querySelector("dialog[open]");
      if (aberto && aberto !== dlg) aberto.close();
      if (!dlg.open) dlg.showModal();
      return;
    }
    if (e.target.closest("[data-fechar]")) { e.target.closest("dialog").close(); return; }
    const acao = e.target.closest("[data-acao]");
    if (acao) { if (acao.dataset.acao === "baixar") baixarDados(); if (acao.dataset.acao === "apagar") apagarTudo(); }
  });
  $$("dialog.dlg:not(.dlg-foto)").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

  $("#ckAceitar").addEventListener("click", () => { registrarConsentimento(true); aviso("Preferências salvas: tudo aceito."); });
  $("#ckNecessarios").addEventListener("click", () => { registrarConsentimento(false); aviso("Preferências salvas: só os necessários."); });
  $("#aceitarTudo2").addEventListener("click", () => { registrarConsentimento(true); $("#dlgCookies").close(); aviso("Preferências salvas: tudo aceito."); });
  $("#salvarCookies").addEventListener("click", () => {
    registrarConsentimento($("#chkPref").checked);
    $("#dlgCookies").close();
    aviso("Sua escolha foi salva.");
  });
  $("#revogarCookies").addEventListener("click", apagarTudo);
  $("#btnBaixar").addEventListener("click", baixarDados);
  $("#btnApagar").addEventListener("click", apagarTudo);

  if (!consentimento()) $("#cookie").hidden = false;
  atualizarStatusConsent();
}

/* ==========================================================================
   Rolagem, efeitos e início
   ========================================================================== */
function iniciarRolagem() {
  const barra = $("#progresso");
  const subir = $("#subir");
  let pendente = false;
  const atualizar = () => {
    pendente = false;
    const topo = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = `scaleX(${total > 0 ? Math.min(1, topo / total) : 0})`;
    subir.hidden = topo < 700;
  };
  window.addEventListener("scroll", () => { if (!pendente) { pendente = true; requestAnimationFrame(atualizar); } }, { passive: true });
  window.addEventListener("resize", atualizar);
  atualizar();
  subir.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

function iniciarMoldura() {
  const m = $("#moldura");
  if (!m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  m.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = m.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    m.style.setProperty("--mx", `${x * 100}%`);
    m.style.setProperty("--my", `${y * 100}%`);
    m.style.setProperty("--ry", `${(x - .5) * 8}deg`);
    m.style.setProperty("--rx", `${(.5 - y) * 8}deg`);
  });
  m.addEventListener("pointerleave", () => { m.style.setProperty("--rx", "0deg"); m.style.setProperty("--ry", "0deg"); });
}

function abrirPeloEndereco() {
  const m = location.hash.match(/^#peca-(p\d+)$/);
  if (m && porId(m[1])) {
    estado.ativo = m[1];
    renderAbas();
    selecionar(m[1], { foco: false });
    return true;
  }
  return false;
}

async function atualizarCatalogo() {
  const publicado = await carregarCatalogoPublicado();
  const previa = sessaoAdminValida();
  if (!publicado && !previa) return;
  restaurarBase();
  if (publicado) aplicarCatalogo(publicado);
  if (previa) {
    aplicarCatalogo(guardar.ler(CHAVES_ADMIN.rascunho, null));
    $("#previa").hidden = false;
  }
  estado.carrinho = estado.carrinho.filter((i) => porId(i.id) && porId(i.id).ativo !== false);
  estado.carrinho.forEach((i) => { i.qtd = Math.min(i.qtd, estoqueDe(porId(i.id)), 50); });
  estado.carrinho = estado.carrinho.filter((i) => i.qtd > 0);
  salvarSacola(); renderContador(); renderSacola();
  contagensHero(); renderChips(); renderAbas();
}

function iniciar() {
  $("#ano").textContent = new Date().getFullYear();
  if (!abrirPeloEndereco()) {
    const ultima = consentimento()?.preferencias ? guardar.ler(CHAVES.ultima, null) : null;
    if (ultima && porId(ultima)) estado.ativo = ultima;
  }
  iniciarVitrine();
  iniciarFotoGrande();
  iniciarSacola();
  iniciarPix();
  iniciarPrivacidade();
  iniciarRolagem();
  iniciarMoldura();
  window.addEventListener("hashchange", abrirPeloEndereco);
  atualizarCatalogo();
}

document.addEventListener("DOMContentLoaded", iniciar);
