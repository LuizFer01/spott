/* ============================================================
   SPOTT · resposta ao toque
   Onda que nasce no ponto do toque, vibração curta nas ações
   principais e transição entre a página do Spott e as academias.
   Quem ativou "reduzir movimento" no celular não vê as animações.
   ============================================================ */
(function () {
  "use strict";
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ALVOS = ".botao, .demo, .modalidade, .cal-dias button, .cal-nav, .chips button, .dias button, .seta, .quadro, .perguntas summary, .visor-seta, .folha-x, .visor-x";

  /* onda no ponto do toque */
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(ALVOS);
    if (!el || el.disabled) return;
    if (el.matches(".botao.principal, .demo") && navigator.vibrate) { try { navigator.vibrate(8); } catch (_) { /* sem vibração */ } }
    if (calmo) return;
    const r = el.getBoundingClientRect();
    const tam = Math.max(r.width, r.height) * 2.2;
    const onda = document.createElement("span");
    onda.className = "onda";
    onda.style.cssText = "width:" + tam + "px;height:" + tam + "px;left:" + (e.clientX - r.left - tam / 2) + "px;top:" + (e.clientY - r.top - tam / 2) + "px";
    el.classList.add("tem-onda");
    el.appendChild(onda);
    onda.addEventListener("animationend", () => onda.remove());
  }, { passive: true });

  /* cada botão recebe o desgaste numa posição diferente, para os riscos não se repetirem */
  let semente = 7;
  const variar = (raiz) => (raiz.querySelectorAll ? raiz.querySelectorAll(".botao:not([data-desgaste])") : []).forEach((b) => {
    semente = (semente * 37 + 11) % 97;
    b.dataset.desgaste = "1";
    b.style.setProperty("--desgaste-pos", (semente % 9) * 30 + "px " + (semente % 5) * 13 + "px");
  });
  variar(document);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) variar(n.parentNode || n); }))).observe(document.body, { childList: true, subtree: true });

  /* página do Spott: ao abrir uma academia, a cor dela se espalha a partir do dedo */
  document.addEventListener("click", (e) => {
    const card = e.target.closest("a.demo");
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const cor = getComputedStyle(card).getPropertyValue("--c").trim() || "#0D1117";
    const sigla = (card.querySelector(".sigla") || {}).textContent || "";
    const img = card.querySelector(".sigla img");
    const completa = card.dataset.logo ? new URL(card.dataset.logo, location.href).href : "";
    const logo = completa || (img ? img.src : "");
    const nome = (card.querySelector(".demo-nome") || {}).textContent || "";
    try { sessionStorage.setItem("spott-chegada", JSON.stringify({ cor: cor, sigla: sigla, logo: logo })); } catch (_) { /* sem armazenamento: só não anima a chegada */ }
    if (calmo) return; // segue o link normalmente
    e.preventDefault();
    const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2;
    const capa = document.createElement("div");
    capa.className = "transicao";
    capa.style.setProperty("--c", cor);
    capa.style.setProperty("--x", x + "px");
    capa.style.setProperty("--y", y + "px");
    capa.innerHTML = completa
      ? '<img class="transicao-logo" src="' + completa + '" alt="' + nome + '">'
      : '<span class="transicao-sigla">' + (logo ? '<img src="' + logo + '" alt="">' : sigla) + '</span><span class="transicao-nome">' + nome + "</span>";
    document.body.appendChild(capa);
    setTimeout(() => { location.href = card.href; }, completa ? 900 : 520); // tempo para a logo aparecer
  });

  /* ao voltar para a página do Spott pelo botão do celular, tira a capa que ficou */
  addEventListener("pageshow", () => { document.querySelectorAll(".transicao").forEach((c) => c.remove()); });

  /* página da academia: termina a transição de chegada */
  const raiz = document.documentElement;
  if (raiz.classList.contains("chegando")) {
    const fim = () => raiz.classList.remove("chegando");
    setTimeout(fim, calmo ? 0 : (raiz.classList.contains("com-logo") ? 1300 : 900));
  }
})();
