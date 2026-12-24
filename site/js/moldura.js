/* SPOTT | foto com a moldura da academia
   O visitante abre a câmera na própria página, vê a moldura ao vivo, tira a foto e salva ou compartilha
   (Stories, Feed, WhatsApp). Tudo acontece no celular: a foto não é enviada para lugar nenhum.
   A moldura é desenhada com as cores, a logo, o nome e o Instagram da academia.
   Se a academia tiver uma moldura própria em PNG transparente (img/<id>/<moldura>.png), ela é usada no lugar. */
(function () {
  "use strict";
  window.SPOTT = window.SPOTT || {};
  const W = 1080, H = 1920; // 9:16, o tamanho dos Stories

  const carregar = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const rgba = (hex, a) => { const h = (hex || "#0D1117").replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; };

  function arredondado(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function pino(ctx, x, y, t, cor) {
    ctx.save(); ctx.translate(x, y); ctx.scale(t / 24, t / 24); ctx.fillStyle = cor;
    ctx.beginPath(); ctx.moveTo(12, 23); ctx.bezierCurveTo(12, 23, 4, 14.5, 4, 9); ctx.arc(12, 9, 8, Math.PI, 0); ctx.bezierCurveTo(20, 14.5, 12, 23, 12, 23); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.arc(12, 9, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  /* desenha a moldura por cima do que já está no canvas */
  function desenharMoldura(ctx, A, img) {
    if (img.propria) { ctx.drawImage(img.propria, 0, 0, W, H); return; }
    const fundo = (A.cores && A.cores.fundo) || "#0D1117", destaque = (A.cores && A.cores.suave) || "#E6EDF3";
    // faixa de cima e de baixo, escuras, sumindo na foto
    let g = ctx.createLinearGradient(0, 0, 0, H * 0.27);
    g.addColorStop(0, rgba(fundo, 0.94)); g.addColorStop(0.5, rgba(fundo, 0.6)); g.addColorStop(1, rgba(fundo, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.27);
    g = ctx.createLinearGradient(0, H * 0.78, 0, H);
    g.addColorStop(0, rgba(fundo, 0)); g.addColorStop(0.55, rgba(fundo, 0.7)); g.addColorStop(1, rgba(fundo, 0.95));
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.78, W, H * 0.22);

    // logo e nome no alto, centralizados
    const partes = (A.nome || "").trim().split(/\s+/), l1 = (partes.shift() || "").toUpperCase(), l2 = partes.join(" ").toUpperCase();
    const fonte = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18;
    ctx.font = "800 92px " + fonte; const w1 = ctx.measureText(l1).width;
    ctx.font = "800 54px " + fonte; const w2 = l2 ? ctx.measureText(l2).width : 0;
    const lado = 170, espaco = img.emblema ? 30 : 0, larg = (img.emblema ? lado : 0) + espaco + Math.max(w1, w2);
    let x = (W - larg) / 2; const topo = 96;
    if (img.emblema) {
      arredondado(ctx, x, topo, lado, lado, 30); ctx.save(); ctx.clip(); ctx.shadowBlur = 0; ctx.drawImage(img.emblema, x, topo, lado, lado); ctx.restore();
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.35)"; arredondado(ctx, x, topo, lado, lado, 30); ctx.stroke();
      x += lado + espaco;
    }
    ctx.fillStyle = "#FFFFFF"; ctx.textBaseline = "alphabetic";
    ctx.font = "800 92px " + fonte; ctx.fillText(l1, x, topo + (l2 ? 92 : 118));
    if (l2) { ctx.font = "800 54px " + fonte; ctx.fillText(l2, x, topo + 158); }
    ctx.restore();

    // embaixo: @ do Instagram à esquerda, local à direita
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 14;
    ctx.font = "600 46px " + fonte; ctx.fillStyle = "#FFFFFF"; ctx.textBaseline = "middle";
    const base = H - 92, margem = 64;
    if (A.instagram) ctx.fillText("@" + A.instagram, margem, base);
    const nome = A.nome || "", wn = ctx.measureText(nome).width;
    const xn = A.instagram ? W - margem - wn : (W - wn - 52) / 2 + 52;
    ctx.fillText(nome, xn, base);
    pino(ctx, xn - 56, base - 24, 46, destaque);
    ctx.restore();
  }

  /* compõe a foto (vídeo da câmera ou imagem) em 9:16, cortando para cobrir, e põe a moldura por cima */
  function compor(ctx, fonte, fw, fh, espelhar, A, img) {
    const escala = Math.max(W / fw, H / fh), dw = fw * escala, dh = fh * escala;
    ctx.save(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (espelhar) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(fonte, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();
    desenharMoldura(ctx, A, img);
  }

  async function imagensDa(A, base, id) {
    const pasta = base + "img/" + id + "/";
    const [emblema, propria] = await Promise.all([carregar(A.logo ? pasta + A.logo + ".jpg" : ""), carregar(A.moldura ? pasta + A.moldura + ".png" : "")]);
    return { emblema: emblema, propria: propria };
  }

  /* para a apresentação e os testes: monta a foto de exemplo a partir de uma imagem qualquer */
  SPOTT.molduraExemplo = async function (A, base, id, src) {
    const [img, foto] = await Promise.all([imagensDa(A, base, id), carregar(src)]);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    compor(c.getContext("2d"), foto, foto.naturalWidth, foto.naturalHeight, false, A, img);
    return c;
  };

  /* ---------- a tela da câmera ---------- */
  SPOTT.abrirMoldura = async function (A, base, id) {
    const ic = (n, t) => SPOTT.icone(n, t || 22);
    const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const el = document.createElement("div");
    el.className = "cam"; el.id = "cam"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Foto com a moldura da " + A.nome);
    el.innerHTML =
      '<div class="cam-topo"><b>Foto com a moldura</b><button type="button" class="cam-x" data-cam="fechar" aria-label="Fechar">' + ic("fechar") + "</button></div>" +
      '<div class="cam-palco"><canvas width="' + W + '" height="' + H + '" aria-label="Prévia da foto com a moldura"></canvas>' +
        '<div class="cam-msg" hidden><p></p><button type="button" class="botao principal" data-cam="arquivo">' + ic("camera", 20) + "Abrir a câmera do celular</button></div>" +
        '<img class="cam-foto" alt="Sua foto com a moldura" hidden>' +
        '<span class="cam-flash" aria-hidden="true"></span><p class="cam-ok" role="status" hidden></p></div>' +
      '<div class="cam-acoes" data-etapa="camera">' +
        '<button type="button" class="cam-lado" data-cam="trocar" aria-label="Trocar de câmera">' + ic("trocar") + "<small>Virar</small></button>" +
        '<button type="button" class="cam-disparo" data-cam="tirar" aria-label="Tirar a foto"><span></span></button>' +
        '<button type="button" class="cam-lado" data-cam="galeria" aria-label="Escolher uma foto do celular">' + ic("camera") + "<small>Galeria</small></button></div>" +
      '<div class="cam-acoes cam-pronta" data-etapa="pronta" hidden>' +
        '<button type="button" class="botao principal cam-salvar" data-cam="salvar">' + ic("baixar", 20) + "<span>Salvar na galeria</span></button>" +
        '<button type="button" class="botao contorno" data-cam="compartilhar">' + ic("compartilhar", 20) + "<span>Compartilhar</span></button>" +
        '<button type="button" class="botao contorno" data-cam="outra">Tirar outra</button></div>' +
      '<p class="cam-nota">A foto fica só no seu celular. Nada é enviado para a internet. Marque <b>@' + esc(A.instagram || "") + "</b> nos Stories!</p>" +
      '<input type="file" accept="image/*" hidden data-cam="entrada">';
    if (!A.instagram) el.querySelector(".cam-nota").textContent = "A foto fica só no seu celular. Nada é enviado para a internet.";
    document.body.appendChild(el); document.body.classList.add("travado");
    const tela = el.querySelector("canvas"), ctx = tela.getContext("2d"), q = (s) => el.querySelector(s);
    const img = await imagensDa(A, base, id);
    let fluxo = null, frente = true, laco = 0, pronta = null, video = null, urlFoto = "";
    // iPhone e iPad não salvam na galeria por download: lá, o caminho é o menu de compartilhar (Salvar imagem)
    const ehIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const nota = q(".cam-nota"), notaOriginal = nota.innerHTML;
    function confirmar(texto) { const c = q(".cam-ok"); c.textContent = texto; c.hidden = false; clearTimeout(confirmar.t); confirmar.t = setTimeout(() => { c.hidden = true; }, 4200); }

    function etapa(nome) { el.querySelectorAll("[data-etapa]").forEach((b) => { b.hidden = b.dataset.etapa !== nome; }); }
    function aviso(texto) { const m = q(".cam-msg"); m.hidden = !texto; if (texto) m.querySelector("p").textContent = texto; }
    function desenharParado() { ctx.fillStyle = "#111"; ctx.fillRect(0, 0, W, H); desenharMoldura(ctx, A, img); }
    function parar() { cancelAnimationFrame(laco); if (fluxo) fluxo.getTracks().forEach((t) => t.stop()); fluxo = null; }
    async function ligar() {
      parar(); pronta = null; etapa("camera"); aviso("");
      q(".cam-foto").hidden = true; if (urlFoto) { URL.revokeObjectURL(urlFoto); urlFoto = ""; } nota.innerHTML = notaOriginal; q(".cam-ok").hidden = true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        desenharParado(); aviso("Este navegador não abre a câmera dentro da página. Use a câmera do celular: a moldura entra do mesmo jeito."); return;
      }
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: frente ? "user" : "environment", width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
        video = video || document.createElement("video");
        video.setAttribute("playsinline", ""); video.muted = true; video.srcObject = fluxo; await video.play();
        const quadro = () => { if (video.videoWidth) compor(ctx, video, video.videoWidth, video.videoHeight, frente, A, img); laco = requestAnimationFrame(quadro); };
        quadro();
      } catch (e) {
        desenharParado();
        aviso(e && e.name === "NotAllowedError"
          ? "A câmera não foi liberada. Você pode liberar nas permissões do navegador ou usar a câmera do celular."
          : "Não deu para abrir a câmera aqui. Use a câmera do celular: a moldura entra do mesmo jeito.");
      }
    }
    function congelar() {
      cancelAnimationFrame(laco);
      const f = q(".cam-flash"); f.classList.remove("ativo"); void f.offsetWidth; f.classList.add("ativo");
      if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
      tela.toBlob((b) => {
        pronta = b; etapa("pronta");
        // a foto pronta vira uma imagem de verdade: dá para tocar e segurar para salvar em qualquer navegador
        urlFoto = URL.createObjectURL(b); const f = q(".cam-foto"); f.src = urlFoto; f.hidden = false;
        nota.textContent = ehIOS ? "Em Salvar na galeria, escolha Salvar imagem. Se preferir, toque e segure a foto." : "Se o botão não funcionar neste navegador, toque e segure a foto para salvar.";
      }, "image/jpeg", 0.92);
      if (fluxo) fluxo.getTracks().forEach((t) => t.stop()); fluxo = null;
    }
    function usarArquivo(arquivo) {
      if (!arquivo) return;
      const url = URL.createObjectURL(arquivo), foto = new Image();
      foto.onload = () => { parar(); aviso(""); compor(ctx, foto, foto.naturalWidth, foto.naturalHeight, false, A, img); URL.revokeObjectURL(url); congelar(); };
      foto.src = url;
    }
    const nomeArquivo = () => (id || "academia") + "-moldura-" + new Date().toISOString().slice(0, 19).replace(/[^0-9]/g, "") + ".jpg";
    function baixar() {
      const a = document.createElement("a"); a.href = URL.createObjectURL(pronta); a.download = nomeArquivo();
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }
    async function compartilharArquivo() {
      const arquivo = new File([pronta], nomeArquivo(), { type: "image/jpeg" });
      if (!(navigator.canShare && navigator.canShare({ files: [arquivo] }))) return false;
      try { await navigator.share({ files: [arquivo], title: A.nome }); } catch (e) { if (!e || e.name !== "AbortError") return false; }
      return true;
    }
    // Salvar na galeria: no Android e no computador baixa a foto (ela aparece na galeria, em Downloads);
    // no iPhone abre o menu de compartilhar, onde fica o Salvar imagem
    async function salvar() {
      if (!pronta) return;
      if (ehIOS && await compartilharArquivo()) return;
      baixar(); confirmar("Foto salva. Ela aparece na galeria, na pasta Downloads.");
    }
    async function compartilhar() {
      if (!pronta) return;
      if (await compartilharArquivo()) return;
      baixar(); confirmar("Este navegador não compartilha direto. A foto foi salva: poste pelo app do Instagram.");
    }
    function fechar() { parar(); if (urlFoto) URL.revokeObjectURL(urlFoto); el.remove(); document.body.classList.remove("travado"); document.removeEventListener("keydown", tecla); }
    const tecla = (e) => { if (e.key === "Escape") fechar(); };
    document.addEventListener("keydown", tecla);

    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cam]"); if (!b) return;
      const acao = b.dataset.cam, entrada = q('[data-cam="entrada"]');
      if (acao === "fechar") fechar();
      else if (acao === "tirar") { if (fluxo) congelar(); else { entrada.setAttribute("capture", "user"); entrada.click(); } }
      else if (acao === "trocar") { frente = !frente; ligar(); }
      else if (acao === "galeria") { entrada.removeAttribute("capture"); entrada.click(); }
      else if (acao === "arquivo") { entrada.setAttribute("capture", "user"); entrada.click(); }
      else if (acao === "outra") ligar();
      else if (acao === "salvar") salvar();
      else if (acao === "compartilhar") compartilhar();
    });
    q('[data-cam="entrada"]').addEventListener("change", (e) => { usarArquivo(e.target.files && e.target.files[0]); e.target.value = ""; });
    desenharParado();
    ligar();
    return { fechar: fechar };
  };
})();
