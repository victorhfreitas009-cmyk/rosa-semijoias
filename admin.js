"use strict";

/* ==========================================================================
   Painel da loja: login do administrador e edição do catálogo.
   Importante: este painel roda inteiro no navegador. A senha fica protegida por
   hash (PBKDF2), mas só vale para este navegador. Quem publica as mudanças é o
   arquivo catalogo.json, enviado por você para a pasta do site.
   ========================================================================== */

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const moeda = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const normaliza = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const SESSAO_MIN = 30;
const ITERACOES = 210000;
const MAX_TENTATIVAS = 5;
const BLOQUEIO_MIN = 5;

const arm = {
  ler(k, p) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : p; } catch { return p; } },
  gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  apagar(k) { try { localStorage.removeItem(k); } catch { /* sem acesso */ } }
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

/* ==========================================================================
   Senha: hash com sal
   ========================================================================== */
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function gerarHash(senha, saltB64, iter = ITERACOES) {
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: deB64(saltB64), iterations: iter }, chave, 256);
  return b64(bits);
}
function iguais(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function senhaForte(s) { return s.length >= 8 && /[a-zA-Z]/.test(s) && /\d/.test(s); }
async function novaConta(email, senha) {
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  return { email: email.trim().toLowerCase(), salt, iter: ITERACOES, hash: await gerarHash(senha, salt), criada: new Date().toISOString() };
}

/* ==========================================================================
   Sessão
   ========================================================================== */
function abrirSessao() {
  const token = b64(crypto.getRandomValues(new Uint8Array(16)));
  localStorage.setItem(CHAVES_ADMIN.sessao, JSON.stringify({ token, exp: Date.now() + SESSAO_MIN * 60000 }));
}
function renovarSessao() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVES_ADMIN.sessao) || "null");
    if (s) { s.exp = Date.now() + SESSAO_MIN * 60000; localStorage.setItem(CHAVES_ADMIN.sessao, JSON.stringify(s)); }
  } catch { /* ignora */ }
}
function encerrarSessao() { try { localStorage.removeItem(CHAVES_ADMIN.sessao); } catch { /* ignora */ } }

/* ==========================================================================
   Telas
   ========================================================================== */
function mostrar(tela) {
  $("#telaEntrada").hidden = tela === "painel";
  $("#telaPainel").hidden = tela !== "painel";
  $("#formCriar").hidden = tela !== "criar";
  $("#formEntrar").hidden = tela !== "entrar";
  if (tela === "criar") $("#cEmail").focus();
  if (tela === "entrar") $("#lEmail").focus();
}
function erroEm(id, texto) { const e = $(id); e.textContent = texto; e.hidden = !texto; }

function iniciarEntrada() {
  if (!window.crypto || !crypto.subtle) {
    $("#telaEntrada").hidden = false;
    $("#avisoCrypto").hidden = false;
    return;
  }
  $("#verSenha").addEventListener("click", (e) => {
    const campo = $("#lSenha");
    const ver = campo.type === "password";
    campo.type = ver ? "text" : "password";
    e.currentTarget.textContent = ver ? "Ocultar" : "Mostrar";
    e.currentTarget.setAttribute("aria-pressed", String(ver));
  });

  $("#formCriar").addEventListener("submit", async (e) => {
    e.preventDefault();
    erroEm("#erroCriar", "");
    const email = $("#cEmail").value.trim();
    const s1 = $("#cSenha").value, s2 = $("#cSenha2").value;
    if (!/^\S+@\S+\.\S+$/.test(email)) return erroEm("#erroCriar", "Digite um e-mail válido.");
    if (!senhaForte(s1)) return erroEm("#erroCriar", "A senha precisa ter pelo menos 8 caracteres, com letras e números.");
    if (s1 !== s2) return erroEm("#erroCriar", "As duas senhas não são iguais.");
    const btn = e.submitter; if (btn) btn.disabled = true;
    const conta = await novaConta(email, s1);
    if (btn) btn.disabled = false;
    if (!arm.gravar(CHAVES_ADMIN.conta, conta)) return erroEm("#erroCriar", "O navegador não deixou salvar o acesso. Verifique se o armazenamento está liberado.");
    abrirSessao();
    await abrirPainel();
  });

  $("#formEntrar").addEventListener("submit", async (e) => {
    e.preventDefault();
    erroEm("#erroEntrar", "");
    const t = arm.ler(CHAVES_ADMIN.tentativas, { n: 0, ate: 0 });
    if (t.ate > Date.now()) {
      const min = Math.ceil((t.ate - Date.now()) / 60000);
      return erroEm("#erroEntrar", `Muitas tentativas erradas. Tente de novo em ${min} ${min === 1 ? "minuto" : "minutos"}.`);
    }
    const conta = arm.ler(CHAVES_ADMIN.conta, null);
    const email = $("#lEmail").value.trim().toLowerCase();
    const senha = $("#lSenha").value;
    if (!conta) { mostrar("criar"); return; }
    const btn = $("#btnEntrar"); btn.disabled = true;
    const hash = await gerarHash(senha, conta.salt, conta.iter);
    btn.disabled = false;
    if (email === conta.email && iguais(hash, conta.hash)) {
      arm.apagar(CHAVES_ADMIN.tentativas);
      $("#lSenha").value = "";
      abrirSessao();
      await abrirPainel();
    } else {
      const n = t.n + 1;
      if (n >= MAX_TENTATIVAS) {
        arm.gravar(CHAVES_ADMIN.tentativas, { n: 0, ate: Date.now() + BLOQUEIO_MIN * 60000 });
        erroEm("#erroEntrar", `E-mail ou senha incorretos. O acesso ficou bloqueado por ${BLOQUEIO_MIN} minutos.`);
      } else {
        arm.gravar(CHAVES_ADMIN.tentativas, { n, ate: 0 });
        erroEm("#erroEntrar", `E-mail ou senha incorretos. Restam ${MAX_TENTATIVAS - n} ${MAX_TENTATIVAS - n === 1 ? "tentativa" : "tentativas"}.`);
      }
    }
  });

  $("#esqueci").addEventListener("click", () => {
    if (!confirm("Como o painel guarda o acesso só neste navegador, a única forma de redefinir é apagar o acesso atual e criar um novo. O rascunho de preços e estoque não é apagado. Continuar?")) return;
    arm.apagar(CHAVES_ADMIN.conta); arm.apagar(CHAVES_ADMIN.tentativas);
    mostrar("criar");
  });
}

/* ==========================================================================
   Painel: estado e lista
   ========================================================================== */
const ui = { busca: "", cat: "todos", sit: "todas", editando: null };
let ociosoTimer = null;

let snapPublicado = {};

function guardarSnapshotPublicado() {
  snapPublicado = {};
  PRODUTOS.forEach((p) => { snapPublicado[p.id] = JSON.stringify({ n: p.nome, c: p.cat, d: p.desc, p: p.preco, e: p.estoque ?? null, a: p.ativo !== false, f: p.fotos }); });
}
function alterada(p) {
  const atual = JSON.stringify({ n: p.nome, c: p.cat, d: p.desc, p: p.preco, e: p.estoque ?? null, a: p.ativo !== false, f: p.fotos });
  return snapPublicado[p.id] !== atual;
}

async function abrirPainel() {
  mostrar("painel");
  restaurarBase();
  const publicado = await carregarCatalogoPublicado();
  if (publicado) aplicarCatalogo(publicado);
  guardarSnapshotPublicado();
  const rascunho = arm.ler(CHAVES_ADMIN.rascunho, null);
  if (rascunho) aplicarCatalogo(rascunho);
  preencherFiltros();
  renderTudo();
  statusRascunho();
  renovarSessao();
}

function preencherFiltros() {
  $("#aCat").innerHTML = CATEGORIAS.map((c) => `<option value="${c.id}">${c.id === "todos" ? "Todos os tipos" : c.nome}</option>`).join("");
  $("#pCat").innerHTML = CATEGORIAS.filter((c) => c.id !== "todos").map((c) => `<option value="${c.id}">${c.nome}</option>`).join("");
}

function filtradas() {
  const q = normaliza(ui.busca.trim());
  return PRODUTOS.filter((p) => {
    if (ui.cat !== "todos" && p.cat !== ui.cat) return false;
    if (q && !normaliza(p.nome).includes(q)) return false;
    const est = estoqueDe(p);
    if (ui.sit === "esgotadas" && est !== 0) return false;
    if (ui.sit === "poucas" && !(est > 0 && est <= 5)) return false;
    if (ui.sit === "ocultas" && p.ativo !== false) return false;
    if (ui.sit === "alteradas" && !alterada(p)) return false;
    return true;
  });
}

function renderResumo() {
  const total = PRODUTOS.length;
  const visiveis = PRODUTOS.filter((p) => p.ativo !== false).length;
  const esgotadas = PRODUTOS.filter((p) => estoqueDe(p) === 0).length;
  const controladas = PRODUTOS.filter((p) => typeof p.estoque === "number");
  const unidades = controladas.reduce((s, p) => s + p.estoque, 0);
  const valor = controladas.reduce((s, p) => s + p.estoque * p.preco, 0);
  $("#stTotal").textContent = total;
  $("#stVisiveis").textContent = visiveis;
  $("#stEsgotadas").textContent = esgotadas;
  $("#stUnidades").textContent = unidades;
  $("#stValor").textContent = moeda(valor);
}

function linha(p) {
  const est = typeof p.estoque === "number" ? p.estoque : "";
  const esg = estoqueDe(p) === 0;
  return `<tr data-id="${esc(p.id)}" class="${alterada(p) ? "alterada" : ""} ${p.ativo === false ? "oculta" : ""} ${esg ? "sel-fim" : ""}">
    <td><div class="t-peca"><img src="${esc(p.fotos[0])}" alt="" loading="lazy" /><div class="t-nome">${esc(p.nome)}${BASE.some((b) => b.id === p.id) ? "" : '<span class="tag">nova</span>'}${alterada(p) ? '<span class="tag">alterada</span>' : ""}<small>${p.fotos.length} ${p.fotos.length === 1 ? "foto" : "fotos"}</small></div></div></td>
    <td>${esc(NOME_TIPO[p.cat] || p.cat)}</td>
    <td><input type="number" min="0" step="0.01" inputmode="decimal" value="${p.preco.toFixed(2)}" data-campo="preco" aria-label="Preço de ${esc(p.nome)}" /></td>
    <td><input type="number" min="0" step="1" inputmode="numeric" value="${est}" placeholder="Sem controle" data-campo="estoque" aria-label="Estoque de ${esc(p.nome)}" /></td>
    <td><label class="chave"><input type="checkbox" data-campo="ativo" ${p.ativo === false ? "" : "checked"} aria-label="Mostrar ${esc(p.nome)} no site" /><span class="chave-trilho" aria-hidden="true"></span></label></td>
    <td class="t-acoes"><button type="button" class="btn btn-contorno btn-peq" data-editar="1">Editar</button></td>
  </tr>`;
}

function renderTabela() {
  const lista = filtradas();
  $("#aResultado").textContent = lista.length === 1 ? "1 peça na lista" : `${lista.length} peças na lista`;
  $("#corpoTabela").innerHTML = lista.length
    ? lista.map(linha).join("")
    : `<tr><td colspan="6" style="padding:28px;text-align:center;color:var(--s600)">Nenhuma peça com esses filtros.</td></tr>`;
}
function renderTudo() { renderResumo(); renderTabela(); }

/* ==========================================================================
   Rascunho
   ========================================================================== */
function salvarRascunho() {
  const c = gerarCatalogo();
  const ok = arm.gravar(CHAVES_ADMIN.rascunho, c);
  const quantas = Object.keys(c.itens).length + c.novos.length;
  statusRascunho(ok ? quantas : -1);
  renovarSessao();
}
function statusRascunho(q) {
  const el = $("#statusRascunho");
  if (q === -1) { el.textContent = "Não foi possível salvar o rascunho neste navegador."; return; }
  const c = arm.ler(CHAVES_ADMIN.rascunho, null);
  if (q === undefined) q = c ? Object.keys(c.itens || {}).length + (c.novos || []).length : 0;
  const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const alt = PRODUTOS.filter(alterada).length;
  el.textContent = alt
    ? `${alt} ${alt === 1 ? "peça alterada" : "peças alteradas"} em relação ao site publicado. Rascunho salvo às ${hora}.`
    : "Nenhuma mudança em relação ao site publicado.";
}

function iniciarTabela() {
  $("#aBusca").addEventListener("input", (e) => { ui.busca = e.target.value; renderTabela(); });
  $("#aCat").addEventListener("change", (e) => { ui.cat = e.target.value; renderTabela(); });
  $("#aSit").addEventListener("change", (e) => { ui.sit = e.target.value; renderTabela(); });

  $("#corpoTabela").addEventListener("change", (e) => {
    const tr = e.target.closest("tr[data-id]");
    const campo = e.target.dataset.campo;
    if (!tr || !campo) return;
    const p = PRODUTOS.find((x) => x.id === tr.dataset.id);
    if (campo === "preco") {
      const v = parseFloat(String(e.target.value).replace(",", "."));
      if (!isFinite(v) || v < 0) { e.target.value = p.preco.toFixed(2); aviso("Digite um preço válido."); return; }
      p.preco = Math.round(v * 100) / 100;
    } else if (campo === "estoque") {
      const txt = String(e.target.value).trim();
      if (txt === "") delete p.estoque;
      else {
        const v = parseInt(txt, 10);
        if (!isFinite(v) || v < 0) { e.target.value = typeof p.estoque === "number" ? p.estoque : ""; aviso("Digite um estoque válido."); return; }
        p.estoque = v;
      }
    } else if (campo === "ativo") {
      p.ativo = e.target.checked;
    }
    salvarRascunho();
    renderResumo();
    // atualiza só a linha alterada, sem perder o foco
    tr.classList.toggle("alterada", alterada(p));
    tr.classList.toggle("oculta", p.ativo === false);
    tr.classList.toggle("sel-fim", estoqueDe(p) === 0);
    const nome = $(".t-nome", tr);
    $$(".tag", nome).filter((t) => t.textContent === "alterada").forEach((t) => t.remove());
    if (alterada(p)) $("small", nome).insertAdjacentHTML("beforebegin", '<span class="tag">alterada</span>');
  });

  $("#corpoTabela").addEventListener("click", (e) => {
    const b = e.target.closest("[data-editar]");
    if (b) abrirEdicao(e.target.closest("tr").dataset.id);
  });
}

/* ==========================================================================
   Editar e criar peça
   ========================================================================== */
let fotosTemp = [];

function renderFotosTemp() {
  $("#listaFotos").innerHTML = fotosTemp.map((f, i) => `
    <div class="foto-linha">
      <img src="${esc(f)}" alt="" />
      <span>${esc(f)}</span>
      <div class="foto-botoes">
        <button type="button" data-mv="-1" data-i="${i}" aria-label="Mover para cima" ${i === 0 ? "disabled" : ""}>↑</button>
        <button type="button" data-mv="1" data-i="${i}" aria-label="Mover para baixo" ${i === fotosTemp.length - 1 ? "disabled" : ""}>↓</button>
        <button type="button" data-rm="${i}" aria-label="Remover foto">×</button>
      </div>
    </div>`).join("");
}

function abrirEdicao(id) {
  const nova = !id;
  const p = nova ? { id: "", nome: "", cat: "brincos", preco: 0, desc: "", fotos: [] } : PRODUTOS.find((x) => x.id === id);
  ui.editando = nova ? null : id;
  $("#tPeca").textContent = nova ? "Nova peça" : "Editar peça";
  $("#pNome").value = p.nome;
  $("#pCat").value = p.cat;
  $("#pPreco").value = nova ? "" : p.preco.toFixed(2);
  $("#pEstoque").value = typeof p.estoque === "number" ? p.estoque : "";
  $("#pDesc").value = p.desc;
  $("#pAtivo").checked = p.ativo !== false;
  fotosTemp = [...p.fotos];
  renderFotosTemp();
  $("#pFotoNova").value = "";
  erroEm("#erroPeca", "");
  $("#btnExcluir").hidden = nova || BASE.some((b) => b.id === id);
  $("#dlgPeca").showModal();
  $("#pNome").focus();
}

function iniciarEdicao() {
  $("#btnNovo").addEventListener("click", () => abrirEdicao(null));
  $("#listaFotos").addEventListener("click", (e) => {
    const mv = e.target.closest("[data-mv]");
    const rm = e.target.closest("[data-rm]");
    if (mv) {
      const i = Number(mv.dataset.i), j = i + Number(mv.dataset.mv);
      [fotosTemp[i], fotosTemp[j]] = [fotosTemp[j], fotosTemp[i]];
      renderFotosTemp();
    }
    if (rm) {
      if (fotosTemp.length === 1) { erroEm("#erroPeca", "A peça precisa ter pelo menos uma foto."); return; }
      fotosTemp.splice(Number(rm.dataset.rm), 1);
      erroEm("#erroPeca", "");
      renderFotosTemp();
    }
  });
  $("#btnAddFoto").addEventListener("click", () => {
    const v = $("#pFotoNova").value.trim();
    if (!FOTO_VALIDA.test(v)) return erroEm("#erroPeca", "O caminho precisa começar com assets/ e terminar em .jpg, .png ou .webp.");
    if (fotosTemp.includes(v)) return erroEm("#erroPeca", "Essa foto já está na lista.");
    fotosTemp.push(v); $("#pFotoNova").value = ""; erroEm("#erroPeca", ""); renderFotosTemp();
  });

  $("#formPeca").addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = $("#pNome").value.trim();
    const preco = parseFloat(String($("#pPreco").value).replace(",", "."));
    const txtEst = $("#pEstoque").value.trim();
    if (!nome) return erroEm("#erroPeca", "Informe o nome da peça.");
    if (!isFinite(preco) || preco < 0) return erroEm("#erroPeca", "Informe um preço válido.");
    if (txtEst !== "" && (!/^\d+$/.test(txtEst))) return erroEm("#erroPeca", "O estoque precisa ser um número inteiro, ou ficar vazio.");
    if (!fotosTemp.length) return erroEm("#erroPeca", "Adicione pelo menos uma foto.");
    let p = ui.editando ? PRODUTOS.find((x) => x.id === ui.editando) : null;
    if (!p) {
      p = { id: "n" + Date.now().toString(36), fotos: [] };
      PRODUTOS.push(p);
    }
    p.nome = nome; p.cat = $("#pCat").value; p.preco = Math.round(preco * 100) / 100;
    p.desc = $("#pDesc").value.trim(); p.ativo = $("#pAtivo").checked; p.fotos = [...fotosTemp];
    if (txtEst === "") delete p.estoque; else p.estoque = parseInt(txtEst, 10);
    salvarRascunho(); renderTudo();
    $("#dlgPeca").close();
    aviso("Peça salva no rascunho.");
  });

  $("#btnExcluir").addEventListener("click", () => {
    if (!ui.editando || !confirm("Excluir esta peça nova do rascunho?")) return;
    const i = PRODUTOS.findIndex((x) => x.id === ui.editando);
    if (i >= 0) PRODUTOS.splice(i, 1);
    salvarRascunho(); renderTudo();
    $("#dlgPeca").close();
    aviso("Peça excluída.");
  });
}

/* ==========================================================================
   Reajuste, publicação, importação e senha
   ========================================================================== */
function iniciarFerramentas() {
  $("#btnReajuste").addEventListener("click", () => {
    $("#rPct").value = "";
    $("#rPrevia").textContent = `Serão alteradas ${filtradas().length} peças da lista atual.`;
    $("#dlgReajuste").showModal();
    $("#rPct").focus();
  });
  $("#rPct").addEventListener("input", () => {
    const pct = parseFloat($("#rPct").value.replace(",", "."));
    const l = filtradas();
    $("#rPrevia").textContent = isFinite(pct) && l.length
      ? `Exemplo: ${l[0].nome} vai de ${moeda(l[0].preco)} para ${moeda(Math.round(l[0].preco * (1 + pct / 100) * 100) / 100)}.`
      : `Serão alteradas ${l.length} peças da lista atual.`;
  });
  $("#formReajuste").addEventListener("submit", (e) => {
    e.preventDefault();
    const pct = parseFloat($("#rPct").value.replace(",", "."));
    if (!isFinite(pct) || pct <= -100) return aviso("Digite uma porcentagem válida.");
    const l = filtradas();
    l.forEach((p) => { p.preco = Math.max(0, Math.round(p.preco * (1 + pct / 100) * 100) / 100); });
    salvarRascunho(); renderTudo();
    $("#dlgReajuste").close();
    aviso(`Preço de ${l.length} ${l.length === 1 ? "peça reajustado" : "peças reajustados"}.`);
  });

  $("#btnBaixar").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(gerarCatalogo(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "catalogo.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    aviso("catalogo.json baixado. Envie para a pasta do site.");
  });

  $("#arqImportar").addEventListener("change", async (e) => {
    const arq = e.target.files[0];
    e.target.value = "";
    if (!arq) return;
    try {
      const c = JSON.parse(await arq.text());
      if (!c || typeof c !== "object" || (!c.itens && !c.novos)) throw new Error("formato");
      if (!confirm("Importar este arquivo substitui o rascunho atual. Continuar?")) return;
      restaurarBase(); aplicarCatalogo(c);
      salvarRascunho(); renderTudo();
      aviso("Catálogo importado para o rascunho.");
    } catch {
      aviso("Esse arquivo não parece um catalogo.json válido.");
    }
  });

  $("#btnDescartar").addEventListener("click", async () => {
    if (!confirm("Descartar o rascunho e voltar ao que está publicado no site?")) return;
    arm.apagar(CHAVES_ADMIN.rascunho);
    restaurarBase();
    const publicado = await carregarCatalogoPublicado();
    if (publicado) aplicarCatalogo(publicado);
    renderTudo(); statusRascunho();
    aviso("Rascunho descartado.");
  });

  $("#btnSair").addEventListener("click", () => { encerrarSessao(); location.reload(); });

  $("#btnSenha").addEventListener("click", () => {
    $("#formSenha").reset(); erroEm("#erroSenha", "");
    $("#dlgSenha").showModal();
  });
  $("#formSenha").addEventListener("submit", async (e) => {
    e.preventDefault();
    erroEm("#erroSenha", "");
    const conta = arm.ler(CHAVES_ADMIN.conta, null);
    const atual = $("#sAtual").value, n1 = $("#sNova").value, n2 = $("#sNova2").value;
    if (!conta) return erroEm("#erroSenha", "Conta não encontrada neste navegador.");
    const h = await gerarHash(atual, conta.salt, conta.iter);
    if (!iguais(h, conta.hash)) return erroEm("#erroSenha", "A senha atual está incorreta.");
    if (!senhaForte(n1)) return erroEm("#erroSenha", "A nova senha precisa ter pelo menos 8 caracteres, com letras e números.");
    if (n1 !== n2) return erroEm("#erroSenha", "As duas senhas novas não são iguais.");
    arm.gravar(CHAVES_ADMIN.conta, await novaConta(conta.email, n1));
    $("#dlgSenha").close();
    aviso("Senha alterada.");
  });

  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-fechar]");
    if (f) f.closest("dialog").close();
  });
  $$("dialog.dlg").forEach((d) => d.addEventListener("mousedown", (e) => { if (e.target === d) d.close(); }));

  // Sessão expira por inatividade
  ["click", "keydown", "input"].forEach((ev) => document.addEventListener(ev, () => { if (!$("#telaPainel").hidden) renovarSessao(); }, { passive: true }));
  ociosoTimer = setInterval(() => {
    if (!$("#telaPainel").hidden && !sessaoAdminValida()) { clearInterval(ociosoTimer); alert("Sua sessão expirou por inatividade. Entre de novo."); location.reload(); }
  }, 30000);
}

/* ==========================================================================
   Início
   ========================================================================== */
async function iniciar() {
  iniciarEntrada();
  iniciarTabela();
  iniciarEdicao();
  iniciarFerramentas();
  if (!window.crypto || !crypto.subtle) return;
  if (sessaoAdminValida() && arm.ler(CHAVES_ADMIN.conta, null)) { await abrirPainel(); return; }
  mostrar(arm.ler(CHAVES_ADMIN.conta, null) ? "entrar" : "criar");
}
document.addEventListener("DOMContentLoaded", iniciar);
