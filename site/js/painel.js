/* ============================================================
   SPOTT | painel de controle (dono) e painel administrativo (academias)
   O mesmo código serve aos dois: painel/ é do dono, admin/ é das academias
   (window.SPOTT_MODO = "academia"). Login com Firebase Auth, dados no Firestore.
   Não há e-mail nem senha neste arquivo: o dono é reconhecido pelo documento
   donos/{uid} no banco, e a segurança de verdade está nas regras (firestore.rules).
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MODO = window.SPOTT_MODO === "academia" ? "academia" : "dono";
  // campos que só o dono muda (igual à lista camposDoDono() das regras do Firestore)
  const CAMPOS_DO_DONO = ["ativa", "nome", "sigla", "perfil", "botaoTopo", "cores", "coresOriginais", "logo", "logoCompleta",
    "capa", "capaPosicao", "capaBrilho", "estrutura", "moldura", "fotoMoldura", "faixa", "grade", "depoimentos", "perguntas"];
  const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  firebase.initializeApp(window.SPOTT_FIREBASE);
  const auth = firebase.auth();
  const db = firebase.firestore();

  /* ---------- telas ---------- */
  let passo = 1, relogioCad = null, pausado = false; // apresentação do cadastro
  const TELAS = ["carregando", "login", "confirmar", "inicio", "cadastro", "painel", "editor", "senha", "academia", "trocar", "escolher"];
  function mostrar(qual) {
    TELAS.forEach((t) => { $("#tela-" + t).hidden = t !== qual; });
    $("#sair").hidden = !["inicio", "painel", "editor", "confirmar", "senha", "academia", "trocar", "escolher"].includes(qual);
    $("#ir-inicio").hidden = !["painel", "editor", "cadastro", "trocar"].includes(qual);
    if (qual !== "cadastro" && relogioCad) clearInterval(relogioCad);
    if (qual !== "cadastro" && window.SPOTT_AP) SPOTT_AP.parar();
    if (qual !== "editor") travarAvancado();
    window.scrollTo(0, 0);
  }
  function toast(texto) {
    const t = $("#toast");
    t.textContent = texto; t.hidden = false;
    clearTimeout(toast.relogio);
    toast.relogio = setTimeout(() => { t.hidden = true; }, 2600);
  }
  const MENSAGENS = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/wrong-password": "E-mail ou senha incorretos.",
    "auth/user-not-found": "E-mail ou senha incorretos.",
    "auth/email-already-in-use": "Este e-mail já tem conta no Spott.",
    "auth/requires-recent-login": "Por segurança, saia e entre de novo antes de trocar a senha.",
    "auth/invalid-email": "Digite um e-mail válido.",
    "auth/weak-password": "Senha fraca. Use pelo menos 8 caracteres.",
    "auth/too-many-requests": "Muitas tentativas. Espere alguns minutos e tente de novo.",
    "auth/network-request-failed": "Sem conexão. Confira a internet e tente de novo.",
    "permission-denied": "O banco recusou: confira se o e-mail está confirmado e se as regras foram publicadas."
  };
  const mensagem = (e) => MENSAGENS[e && e.code] || "Não deu certo. Tente de novo.";

  /* ---------- login ---------- */
  const agora = () => new Date().toISOString();
  const quando = (isoData) => { if (!isoData) return ""; const d = new Date(isoData); return isNaN(d) ? "" : String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + " às " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  if (MODO === "academia") {
    $("#l-titulo").textContent = "Painel administrativo";
    $("#l-sub").textContent = "Para academias que usam o Spott. Entre com o e-mail e a senha que o Spott enviou.";
    $("#l-links").hidden = false;
  }
  auth.onAuthStateChanged(async (u) => {
    if (!u) { mostrar("login"); return; }
    if (MODO === "academia") { entrarAcademia(u); return; }
    // dono: precisa ter o documento donos/{uid} no banco (criado à mão no console do Firebase)
    let ehDono = false, motivo = "";
    try { ehDono = (await db.collection("donos").doc(u.uid).get()).exists; } catch (err) { motivo = err && err.code; }
    if (!ehDono) {
      const uid = u.uid;
      await auth.signOut();
      $("#l-erro").innerHTML = "Este e-mail não tem acesso ao painel de controle." +
        '<small class="p-uid">Se você é o dono, crie no Firestore o documento <b>donos/' + esc(uid) + "</b>" + (motivo === "permission-denied" ? " e publique as regras novas" : "") + ".</small>";
      mostrar("login");
      return;
    }
    if (!u.emailVerified) { $("#c-email").textContent = u.email; mostrar("confirmar"); return; }
    abrirPainel();
  });

  $("#form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#l-email").value.trim().toLowerCase(), senha = $("#l-senha").value;
    $("#l-erro").textContent = "";
    if (!EMAIL_OK.test(email)) { $("#l-erro").textContent = "Digite um e-mail válido."; return; }
    if (!senha) { $("#l-erro").textContent = "Digite a senha."; return; }
    try { await auth.signInWithEmailAndPassword(email, senha); }
    catch (err) { $("#l-erro").textContent = mensagem(err); }
  });
  // só no painel administrativo: a academia pede um link para criar uma senha nova
  $("#l-esqueci").addEventListener("click", async () => {
    const email = $("#l-email").value.trim().toLowerCase();
    if (!EMAIL_OK.test(email)) { $("#l-erro").textContent = "Digite o seu e-mail acima e toque de novo em Esqueci a senha."; return; }
    try { await auth.sendPasswordResetEmail(email); } catch (err) { /* a resposta é a mesma, exista ou não a conta */ }
    $("#l-erro").textContent = "";
    toast("Se este e-mail tiver acesso, chega nele um link para criar uma senha nova.");
  });
  $("#ja-confirmei").addEventListener("click", async () => {
    const u = auth.currentUser;
    if (!u) { mostrar("login"); return; }
    await u.reload();
    if (!auth.currentUser.emailVerified) { $("#c-erro").textContent = "Ainda não aparece como confirmado. Abra o link do e-mail e tente de novo."; return; }
    await auth.currentUser.getIdToken(true); // o banco passa a ver o e-mail como confirmado
    abrirPainel();
  });
  $("#reenviar").addEventListener("click", async () => {
    try { await auth.currentUser.sendEmailVerification(); toast("E-mail reenviado."); }
    catch (err) { $("#c-erro").textContent = mensagem(err); }
  });
  $("#sair").addEventListener("click", () => auth.signOut());

  /* ---------- painel administrativo: a academia entra, cria a senha e edita a própria página ---------- */
  let minhaConta = null; // { id, dados }
  const regrasSenha = (nova, repete) => ({ tamanho: nova.length >= 8, letra: /[A-Za-zÀ-ÿ]/.test(nova), numero: /\d/.test(nova), igual: !!nova && nova === repete });
  function senhaBoa(nova, repete) { const r = regrasSenha(nova, repete); return r.tamanho && r.letra && r.numero && r.igual; }
  async function entrarAcademia(u) {
    mostrar("carregando");
    let erroTexto = "";
    // o dono entra em qualquer academia, sem o e-mail nem a senha dela
    let ehDono = false;
    try { ehDono = (await db.collection("donos").doc(u.uid).get()).exists; } catch (err) { ehDono = false; }
    if (ehDono) {
      if (!u.emailVerified) { erroTexto = "Confirme o seu e-mail pelo painel de controle antes de entrar aqui."; await auth.signOut(); $("#l-erro").textContent = erroTexto; return; }
      try { await entrarComoDono(); } catch (err) { await auth.signOut(); $("#l-erro").textContent = mensagem(err); }
      return;
    }
    try {
      const r = await db.collection("contas").where("email", "==", String(u.email || "").toLowerCase()).limit(1).get();
      let achou = null; r.forEach((d) => { if (!achou) achou = { id: d.id, dados: d.data() }; });
      if (!achou) erroTexto = "Este e-mail não está ligado a nenhuma academia. Fale com o Spott.";
      else if (achou.dados.bloqueada) erroTexto = "O acesso desta academia está pausado. Fale com o Spott.";
      else {
        minhaConta = achou;
        if (achou.dados.trocarSenha) { mostrar("senha"); $("#s-nova").focus(); return; }
        await db.collection("contas").doc(achou.id).update({ ultimoAcesso: agora() });
        await abrirMinhaAcademia();
        return;
      }
    } catch (err) { erroTexto = mensagem(err); }
    await auth.signOut();
    $("#l-erro").textContent = erroTexto;
  }
  async function entrarComoDono() {
    const r = await db.collection("academias").get();
    academias = {}; r.forEach((d) => { academias[d.id] = SPOTT.doBanco(d.data()); });
    const pedida = new URLSearchParams(location.search).get("academia");
    if (pedida && academias[pedida]) { await abrirComoDono(pedida); return; }
    const ids = Object.keys(academias).sort((x, y) => (academias[x].nome || x).localeCompare(academias[y].nome || y));
    $("#escolher-lista").innerHTML = ids.length ? ids.map((id) => '<button type="button" class="p-opcao" data-ver-academia="' + esc(id) + '"><b>' + esc(academias[id].nome || id) + "</b><span>" +
      (academias[id].ativa ? "Página no ar" : "Página fora do ar") + " | " + esc(id) + "</span></button>").join("") : '<p class="p-vazio">Nenhuma academia no banco ainda.</p>';
    mostrar("escolher");
  }
  async function abrirComoDono(id) {
    minhaConta = { id: id, dados: {}, comoDono: true };
    history.replaceState(null, "", "?academia=" + encodeURIComponent(id));
    await abrirMinhaAcademia();
  }
  $("#escolher-lista").addEventListener("click", (e) => { const b = e.target.closest("[data-ver-academia]"); if (b) abrirComoDono(b.dataset.verAcademia).catch((err) => toast(mensagem(err))); });
  $("#a-outra").addEventListener("click", () => { history.replaceState(null, "", location.pathname); entrarComoDono().catch((err) => toast(mensagem(err))); });
  async function abrirMinhaAcademia() {
    const d = await db.collection("academias").doc(minhaConta.id).get();
    academias = {}; academias[minhaConta.id] = SPOTT.doBanco(d.data() || {});
    desenharMinhaAcademia(); mostrar("academia");
  }
  function desenharMinhaAcademia() {
    const A = academias[minhaConta.id] || {};
    $("#a-ola").textContent = "Olá, " + (A.nome || minhaConta.id);
    $("#a-estado").textContent = (A.ativa ? "A sua página está no ar." : "A sua página está fora do ar no momento.") +
      (A.alteradoEm ? " Última alteração em " + quando(A.alteradoEm) + "." : "");
    $("#a-ver").href = pagina(minhaConta.id);
    const dono = !!minhaConta.comoDono;
    $("#a-dono").hidden = !dono; $("#a-trocar").hidden = dono; // a troca de senha é da academia; a do dono fica no Firebase
  }
  ["input", "change"].forEach((t) => $("#form-senha").addEventListener(t, () => {
    const r = regrasSenha($("#s-nova").value, $("#s-repete").value);
    $$("#s-regras li").forEach((li) => li.classList.toggle("ok", !!r[li.dataset.regra]));
  }));
  $("#form-senha").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nova = $("#s-nova").value, repete = $("#s-repete").value;
    if (!senhaBoa(nova, repete)) { $("#s-erro").textContent = "A senha precisa de 8 caracteres, uma letra e um número, e as duas precisam ser iguais."; return; }
    try {
      await auth.currentUser.updatePassword(nova);
      await db.collection("contas").doc(minhaConta.id).update({ trocarSenha: false, senhaTrocadaEm: agora(), ultimoAcesso: agora() });
      minhaConta.dados.trocarSenha = false;
      $("#form-senha").reset(); $$("#s-regras li").forEach((li) => li.classList.remove("ok"));
      await abrirMinhaAcademia(); toast("Senha criada. A partir de agora, entre com ela.");
    } catch (err) { $("#s-erro").textContent = mensagem(err); }
  });
  $("#a-editar").addEventListener("click", () => abrirEditor(minhaConta.id));
  $("#a-trocar").addEventListener("click", () => { $("#form-trocar").reset(); $("#t-erro").textContent = ""; mostrar("trocar"); });
  $("#t-cancelar").addEventListener("click", () => mostrar(MODO === "academia" ? "academia" : "inicio"));
  $("#form-trocar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const atual = $("#t-atual").value, nova = $("#t-nova").value, repete = $("#t-repete").value;
    if (!senhaBoa(nova, repete)) { $("#t-erro").textContent = "A senha nova precisa de 8 caracteres, uma letra e um número, e as duas precisam ser iguais."; return; }
    if (nova === atual) { $("#t-erro").textContent = "A senha nova precisa ser diferente da atual."; return; }
    try {
      const u = auth.currentUser;
      await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, atual));
      await u.updatePassword(nova);
      if (minhaConta) await db.collection("contas").doc(minhaConta.id).update({ senhaTrocadaEm: agora() });
      $("#form-trocar").reset(); mostrar("academia"); toast("Senha trocada.");
    } catch (err) { $("#t-erro").textContent = err && (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") ? "A senha atual não confere." : mensagem(err); }
  });
  // volta para a tela certa de cada painel
  const voltar = () => mostrar(MODO === "academia" ? "academia" : "painel");

  /* ---------- lista de academias ---------- */
  let academias = {}, contas = {}, contasDados = {};
  function irInicio() {
    const ids = Object.keys(academias), ativas = ids.filter((i) => academias[i].ativa).length;
    $("#op-resumo").textContent = ids.length ? ids.length + (ids.length === 1 ? " academia" : " academias") + ", " + ativas + (ativas === 1 ? " ativa" : " ativas") : "Nenhuma academia ainda";
    mostrar("inicio");
  }
  $("#ir-inicio").addEventListener("click", () => { if (MODO === "academia") { desenharMinhaAcademia(); mostrar("academia"); } else irInicio(); });
  $("#op-academias").addEventListener("click", () => mostrar("painel"));
  $("#op-nova").addEventListener("click", () => { mostrar("painel"); $("#nova").click(); });

  /* ---------- apresentação animada do cadastro ---------- */
  function irPasso(n) {
    passo = n > 6 ? 1 : n;
    $("#cad-celular").dataset.passo = passo;
    $$("#cad-passos li").forEach((li) => li.classList.toggle("ativo", Number(li.dataset.passo) === passo));
    $$("#cad-passos li").forEach((li) => li.classList.toggle("concluido", Number(li.dataset.passo) < passo));
    // o celular rola até a parte que acabou de aparecer
    const tela = $("#cad-celular .cad-tela"), bloco = passo >= 2 ? $("#cad-celular .cad-p" + Math.min(passo, 5)) : null;
    setTimeout(() => { if (tela) tela.scrollTo({ top: bloco ? Math.max(0, bloco.offsetTop - 120) : 0, behavior: "smooth" }); }, 750);
  }
  function tocarCadastro() { clearInterval(relogioCad); if (!pausado) relogioCad = setInterval(() => irPasso(passo + 1), 3800); }
  // duas formas de ver: no celular (animação do celular) ou apresentação (slides em 16:9)
  function modoCadastro(qual) {
    const ap = qual === "apresentacao";
    $("#modo-celular").setAttribute("aria-pressed", String(!ap));
    $("#modo-apresentacao").setAttribute("aria-pressed", String(ap));
    $("#cad-celular-vista").hidden = ap;
    $("#ap").hidden = !ap; $("#ap-dica").hidden = !ap;
    if (ap) { clearInterval(relogioCad); if (window.SPOTT_AP) SPOTT_AP.abrir(); }
    else { if (window.SPOTT_AP) SPOTT_AP.parar(); pausado = false; $("#cad-pausar").textContent = "Pausar"; irPasso(1); tocarCadastro(); }
  }
  $("#modo-celular").addEventListener("click", () => modoCadastro("celular"));
  $("#modo-apresentacao").addEventListener("click", () => modoCadastro("apresentacao"));
  $("#cad-nota-icones").innerHTML = '<i class="d-cel"></i><i class="d-tab"></i><i class="d-note"></i>';
  $("#op-cadastro").addEventListener("click", () => { mostrar("cadastro"); modoCadastro("celular"); });
  $("#cad-passos").addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) { irPasso(Number(li.dataset.passo)); tocarCadastro(); } });
  $("#cad-pausar").addEventListener("click", () => { pausado = !pausado; $("#cad-pausar").textContent = pausado ? "Continuar" : "Pausar"; tocarCadastro(); });
  $("#cad-reiniciar").addEventListener("click", () => { irPasso(1); tocarCadastro(); });

  async function abrirPainel() {
    mostrar("inicio");
    $("#lista").innerHTML = '<p class="p-carregando">Carregando academias…</p>';
    try {
      const [a, c] = await Promise.all([db.collection("academias").get(), db.collection("contas").get()]);
      academias = {}; contas = {}; contasDados = {};
      a.forEach((d) => { academias[d.id] = SPOTT.doBanco(d.data()); });
      c.forEach((d) => { contasDados[d.id] = d.data(); contas[d.id] = d.data().email || ""; });
      desenharLista();
      irInicio();
    } catch (err) {
      mostrar("painel");
      $("#lista").innerHTML = '<p class="erro">' + esc(mensagem(err)) + "</p>";
    }
  }
  const pagina = (id) => "../academia.html?a=" + encodeURIComponent(id);

  function desenharLista() {
    const ids = Object.keys(academias).sort((x, y) => (academias[x].nome || x).localeCompare(academias[y].nome || y));
    const ativas = ids.filter((i) => academias[i].ativa).length;
    $("#resumo").textContent = ids.length ? ids.length + (ids.length === 1 ? " academia" : " academias") + " | " + ativas + (ativas === 1 ? " ativa" : " ativas") : "Nenhuma academia ainda.";
    const faltam = Object.keys(SPOTT.academias || {}).filter((i) => !academias[i]);
    $("#importar").hidden = !faltam.length;
    $("#lista").innerHTML = ids.length ? ids.map((id) => {
      const A = academias[id], email = contas[id] || "";
      return '<article class="p-academia" data-id="' + esc(id) + '">' +
        '<div class="p-ac-topo"><span class="sigla" style="background:' + esc((A.cores && A.cores.principal) || "#2D6CB5") + '">' +
          (A.logo ? '<img src="../img/' + esc(id) + "/" + esc(A.logo) + '.jpg" alt="" onerror="this.remove()">' : "") + esc(A.sigla || "?") + "</span>" +
        "<div><h2>" + esc(A.nome || id) + '</h2><p class="p-id">' + esc(id) + " | perfil " + esc(A.perfil || "classico") + "</p></div>" +
        '<label class="p-chave"><input type="checkbox" data-ativa' + (A.ativa ? " checked" : "") + '><span>' + (A.ativa ? "Ativa" : "Desativada") + "</span></label></div>" +
        blocoAcesso(id, A, email) +
        '<div class="p-ac-acoes"><button class="botao principal" type="button" data-editar>Editar</button>' +
        '<a class="botao contorno" href="' + pagina(id) + '" target="_blank" rel="noopener">Ver página</a>' +
        '<button class="botao p-perigo" type="button" data-excluir>Excluir</button></div>' +
        '<a class="botao contorno p-ac-admin" href="../admin/?academia=' + encodeURIComponent(id) + '" target="_blank" rel="noopener">Abrir no painel administrativo</a></article>';
    }).join("") : '<div class="p-vazio"><p>Nenhuma academia no banco ainda.</p><p>Comece importando a Forja, o Ritmo e a Vértice, ou crie uma academia nova.</p></div>';
  }

  /* acesso da academia ao painel administrativo: o dono cria com uma senha provisória;
     no primeiro acesso a academia troca por uma senha dela, que ninguém vê (nem o dono) */
  function blocoAcesso(id, A, email) {
    if (!email) return '<div class="p-acesso"><p class="p-rotulo">Acesso ao painel administrativo</p>' +
      '<label>E-mail da academia<input type="email" data-email placeholder="contato@academia.com.br" autocomplete="off"></label>' +
      '<div class="p-acesso-senha"><label>Senha provisória<input type="text" data-senha placeholder="Pelo menos 8, com letra e número" autocomplete="off" spellcheck="false"></label>' +
        '<button class="botao contorno" type="button" data-gerar>Gerar</button></div>' +
      '<button class="botao principal" type="button" data-criar-acesso>Criar acesso</button>' +
      '<p class="p-dica">Envie o e-mail e a senha provisória para a academia. No primeiro acesso ela cria a senha dela.</p></div>';
    const c = contasDados[id] || {};
    const estado = c.bloqueada ? ['<em class="p-situacao encerrada">Acesso pausado</em>', ""]
      : c.trocarSenha ? ['<em class="p-situacao agendada">Aguardando o primeiro acesso</em>', ""]
      : ['<em class="p-situacao no-ar">Acesso ativo</em>', c.senhaTrocadaEm ? "Senha criada pela academia em " + quando(c.senhaTrocadaEm) : ""];
    const linhas = [estado[1], c.ultimoAcesso ? "Último acesso: " + quando(c.ultimoAcesso) : "Ainda não entrou", A.alteradoEm ? "Última alteração da academia: " + quando(A.alteradoEm) : ""].filter(Boolean);
    return '<div class="p-acesso"><p class="p-rotulo">Acesso ao painel administrativo</p><p class="p-acesso-email"><b>' + esc(email) + "</b> " + estado[0] + "</p>" +
      '<ul class="p-acesso-info">' + linhas.map((l) => "<li>" + esc(l) + "</li>").join("") + "</ul>" +
      '<div class="p-acesso-acoes"><button class="botao contorno pequeno" type="button" data-nova-senha>Nova senha</button>' +
        '<button class="botao contorno pequeno" type="button" data-trocar-email>Trocar e-mail</button>' +
        '<button class="botao contorno pequeno" type="button" data-pausar>' + (c.bloqueada ? "Liberar acesso" : "Pausar acesso") + "</button>" +
        '<button class="botao p-perigo pequeno" type="button" data-tirar-email>Remover acesso</button></div></div>';
  }
  function senhaProvisoria() {
    const letras = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ", nums = "23456789", todos = letras + nums, r = new Uint32Array(10);
    crypto.getRandomValues(r);
    let t = Array.from(r, (v) => todos[v % todos.length]).join("");
    if (!/\d/.test(t)) t = t.slice(0, 9) + nums[r[0] % nums.length];
    if (!/[a-z]/i.test(t)) t = letras[r[1] % letras.length] + t.slice(1);
    return t;
  }
  // a conta da academia é criada num segundo app do Firebase, para o dono continuar logado
  function appSecundario() { try { return firebase.app("secundario"); } catch (e) { return firebase.initializeApp(window.SPOTT_FIREBASE, "secundario"); } }
  const senhaProvisoriaBoa = (t) => t.length >= 8 && /[a-z]/i.test(t) && /\d/.test(t);
  // cria o login da academia; devolve true se o e-mail já tinha login no Firebase
  async function criarLogin(email, senha) {
    const sec = appSecundario().auth();
    try { await sec.createUserWithEmailAndPassword(email, senha); await sec.signOut(); return false; }
    catch (err) { if (err && err.code === "auth/email-already-in-use") return true; throw err; }
  }
  function conferirEmailNovo(id, email) {
    if (!EMAIL_OK.test(email)) return "Digite um e-mail válido.";
    if (email === String(auth.currentUser.email || "").toLowerCase()) return "Esse é o seu e-mail de dono. Use outro para a academia.";
    const outra = Object.keys(contas).find((k) => k !== id && contas[k] === email);
    if (outra) return "Esse e-mail já é da academia " + (academias[outra] ? academias[outra].nome : outra) + ".";
    return "";
  }
  const consoleUsuarios = () => "https://console.firebase.google.com/project/" + encodeURIComponent(window.SPOTT_FIREBASE.projectId) + "/authentication/users";
  const campoSenhaJanela = '<div class="p-acesso-senha"><label>Senha provisória<input type="text" id="j-senha" autocomplete="off" spellcheck="false" placeholder="Pelo menos 8, com letra e número"></label>' +
    '<button class="botao contorno" type="button" id="j-gerar">Gerar</button></div>';
  function ligarGerar() { $("#j-gerar").addEventListener("click", () => { $("#j-senha").value = senhaProvisoria(); }); }

  /* Nova senha: link para a academia criar sozinha, ou uma senha provisória nova
     (o Firebase não deixa o site trocar a senha de outra pessoa: o login antigo precisa ser excluído no console antes) */
  function janelaSenha(id) {
    const email = contas[id], nome = esc((academias[id] || {}).nome || id);
    abrirJanela('<h2 id="j-titulo">Nova senha para a ' + nome + "</h2>" +
      '<div class="p-caminho"><b>1. Link para a academia criar a senha</b><p>Chega em <b>' + esc(email) + "</b> um link para ela criar uma senha nova. Ninguém mais vê essa senha.</p>" +
        '<button class="botao principal" type="button" id="j-link">Enviar o link</button></div>' +
      '<div class="p-caminho"><b>2. Definir uma senha provisória nova</b><p>O Firebase não deixa trocar a senha de outra pessoa direto pelo site. Então:</p>' +
        '<ol><li>Abra <a href="' + consoleUsuarios() + '" target="_blank" rel="noopener">Authentication no console do Firebase</a>.</li>' +
        "<li>Ache <b>" + esc(email) + "</b>, toque nos três pontinhos da linha e em <b>Excluir conta</b>.</li>" +
        "<li>Volte aqui, gere a senha provisória e toque em Criar a senha provisória.</li></ol>" + campoSenhaJanela +
        '<button class="botao contorno" type="button" id="j-recriar">Criar a senha provisória</button></div>' +
      '<p class="erro" id="j-erro"></p><div class="p-j-acoes"><button class="botao contorno" type="button" data-fechar-janela>Fechar</button></div>');
    ligarGerar();
    $("#j-link").addEventListener("click", async () => {
      try { await auth.sendPasswordResetEmail(email); fecharJanela(); toast("Enviamos para " + email + " um link para criar uma senha nova."); }
      catch (err) { $("#j-erro").textContent = mensagem(err); }
    });
    $("#j-recriar").addEventListener("click", async () => {
      const senha = $("#j-senha").value.trim();
      if (!senhaProvisoriaBoa(senha)) { $("#j-erro").textContent = "Senha provisória: pelo menos 8 caracteres, com letra e número. Toque em Gerar."; return; }
      try {
        if (await criarLogin(email, senha)) { $("#j-erro").textContent = "O login antigo ainda existe no Firebase. Exclua em Authentication (passo 2) e tente de novo."; return; }
        const dados = Object.assign({}, contasDados[id], { email: email, trocarSenha: true, criadaEm: agora() });
        delete dados.senhaTrocadaEm;
        await db.collection("contas").doc(id).set(dados);
        contasDados[id] = dados; desenharLista(); fecharJanela();
        toast("Senha provisória nova criada. Envie para a academia: ela troca no próximo acesso.");
      } catch (err) { $("#j-erro").textContent = mensagem(err); }
    });
  }
  /* Trocar e-mail: o e-mail antigo perde o acesso na hora e o novo começa com uma senha provisória */
  function janelaEmail(id) {
    const antigo = contas[id], nome = esc((academias[id] || {}).nome || id);
    abrirJanela('<h2 id="j-titulo">Trocar o e-mail da ' + nome + "</h2>" +
      "<p>Hoje o acesso é de <b>" + esc(antigo) + "</b>. Ele perde o acesso na hora da troca.</p>" +
      '<label>E-mail novo<input type="email" id="j-email" autocomplete="off" placeholder="contato@academia.com.br"></label>' + campoSenhaJanela +
      '<p class="p-dica">O login antigo continua no Firebase sem acesso a nada. Para apagar de vez, use <a href="' + consoleUsuarios() + '" target="_blank" rel="noopener">Authentication no console</a>.</p>' +
      '<p class="erro" id="j-erro"></p><div class="p-j-acoes"><button class="botao contorno" type="button" data-fechar-janela>Cancelar</button>' +
      '<button class="botao principal" type="button" id="j-trocar">Trocar e-mail</button></div>');
    ligarGerar();
    $("#j-trocar").addEventListener("click", async () => {
      const email = $("#j-email").value.trim().toLowerCase(), senha = $("#j-senha").value.trim();
      const problema = email === antigo ? "Esse já é o e-mail atual da academia." : conferirEmailNovo(id, email);
      if (problema) { $("#j-erro").textContent = problema; return; }
      if (!senhaProvisoriaBoa(senha)) { $("#j-erro").textContent = "Senha provisória: pelo menos 8 caracteres, com letra e número. Toque em Gerar."; return; }
      try {
        const jaTinha = await criarLogin(email, senha);
        const dados = { email: email, trocarSenha: !jaTinha, criadaEm: agora() };
        await db.collection("contas").doc(id).set(dados);
        contas[id] = email; contasDados[id] = dados; desenharLista(); fecharJanela();
        toast(jaTinha ? "E-mail trocado. Esse e-mail já tinha login: a academia entra com a senha que já tem, ou use Nova senha."
          : "E-mail trocado. Envie o e-mail novo e a senha provisória para a academia.");
      } catch (err) { $("#j-erro").textContent = mensagem(err); }
    });
  }

  $("#lista").addEventListener("change", async (e) => {
    const chave = e.target.closest("[data-ativa]");
    if (!chave) return;
    const id = e.target.closest("[data-id]").dataset.id, ativa = chave.checked;
    try { await db.collection("academias").doc(id).update({ ativa: ativa }); academias[id].ativa = ativa; desenharLista(); toast(ativa ? "Academia ativada: a página está no ar." : "Academia desativada: a página saiu do ar."); }
    catch (err) { chave.checked = !ativa; toast(mensagem(err)); }
  });

  $("#lista").addEventListener("click", async (e) => {
    const card = e.target.closest("[data-id]");
    if (!card) return;
    const id = card.dataset.id;
    if (e.target.closest("[data-editar]")) { abrirEditor(id); return; }
    if (e.target.closest("[data-gerar]")) { $("[data-senha]", card).value = senhaProvisoria(); return; }
    if (e.target.closest("[data-criar-acesso]")) {
      const email = $("[data-email]", card).value.trim().toLowerCase(), senha = $("[data-senha]", card).value.trim();
      const problema = conferirEmailNovo(id, email);
      if (problema) { toast(problema); return; }
      if (!senhaProvisoriaBoa(senha)) { toast("Senha provisória: pelo menos 8 caracteres, com letra e número. Toque em Gerar."); return; }
      const botao = e.target.closest("[data-criar-acesso]"); botao.disabled = true;
      try {
        const jaTinha = await criarLogin(email, senha);
        const dados = { email: email, trocarSenha: !jaTinha, criadaEm: agora() };
        await db.collection("contas").doc(id).set(dados);
        contas[id] = email; contasDados[id] = dados; desenharLista();
        toast(jaTinha ? "Esse e-mail já tinha conta: o acesso foi ligado. Se a academia não souber a senha, use Nova senha."
          : "Acesso criado. Envie o e-mail e a senha provisória para a academia: ela troca no primeiro acesso.");
      } catch (err) { botao.disabled = false; toast(mensagem(err)); }
      return;
    }
    if (e.target.closest("[data-trocar-email]")) { janelaEmail(id); return; }
    if (e.target.closest("[data-nova-senha]")) { janelaSenha(id); return; }
    if (e.target.closest("[data-pausar]")) {
      const pausar = !(contasDados[id] || {}).bloqueada;
      try { await db.collection("contas").doc(id).update({ bloqueada: pausar }); contasDados[id] = Object.assign({}, contasDados[id], { bloqueada: pausar }); desenharLista();
        toast(pausar ? "Acesso pausado: a academia não entra mais no painel até você liberar." : "Acesso liberado de novo."); }
      catch (err) { toast(mensagem(err)); }
      return;
    }
    if (e.target.closest("[data-tirar-email]")) {
      confirmar("Remover o acesso", "A academia " + esc(academias[id].nome) + " perde o acesso ao painel administrativo na hora. A página continua no ar. O login continua existindo no Firebase, sem acesso a nada; para apagar de vez, use Authentication no console do Firebase.", "Remover acesso", async () => {
        await db.collection("contas").doc(id).delete(); delete contas[id]; delete contasDados[id]; desenharLista(); toast("Acesso removido.");
      });
      return;
    }
    if (e.target.closest("[data-excluir]")) {
      confirmar("Excluir academia", "Isto apaga a página e o acesso da academia <b>" + esc(academias[id].nome) + "</b>. Não dá para desfazer. Para confirmar, digite <b>" + esc(id) + "</b>:", "Excluir para sempre", async () => {
        await db.collection("contas").doc(id).delete();
        await db.collection("academias").doc(id).delete();
        delete academias[id]; delete contas[id]; desenharLista(); toast("Academia excluída.");
      }, id);
    }
  });

  /* importar as academias de exemplo (Forja, Ritmo e Vértice) */
  $("#importar").addEventListener("click", async () => {
    const faltam = Object.keys(SPOTT.academias).filter((i) => !academias[i]);
    try {
      for (const id of faltam) {
        const dados = SPOTT.paraBanco(Object.assign({}, SPOTT.academias[id], { ativa: true, coresOriginais: SPOTT.academias[id].cores }));
        await db.collection("academias").doc(id).set(dados);
        academias[id] = SPOTT.doBanco(dados);
      }
      desenharLista(); toast("Exemplos importados: " + faltam.length + ".");
    } catch (err) { toast(mensagem(err)); }
  });

  /* academia nova */
  const paraId = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 30);
  $("#nova").addEventListener("click", () => {
    abrirJanela('<h2 id="j-titulo">Nova academia</h2>' +
      '<label>Nome da academia<input id="n-nome" autocomplete="off" placeholder="Ex - Target Academia"></label>' +
      '<label>Endereço da página <small>(só letras e números)</small><input id="n-id" autocomplete="off" placeholder="target"></label>' +
      '<p class="p-dica" id="n-url"></p><p class="erro" id="n-erro"></p>' +
      '<div class="p-j-acoes"><button class="botao contorno" type="button" data-fechar-janela>Cancelar</button><button class="botao principal" type="button" id="n-criar">Criar</button></div>');
    const nome = $("#n-nome"), idc = $("#n-id");
    let mexeuId = false;
    const url = () => { $("#n-url").textContent = idc.value ? "A página fica em: academia.html?a=" + idc.value : ""; };
    nome.addEventListener("input", () => { if (!mexeuId) idc.value = paraId(nome.value); url(); });
    idc.addEventListener("input", () => { mexeuId = true; idc.value = paraId(idc.value); url(); });
    $("#n-criar").addEventListener("click", async () => {
      const n = nome.value.trim(), id = idc.value;
      if (n.length < 2) { $("#n-erro").textContent = "Digite o nome da academia."; return; }
      if (!id) { $("#n-erro").textContent = "Digite o endereço da página."; return; }
      if (academias[id] || id === "painel") { $("#n-erro").textContent = "Esse endereço já está em uso."; return; }
      try {
        const dados = SPOTT.modeloAcademia(id, n);
        dados.coresOriginais = Object.assign({}, dados.cores);
        await db.collection("academias").doc(id).set(SPOTT.paraBanco(dados));
        academias[id] = dados; fecharJanela(); desenharLista(); abrirEditor(id); toast("Academia criada (desativada até você ativar).");
      } catch (err) { $("#n-erro").textContent = mensagem(err); }
    });
    nome.focus();
  });

  /* ---------- janela de confirmação ---------- */
  function abrirJanela(html) { $("#janela-caixa").innerHTML = html; $("#janela").hidden = false; }
  function fecharJanela() { $("#janela").hidden = true; $("#janela-caixa").innerHTML = ""; }
  function confirmar(titulo, texto, botao, acao, exigir) {
    abrirJanela('<h2 id="j-titulo">' + titulo + "</h2><p>" + texto + "</p>" +
      (exigir ? '<input id="j-digitar" autocomplete="off" aria-label="Digite para confirmar">' : "") +
      '<p class="erro" id="j-erro"></p><div class="p-j-acoes"><button class="botao contorno" type="button" data-fechar-janela>Cancelar</button>' +
      '<button class="botao p-perigo" type="button" id="j-ok"' + (exigir ? " disabled" : "") + ">" + botao + "</button></div>");
    if (exigir) $("#j-digitar").addEventListener("input", (e) => { $("#j-ok").disabled = e.target.value.trim() !== exigir; });
    $("#j-ok").addEventListener("click", async () => {
      try { await acao(); fecharJanela(); } catch (err) { $("#j-erro").textContent = mensagem(err); }
    });
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-fechar-janela]")) fecharJanela(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#janela").hidden) fecharJanela(); });

  /* ---------- editor da academia ---------- */
  const AVANCADO = ["grade", "depoimentos", "perguntas"];
  let editando = null, avancadoTexto = "", avancadoAberto = false;
  function travarAvancado() {
    avancadoAberto = false;
    const caixa = $("#e-avancado-caixa"); if (caixa) { caixa.hidden = true; $("#e-avancado").value = ""; }
    const trava = $("#e-trava"); if (trava) trava.hidden = false;
  }
  async function destravarAvancado() {
    const senha = $("#e-senha-trava").value, erro = $("#e-trava-erro");
    erro.textContent = "";
    if (!senha) { erro.textContent = "Digite a sua senha."; return; }
    try {
      const u = auth.currentUser;
      await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, senha));
      $("#e-senha-trava").value = "";
      $("#e-trava").hidden = true;
      $("#e-avancado-caixa").hidden = false;
      $("#e-avancado").value = avancadoTexto;
      avancadoAberto = true;
    } catch (err) { erro.textContent = mensagem(err); }
  }
  const campo = (rotulo, id, valor, extra) => '<label>' + rotulo + '<input id="' + id + '" value="' + esc(valor) + '" ' + (extra || "") + "></label>";
  const area = (rotulo, id, valor, linhas) => '<label>' + rotulo + '<textarea id="' + id + '" rows="' + (linhas || 3) + '">' + esc(valor) + "</textarea></label>";
  /* ---------- recursos extras: cada um liga ou desliga, e só aparece na página quando está ligado ---------- */
  const marca = (id, rotulo, on) => '<label class="p-check"><input type="checkbox" id="' + id + '"' + (on ? " checked" : "") + "> " + rotulo + "</label>";
  const linhas = (lista, f) => (lista || []).map(f).join("\n");
  const NIVEIS_LOT = [["0", "Vazia"], ["1", "Tranquila"], ["2", "Movimentada"], ["3", "Cheia"]];
  function blocoExtras(E) {
    E = E || {};
    const g = (k) => E[k] || {};
    const com = g("comodidades"), lot = g("lotacao"), tur = g("turmas");
    const niveis = Array.isArray(lot.niveis) && lot.niveis.length === 19 ? lot.niveis : [0, 1, 2, 3, 2, 1, 1, 1, 2, 1, 1, 1, 2, 3, 3, 2, 2, 1, 0];
    const caixa = (k, titulo, dica, corpo) => '<div class="p-extra" data-extra="' + k + '">' + marca("x-" + k, "<b>" + titulo + "</b>", g(k).ligado) + '<p class="p-dica">' + dica + "</p>" + corpo + "</div>";
    return '<fieldset id="sec-extras"><legend>Recursos extras</legend><p class="p-dica">Cada recurso só aparece na página quando está marcado. Desmarque para esconder sem perder o que foi escrito.</p>' +
      caixa("professores", "Professores", "Um por linha, no formato Nome | O que ensina.", area("Professores", "x-prof", linhas(g("professores").lista, (x) => x.nome + " | " + (x.funcao || "")), 4)) +
      caixa("primeiraAula", "Sua primeira aula", "O que o aluno precisa saber antes da aula experimental. Um item por linha.",
        campo("Frase de abertura (opcional)", "x-pa-texto", g("primeiraAula").texto || "") + area("Itens", "x-pa-itens", (g("primeiraAula").itens || []).join("\n"), 4)) +
      caixa("comodidades", "Comodidades e benefícios", "Marque o que a academia oferece e os aplicativos de benefício que ela aceita.",
        '<div class="p-marcas">' + Object.keys(SPOTT.comodidades || {}).map((k) => marca("x-com-" + k, esc(SPOTT.comodidades[k]), (com.lista || []).includes(k))).join("") + "</div>" +
        '<div class="p-marcas">' + Object.keys(SPOTT.beneficios || {}).map((k) => marca("x-ben-" + k, "Aceita " + esc(SPOTT.beneficios[k]), (com.beneficios || []).includes(k))).join("") + "</div>" +
        campo("Observação sobre os benefícios (opcional)", "x-ben-obs", com.obsBeneficios || "")) +
      caixa("avaliacao", "Nota no Google", "Use a nota verdadeira da academia no Google. O link abre a página de avaliações.",
        '<div class="p-duas">' + campo("Nota (ex 4,8)", "x-av-nota", g("avaliacao").nota || "", 'inputmode="decimal" maxlength="3"') + campo("Número de avaliações", "x-av-total", g("avaliacao").total || "", 'inputmode="numeric"') + "</div>" +
        campo("Link da página no Google (https)", "x-av-link", g("avaliacao").link || "", 'inputmode="url" placeholder="https://"')) +
      caixa("numeros", "A academia em números", "Até 4 números verdadeiros, um por linha, no formato Número | O que é.", area("Números", "x-num", linhas(g("numeros").lista, (x) => x.valor + " | " + x.rotulo), 4)) +
      caixa("diaria", "Diária para visitantes", "Preço para treinar um dia só. O botão abre o WhatsApp da unidade.",
        '<div class="p-duas">' + campo("Preço (ex 35,00)", "x-dia-preco", g("diaria").preco || "", 'inputmode="decimal"') + campo("Texto (opcional)", "x-dia-texto", g("diaria").texto || "") + "</div>") +
      caixa("lotacao", "Movimento ao longo do dia", "Opcional. Marque como a academia costuma ficar em cada horário, das 5h às 23h.",
        '<div class="p-lotacao">' + niveis.map((n, i) => '<label><span>' + (5 + i) + 'h</span><select data-lot="' + i + '">' +
          NIVEIS_LOT.map(([v, t]) => '<option value="' + v + '"' + (String(n) === v ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>").join("") + "</div>") +
      caixa("turmas", "Turmas por público e nível", "Uma aula por linha, no formato Nome da aula | Público | Nível. Use o mesmo nome da grade. Público e nível podem ficar em branco.",
        area("Turmas", "x-tur", linhas(tur.lista, (x) => x.aula + " | " + (x.publico || "") + " | " + (x.nivel || "")), 4) + marca("x-tur-filtro", "Mostrar o filtro de turmas acima da grade de aulas", tur.filtro)) +
      "</fieldset>";
  }
  function lerExtras() {
    const v = (id) => { const c = $("#" + id); return c ? c.value.trim() : ""; };
    const on = (id) => { const c = $("#" + id); return !!(c && c.checked); };
    const partes = (id) => v(id).split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0]);
    const link = v("x-av-link");
    return {
      professores: { ligado: on("x-professores"), lista: partes("x-prof").map((p) => ({ nome: p[0], funcao: p[1] || "" })) },
      primeiraAula: { ligado: on("x-primeiraAula"), texto: v("x-pa-texto"), itens: v("x-pa-itens").split("\n").map((x) => x.trim()).filter(Boolean) },
      comodidades: { ligado: on("x-comodidades"), lista: Object.keys(SPOTT.comodidades || {}).filter((k) => on("x-com-" + k)),
        beneficios: Object.keys(SPOTT.beneficios || {}).filter((k) => on("x-ben-" + k)), obsBeneficios: v("x-ben-obs") },
      avaliacao: { ligado: on("x-avaliacao"), nota: v("x-av-nota"), total: v("x-av-total"), link: /^https:\/\//.test(link) ? link : "" },
      numeros: { ligado: on("x-numeros"), lista: partes("x-num").slice(0, 4).map((p) => ({ valor: p[0], rotulo: p[1] || "" })) },
      diaria: { ligado: on("x-diaria"), preco: v("x-dia-preco"), texto: v("x-dia-texto") },
      lotacao: { ligado: on("x-lotacao"), inicio: 5, niveis: $$("[data-lot]").map((s) => Number(s.value)) },
      turmas: { ligado: on("x-turmas"), filtro: on("x-tur-filtro"), lista: partes("x-tur").map((p) => ({ aula: p[0], publico: p[1] || "", nivel: p[2] || "" })) }
    };
  }
  const escolha = (rotulo, id, valor, opcoes) => '<label>' + rotulo + '<select id="' + id + '">' +
    opcoes.map(([v, t]) => '<option value="' + v + '"' + (v === valor ? " selected" : "") + ">" + t + "</option>").join("") + "</select></label>";
  const cor = (rotulo, id, valor) => '<label class="p-cor">' + rotulo + '<input type="color" id="' + id + '" value="' + esc(/^#[0-9a-f]{6}$/i.test(valor || "") ? valor : "#2D6CB5") + '"></label>';

  /* eventos: lista compacta; tocar em Editar abre os campos */
  const hojeISO = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function dataDoEvento(ev) {
    if (ev.data) return ev.data;
    if (ev.daqui == null) return "";
    const d = new Date(); d.setDate(d.getDate() + Number(ev.daqui));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  const dataBonita = (iso) => iso ? iso.split("-").reverse().join("/") : "sem data";
  function linhaEvento(ev, aberto) {
    ev = ev || {};
    const data = dataDoEvento(ev), passou = data && data < hojeISO();
    return '<div class="p-evento' + (passou ? " passou" : "") + (aberto ? " aberto" : "") + '">' +
      '<div class="p-ev-resumo"><div><b data-ev-titulo>' + esc(ev.titulo || "Evento novo") + '</b><span>' + dataBonita(data) + (ev.hora ? " | " + esc(ev.hora) : "") +
        (passou ? ' | <em class="p-encerrado">Encerrado</em>' : "") + "</span></div>" +
        '<button type="button" class="botao contorno pequeno" data-abrir-evento>' + (aberto ? "Fechar" : "Editar") + "</button>" +
        '<button type="button" class="botao p-perigo pequeno" data-tirar-evento>Excluir</button></div>' +
      '<div class="p-ev-campos">' + campo("Título", "", ev.titulo || "", 'data-ev="titulo"') +
        '<div class="p-duas">' + campo("Data", "", ev.data || (ev.daqui == null ? "" : data), 'type="date" data-ev="data"') + campo("Hora", "", ev.hora || "", 'type="time" data-ev="hora"') + "</div>" +
        campo("Onde (unidade)", "", ev.unidade || "", 'data-ev="unidade"') + area("Descrição", "", ev.texto || "", 2).replace("<textarea ", '<textarea data-ev="texto" ') +
        (ev.daqui != null && !ev.data ? '<input type="hidden" data-ev="daqui" value="' + ev.daqui + '"><p class="p-dica">Evento de demonstração: a data acompanha o dia de hoje até você salvar uma data fixa.</p>' : "") +
      "</div></div>";
  }

  /* ---------- unidades: dados, modalidades, horário da semana e datas especiais ---------- */
  const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];
  const NOME_DIA = { 0: "Domingo", 1: "Segunda", 2: "Terça", 3: "Quarta", 4: "Quinta", 5: "Sexta", 6: "Sábado" };
  const CURTO = { 0: "Dom", 1: "Seg", 2: "Ter", 3: "Qua", 4: "Qui", 5: "Sex", 6: "Sáb" };
  const paraCampoHora = (h) => (h === "24:00" ? "00:00" : h || "");
  function linhaExcecao(x) {
    x = x || {};
    return '<div class="p-excecao">' + campo("Data", "", x.data || "", 'type="date" data-x="data"') +
      '<label class="p-check"><input type="checkbox" data-x="fechado"' + (x.fechado || !x.data ? " checked" : "") + "> Fechada</label>" +
      campo("Abre", "", paraCampoHora(x.abre), 'type="time" data-x="abre"') + campo("Fecha", "", paraCampoHora(x.fecha), 'type="time" data-x="fecha"') +
      campo("Motivo", "", x.motivo || "", 'data-x="motivo" placeholder="Feriado, manutenção..."') +
      '<button type="button" class="botao p-perigo pequeno" data-tirar-linha>Remover</button></div>';
  }
  function opcoesPlanos(tabelas, atual) {
    return tabelas.map((t) => '<option value="' + esc(t) + '"' + (t === atual ? " selected" : "") + ">" + esc(t) + "</option>").join("");
  }
  function blocoUnidade(u, tabelas, aberto) {
    u = u || { id: "", nome: "", horarios: [], modalidades: ["musculacao"] };
    const porDia = {}; (u.horarios || []).forEach((h) => (h.dias || []).forEach((d) => { porDia[d] = h; }));
    return '<details class="p-unidade" data-uid="' + esc(u.id || "") + '"' + (aberto ? " open" : "") + '><summary><b data-u-titulo>' + esc(u.nome || "Unidade nova") + "</b>" +
      '<button type="button" class="botao p-perigo pequeno" data-tirar-unidade>Remover unidade</button></summary><div class="p-unidade-corpo">' +
      '<div class="p-duas">' + campo("Nome da unidade", "", u.nome || "", 'data-u="nome"') + campo("WhatsApp (55 + DDD + número)", "", u.whatsapp || "", 'data-u="whatsapp" inputmode="numeric"') + "</div>" +
      campo("Endereço", "", u.endereco || "", 'data-u="endereco"') +
      '<div class="p-duas">' + campo("Foto da unidade (nome do arquivo)", "", u.foto || "", 'data-u="foto"') +
        '<label>Tabela de planos<select data-u="planos">' + opcoesPlanos(tabelas, u.planos) + "</select></label></div>" +
      area("Texto sobre a unidade (opcional)", "", u.sobre || "", 2).replace("<textarea ", '<textarea data-u="sobre" ') +
      '<p class="p-rotulo">Modalidades desta unidade</p><div class="p-mods">' + Object.keys(SPOTT.modalidades).map((m) =>
        '<label class="p-mod"><input type="checkbox" data-mod-u="' + m + '"' + ((u.modalidades || []).includes(m) ? " checked" : "") + ">" + SPOTT.icone(m, 20) + "<span>" + esc(SPOTT.modalidades[m]) + "</span></label>").join("") + "</div>" +
      '<p class="p-rotulo">Horário de funcionamento</p><div class="p-semana">' + ORDEM_DIAS.map((d) => {
        const h = porDia[d];
        return '<div class="p-dia" data-dia-semana="' + d + '"><label class="p-check"><input type="checkbox" data-h="aberto"' + (h ? " checked" : "") + "> " + NOME_DIA[d] + "</label>" +
          '<input type="time" data-h="abre" value="' + paraCampoHora(h ? h.abre : "06:00") + '" aria-label="Abre">' +
          '<span>às</span><input type="time" data-h="fecha" value="' + paraCampoHora(h ? h.fecha : "22:00") + '" aria-label="Fecha"></div>';
      }).join("") + '<p class="p-dica">Para fechar à meia noite, use 00:00.</p></div>' +
      '<p class="p-rotulo">Feriados e dias especiais</p><div class="p-excecoes">' + (u.excecoes || []).map(linhaExcecao).join("") + "</div>" +
      '<button type="button" class="botao contorno pequeno" data-nova-excecao>Adicionar data especial</button></div></details>';
  }
  function rotuloDias(dias) {
    const ord = ORDEM_DIAS.filter((d) => dias.includes(d));
    if (ord.length === 1) return NOME_DIA[ord[0]];
    const idx = ord.map((d) => ORDEM_DIAS.indexOf(d)), seguidos = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
    if (seguidos && ord.length >= 3) return CURTO[ord[0]] + " a " + CURTO[ord[ord.length - 1]];
    return ord.slice(0, -1).map((d) => CURTO[d]).join(", ") + " e " + CURTO[ord[ord.length - 1]];
  }
  const horaBanco = (abre, fecha) => (fecha === "00:00" && abre !== "00:00" ? "24:00" : fecha);
  function lerUnidades() {
    const usados = new Set();
    return $$("#e-unidades .p-unidade").map((el) => {
      const g = (k) => { const c = $('[data-u="' + k + '"]', el); return c ? c.value.trim() : ""; };
      const nome = g("nome");
      let id = el.dataset.uid || paraId(nome) || "unidade";
      while (usados.has(id)) id += "2";
      usados.add(id);
      const grupos = {};
      $$(".p-dia", el).forEach((d) => {
        if (!$('[data-h="aberto"]', d).checked) return;
        const abre = $('[data-h="abre"]', d).value, fecha = horaBanco(abre, $('[data-h="fecha"]', d).value);
        (grupos[abre + "|" + fecha] = grupos[abre + "|" + fecha] || []).push(Number(d.dataset.diaSemana));
      });
      const horarios = Object.keys(grupos).map((k) => ({ rotulo: rotuloDias(grupos[k]), dias: grupos[k], abre: k.split("|")[0], fecha: k.split("|")[1] }))
        .sort((a, b) => ORDEM_DIAS.indexOf(a.dias[0]) - ORDEM_DIAS.indexOf(b.dias[0]));
      const excecoes = $$(".p-excecao", el).map((x) => {
        const v = (k) => $('[data-x="' + k + '"]', x);
        const r = { data: v("data").value, motivo: v("motivo").value.trim() };
        if (v("fechado").checked) r.fechado = true; else { r.abre = v("abre").value; r.fecha = horaBanco(r.abre, v("fecha").value); }
        return r;
      }).filter((x) => x.data);
      const u = { id: id, nome: nome, endereco: g("endereco"), whatsapp: g("whatsapp").replace(/\D/g, ""), horarios: horarios,
        modalidades: $$("[data-mod-u]", el).filter((c) => c.checked).map((c) => c.dataset.modU), planos: g("planos") };
      if (g("foto")) u.foto = g("foto");
      if (g("sobre")) u.sobre = g("sobre");
      if (excecoes.length) u.excecoes = excecoes;
      return u;
    });
  }

  /* ---------- planos e preços: tabelas que abrem, planos em linhas com Editar ---------- */
  const dinheiro = (v) => Number(String(v || "").replace(",", "."));
  const porPessoa = (preco, n) => (n >= 2 && dinheiro(preco) ? (dinheiro(preco) / n).toFixed(2).replace(".", ",") : "");
  function resumoPlano(pl) {
    const n = Number(pl.grupo) || 0;
    return '<b data-pl-titulo>' + esc(pl.nome || "Plano novo") + "</b><span data-pl-linha>" + (pl.preco ? "R$ " + esc(pl.preco) + "/mês" + (n >= 2 ? " para " + n + " pessoas | R$ " + porPessoa(pl.preco, n) + " cada" : "") : "sem preço") +
      (pl.destaque ? ' | <em class="p-selo">Mais escolhido</em>' : "") + (n >= 2 ? ' | <em class="p-selo p-selo-grupo">Em grupo</em>' : "") + "</span>";
  }
  function linhaPlano(pl, aberto) {
    pl = pl || {};
    const n = Number(pl.grupo) || 0, grupo = n >= 2;
    return '<div class="p-plano p-item' + (aberto ? " aberto" : "") + '">' +
      '<div class="p-item-resumo"><div data-pl-resumo>' + resumoPlano(pl) + "</div>" +
        '<button type="button" class="botao contorno pequeno" data-abrir-item>' + (aberto ? "Fechar" : "Editar") + "</button>" +
        '<button type="button" class="botao p-perigo pequeno" data-tirar-linha>Excluir</button></div>' +
      '<div class="p-item-campos">' +
        '<div class="p-tres">' + campo("Nome do plano", "", pl.nome || "", 'data-pl="nome"') +
          '<label>Tipo de plano<select data-pl="tipo"><option value="individual"' + (grupo ? "" : " selected") + '>Individual</option><option value="grupo"' + (grupo ? " selected" : "") + ">Em grupo</option></select></label>" +
          '<label data-pl-pessoas' + (grupo ? "" : " hidden") + '>Número de pessoas<input type="number" min="2" max="20" step="1" data-pl="grupo" value="' + (grupo ? n : 2) + '"></label></div>' +
        '<div class="p-duas">' + campo(grupo ? "Preço por mês do grupo (99,90)" : "Preço por mês (99,90)", "", pl.preco || "", 'data-pl="preco" inputmode="decimal"').replace("<label>", "<label data-pl-preco-rotulo>") +
          campo("Condição", "", pl.obs || "", 'data-pl="obs" placeholder="Sem fidelidade."') + "</div>" +
        '<p class="p-dica" data-pl-cada' + (grupo ? "" : " hidden") + ">" + (grupo && porPessoa(pl.preco, n) ? "Na página aparece: sai R$ " + porPessoa(pl.preco, n) + " por pessoa." : "A página mostra quanto sai por pessoa.") + "</p>" +
        '<div class="p-duas">' + campo("Economia (opcional)", "", pl.economia || "", 'data-pl="economia" placeholder="R$ 10 a menos por mês que o Mensal"') +
          '<label class="p-check"><input type="checkbox" data-pl="destaque"' + (pl.destaque ? " checked" : "") + "> Mais escolhido</label></div>" +
        area("O que está incluso (um item por linha)", "", (pl.itens || []).join("\n"), 3).replace("<textarea ", '<textarea data-pl="itens" ') +
      "</div></div>";
  }
  function lerPlano(p) {
    const g = (k) => $('[data-pl="' + k + '"]', p);
    const pl = { nome: g("nome").value.trim(), preco: g("preco").value.trim().replace(".", ","), obs: g("obs").value.trim(),
      itens: g("itens").value.split("\n").map((x) => x.trim()).filter(Boolean) };
    if (g("tipo").value === "grupo") pl.grupo = Math.round(Number(g("grupo").value) || 0);
    if (g("economia").value.trim()) pl.economia = g("economia").value.trim();
    if (g("destaque").checked) pl.destaque = true;
    return pl;
  }
  function blocoTabela(chave, planos, aberto) {
    const lista = planos || [];
    return '<details class="p-tabela" data-tab="' + esc(chave) + '"' + (aberto ? " open" : "") + '><summary><div><b>Tabela ' + esc(chave) + '</b><span><span data-tab-qtd>' + lista.length + (lista.length === 1 ? " plano" : " planos") +
      '</span> | <span data-tab-uso></span></span></div><button type="button" class="botao p-perigo pequeno" data-tirar-tabela>Remover tabela</button></summary>' +
      '<div class="p-tabela-corpo"><div class="p-planos-lista">' + lista.map((p) => linhaPlano(p)).join("") + "</div>" +
      '<button type="button" class="botao contorno pequeno" data-novo-plano>Novo plano</button></div></details>';
  }
  function lerPlanos() {
    const r = {};
    $$("#e-planos .p-tabela").forEach((t) => { r[t.dataset.tab] = $$(".p-plano", t).map(lerPlano); });
    return r;
  }
  function contarPlanos(t) { const n = $$(".p-plano", t).length; $("[data-tab-qtd]", t).textContent = n + (n === 1 ? " plano" : " planos"); }

  /* ---------- promoções: lista como a dos eventos, com a situação de cada uma ---------- */
  function situacaoPromo(pr) {
    const hoje = hojeISO();
    if (!pr.ativa) return ["Desligada", "desligada"];
    if (pr.fim && hoje > pr.fim) return ["Encerrada", "encerrada"];
    if (pr.inicio && hoje < pr.inicio) return ["Agendada", "agendada"];
    return ["No ar agora", "no-ar"];
  }
  const periodo = (pr) => pr.inicio || pr.fim ? (pr.inicio ? dataBonita(pr.inicio) : "sem início") + " a " + (pr.fim ? dataBonita(pr.fim) : "sem fim") : "sem data";
  function resumoPromo(pr) {
    const [txt, cls] = situacaoPromo(pr);
    return '<b>' + esc(pr.titulo || "Promoção nova") + "</b><span>" + periodo(pr) + ' | <em class="p-situacao ' + cls + '">' + txt + "</em></span>";
  }
  function linhaPromo(pr, aberto) {
    pr = pr || { ativa: true };
    const [, cls] = situacaoPromo(pr);
    return '<div class="p-promo p-item ' + cls + (aberto ? " aberto" : "") + '">' +
      '<div class="p-item-resumo"><div data-pr-resumo>' + resumoPromo(pr) + "</div>" +
        '<button type="button" class="botao contorno pequeno" data-abrir-item>' + (aberto ? "Fechar" : "Editar") + "</button>" +
        '<button type="button" class="botao p-perigo pequeno" data-tirar-linha>Excluir</button></div>' +
      '<div class="p-item-campos"><label class="p-check"><input type="checkbox" data-pr="ativa"' + (pr.ativa ? " checked" : "") + "> Ligada (aparece na página dentro das datas)</label>" +
        campo("Título", "", pr.titulo || "", 'data-pr="titulo" placeholder="Matrícula grátis em janeiro"') +
        area("Detalhes", "", pr.texto || "", 2).replace("<textarea ", '<textarea data-pr="texto" ') +
        '<div class="p-duas">' + campo("Começa em", "", pr.inicio || "", 'type="date" data-pr="inicio"') + campo("Termina em", "", pr.fim || "", 'type="date" data-pr="fim"') + "</div></div></div>";
  }
  function lerPromo(d) {
    const g = (k) => $('[data-pr="' + k + '"]', d);
    return { ativa: g("ativa").checked, titulo: g("titulo").value.trim(), texto: g("texto").value.trim(), inicio: g("inicio").value, fim: g("fim").value };
  }
  function atualizarPromo(d) {
    const pr = lerPromo(d), [, cls] = situacaoPromo(pr);
    $("[data-pr-resumo]", d).innerHTML = resumoPromo(pr);
    d.className = "p-promo p-item " + cls + (d.classList.contains("aberto") ? " aberto" : "");
  }

  function atualizarUsoTabelas() {
    const unidades = lerUnidades(), chaves = $$("#e-planos .p-tabela").map((t) => t.dataset.tab);
    $$("#e-planos .p-tabela").forEach((t) => {
      const usam = unidades.filter((u) => u.planos === t.dataset.tab).map((u) => u.nome || "unidade sem nome");
      $("[data-tab-uso]", t).textContent = usam.length ? "Usada por: " + usam.join(", ") : "Nenhuma unidade usa esta tabela";
    });
    $$('#e-unidades select[data-u="planos"]').forEach((sel) => { const v = sel.value; sel.innerHTML = opcoesPlanos(chaves, v); if (!chaves.includes(v) && chaves[0]) sel.value = chaves[0]; });
  }

  /* ---------- fotos da estrutura ---------- */
  function linhaFoto(f) {
    f = f || {};
    const src = f.imagem ? "../img/" + esc(editando) + "/" + esc(f.imagem) + ".jpg" : "";
    return '<div class="p-foto"><span class="p-foto-previa">' + (src ? '<img src="' + src + '" alt="" onerror="this.remove()">' : "") + "</span>" +
      campo("Arquivo (sem .jpg)", "", f.imagem || "", 'data-f="imagem"') + campo("Legenda", "", f.titulo || "", 'data-f="titulo"') +
      '<div class="p-foto-acoes"><button type="button" class="botao contorno pequeno" data-mover="-1" aria-label="Subir">Subir</button><button type="button" class="botao contorno pequeno" data-mover="1" aria-label="Descer">Descer</button>' +
      '<button type="button" class="botao p-perigo pequeno" data-tirar-linha>Excluir</button></div></div>';
  }
  const lerFotos = () => $$("#e-fotos .p-foto").map((f) => ({ imagem: $('[data-f="imagem"]', f).value.trim(), titulo: $('[data-f="titulo"]', f).value.trim() })).filter((f) => f.imagem);

  /* ---------- descrições das modalidades marcadas ---------- */
  function atualizarDescricoes() {
    const guardadas = {};
    $$("#e-descricoes textarea").forEach((t) => { guardadas[t.dataset.descr] = t.value; });
    const marcadas = Array.from(new Set($$("#e-unidades [data-mod-u]").filter((c) => c.checked).map((c) => c.dataset.modU)));
    const A = academias[editando];
    $("#e-descricoes").innerHTML = marcadas.length ? marcadas.map((m) => '<label>' + SPOTT.icone(m, 16) + " " + esc(SPOTT.modalidades[m] || m) +
      '<textarea id="e-mod-' + m + '" data-descr="' + m + '" rows="2">' + esc(guardadas[m] != null ? guardadas[m] : ((A.sobreModalidades || {})[m] || "")) + "</textarea></label>").join("")
      : '<p class="p-dica">Marque as modalidades nas unidades.</p>';
  }

  /* cores originais: guardadas na primeira vez e nunca mudam sozinhas */
  function originais(id) {
    const A = academias[id], c = A.coresOriginais || (SPOTT.academias && SPOTT.academias[id] && SPOTT.academias[id].cores) || A.cores || {};
    return { principal: c.principal || "#2D6CB5", suave: c.suave || "#A9C4E6", fundo: c.fundo || "#0D1117", fundo2: c.fundo2 || "#161B22" };
  }

  function abrirEditor(id) {
    editando = id;
    const A = academias[id];
    const mods = Array.from(new Set((A.unidades || []).flatMap((u) => u.modalidades || [])));
    const avancado = {}; AVANCADO.forEach((k) => { avancado[k] = A[k] == null ? (k === "planos" || k === "grade" ? {} : []) : A[k]; });
    $("#e-titulo").textContent = A.nome || id;
    $("#e-endereco").innerHTML = 'Página: <a href="' + pagina(id) + '" target="_blank" rel="noopener">academia.html?a=' + esc(id) + "</a>";
    const ev = A.eventos || { mostrar: false, lista: [] };
    $("#e-indice").innerHTML = [["sec-identidade", "Identidade"], ["sec-visual", "Visual"], ["sec-pico", "Horários de pico"], ["sec-unidades", "Unidades"], ["sec-modalidades", "Modalidades"],
      ["sec-planos", "Planos e preços"], ["sec-promo", "Promoções"], ["sec-fotos", "Fotos"], ["sec-eventos", "Eventos"], ["sec-extras", "Recursos extras"], ["sec-avancado", "Avançado"]]
      .map(([a, t]) => '<a href="#' + a + '">' + t + "</a>").join("");
    $("#form-editor").innerHTML =
      '<fieldset id="sec-identidade"><legend>Identidade</legend>' +
        campo("Nome", "e-nome", A.nome) + campo("Letra do quadradinho (sem logo)", "e-sigla", A.sigla, 'maxlength="2"') +
        campo("Slogan", "e-slogan", A.slogan) + area("Texto de apresentação", "e-texto", A.texto, 4) +
        '<div class="p-duas">' + campo("Cidade", "e-cidade", A.cidade) + campo("Instagram (sem @)", "e-instagram", A.instagram) + "</div></fieldset>" +
      '<fieldset id="sec-visual"><legend>Visual</legend><div class="p-duas">' +
        escolha("Perfil da página", "e-perfil", A.perfil === "impacto" ? "poster" : (A.perfil || "classico"), [["classico", "Clássico (escuro)"], ["leve", "Leve (branco)"], ["grafite", "Grafite (cinza)"], ["poster", "Pôster (na cor da academia)"], ["mosaico", "Mosaico (claro, em quadros)"]]) +
        escolha("Botão do canto superior", "e-botao", ["planos", "eventos", "rota"].includes(A.botaoTopo) ? A.botaoTopo : "planos", [["planos", "Ver planos"], ["eventos", "Eventos"], ["rota", "Ver rota"]]) + "</div>" +
        (function () {
          // faixa correndo: o painel liga ou desliga; sem escolha salva, vale o padrão do perfil (só o Pôster)
          const ligada = typeof A.faixa === "boolean" ? A.faixa : (A.perfil === "poster" || A.perfil === "impacto");
          const nomes = Array.from(new Set((A.unidades || []).flatMap((u) => u.modalidades || []))).map((m) => SPOTT.modalidades[m]).filter(Boolean);
          const itens = (nomes.length ? nomes : ["Musculação"]).map((n) => "<span>" + esc(n) + "</span>").join("");
          return '<div class="p-faixa"><label class="p-check"><input type="checkbox" id="e-faixa"' + (ligada ? " checked" : "") + "> Faixa correndo com as modalidades, logo abaixo da abertura</label>" +
            '<div class="p-faixa-previa' + (ligada ? "" : " desligada") + '" id="e-faixa-previa" aria-hidden="true"><div class="p-faixa-trilho">' + itens + itens + itens + "</div></div>" +
            '<p class="p-dica">Funciona em todos os perfis, cada um com o seu estilo. Desligada, a página começa direto nas unidades.</p></div>';
        })() +
        '<div class="p-faixa"><label class="p-check"><input type="checkbox" id="e-moldura-ligada"' + (A.fotoMoldura === false ? "" : " checked") + "> Foto com a moldura da academia (o aluno abre a câmera na página e posta nos Stories)</label>" +
          campo("Moldura própria (opcional, PNG transparente na pasta img/" + esc(id) + "/)", "e-moldura", A.moldura || "", 'placeholder="Deixe em branco para usar a moldura automática"') +
          '<p class="p-dica">A moldura automática usa a logo, o nome, as cores e o Instagram da academia. Uma moldura própria precisa ser PNG com fundo transparente de verdade, em 1080 x 1920.</p></div>' +
        (function () {
          const o = originais(id);
          return '<div class="p-original"><span class="p-amostra" style="background:' + esc(o.principal) + '"></span><span class="p-amostra" style="background:' + esc(o.suave) + '"></span>' +
            '<span class="p-amostra" style="background:' + esc(o.fundo) + '"></span><span class="p-amostra" style="background:' + esc(o.fundo2) + '"></span>' +
            "<span>Visual original</span><button type=\"button\" class=\"botao contorno pequeno\" data-cores-originais='" + esc(JSON.stringify(o)) + "'>Usar cores originais</button></div>";
        })() +
        '<div class="p-cores">' + cor("Cor principal", "e-cor", A.cores && A.cores.principal) + cor("Cor suave", "e-suave", A.cores && A.cores.suave) +
        cor("Fundo", "e-fundo", A.cores && A.cores.fundo) + cor("Fundo dos cartões", "e-fundo2", A.cores && A.cores.fundo2) + "</div>" +
        '<p class="p-dica">Fotos e logos ficam na pasta img/' + esc(id) + "/ do site. Escreva só o nome do arquivo, sem .jpg.</p>" +
        '<div class="p-duas">' + campo("Logo (quadradinho)", "e-logo", A.logo || "") + campo("Logo completa", "e-logo2", A.logoCompleta || "") + "</div>" +
        '<div class="p-duas">' + campo("Foto de capa", "e-capa", A.capa || "") + campo("Parte da foto (ex - center 80%)", "e-capapos", A.capaPosicao || "") + "</div>" +
        '<label>Brilho da capa <output id="e-brilho-v">' + (A.capaBrilho || 1) + '</output><input type="range" id="e-brilho" min="0.4" max="1.4" step="0.05" value="' + (A.capaBrilho || 1) + '"></label></fieldset>' +
      '<fieldset id="sec-pico"><legend>Horários de pico</legend>' + campo("Horários", "e-pico", (A.pico && A.pico.horas) || "", 'placeholder="6h às 8h e 18h às 20h"') +
        campo("Dica", "e-dica", (A.pico && A.pico.dica) || "") + '<p class="p-dica">Deixe os horários em branco para esconder o quadro.</p></fieldset>' +
      '<fieldset id="sec-unidades"><legend>Unidades</legend><p class="p-dica">Dados, modalidades, horário de cada dia e feriados de cada unidade.</p>' +
        '<div id="e-unidades">' + (A.unidades || []).map((u, i) => blocoUnidade(u, Object.keys(A.planos || {}), i === 0)).join("") + "</div>" +
        '<button type="button" class="botao contorno" id="e-nova-unidade">Nova unidade</button></fieldset>' +
      '<fieldset id="sec-modalidades"><legend>Descrição das modalidades</legend><p class="p-dica">Aparece quando o aluno toca na modalidade.</p><div id="e-descricoes"></div></fieldset>' +
      '<fieldset id="sec-planos"><legend>Planos e preços</legend><p class="p-dica">Cada unidade usa uma tabela de planos. Abra a tabela e toque em Editar no plano. Plano em grupo: o preço é do grupo todo, e a página mostra quanto sai por pessoa.</p><div id="e-planos">' +
        Object.keys(A.planos || {}).map((k, i) => blocoTabela(k, A.planos[k], i === 0)).join("") + "</div>" +
        '<div class="p-nova-tabela"><input id="e-nome-tabela" placeholder="Nome da nova tabela (ex - premium)" aria-label="Nome da nova tabela"><button type="button" class="botao contorno" id="e-nova-tabela">Nova tabela de planos</button></div></fieldset>' +
      '<fieldset id="sec-promo"><legend>Promoções</legend><p class="p-dica">Fica no ar a primeira promoção ligada que estiver dentro das datas. Fora delas, ela some sozinha.</p>' +
        '<div id="e-promos">' + (Array.isArray(A.promocoes) ? A.promocoes : (A.promocao ? [A.promocao] : [])).map((x) => linhaPromo(x)).join("") + "</div>" +
        '<p class="p-dica" id="e-promo-vazio"' + ((A.promocoes || (A.promocao ? [1] : [])).length ? " hidden" : "") + '>Nenhuma promoção cadastrada.</p><button type="button" class="botao contorno" id="e-promo-nova">Nova promoção</button></fieldset>' +
      '<fieldset id="sec-fotos"><legend>Fotos da estrutura</legend><p class="p-dica">As fotos ficam na pasta img/' + esc(id) + '/ do site. Aqui você escolhe quais aparecem, a legenda e a ordem.</p>' +
        '<div id="e-fotos">' + (A.estrutura || []).map(linhaFoto).join("") + '</div><button type="button" class="botao contorno" id="e-nova-foto">Adicionar foto</button></fieldset>' +
      '<fieldset id="sec-eventos"><legend>Eventos</legend><label class="p-check"><input type="checkbox" id="e-ev-mostrar"' + (ev.mostrar ? " checked" : "") + "> Mostrar a seção de eventos e o aviso no topo</label>" +
        '<div id="e-eventos">' + (ev.lista || []).slice().sort((x, y) => dataDoEvento(x).localeCompare(dataDoEvento(y))).map((x) => linhaEvento(x)).join("") +
        '</div><p class="p-dica" id="e-ev-vazio"' + ((ev.lista || []).length ? " hidden" : "") + '>Nenhum evento cadastrado.</p><button type="button" class="botao contorno" id="e-ev-novo">Novo evento</button></fieldset>' +
      blocoExtras(A.extras || (SPOTT.academias && SPOTT.academias[id] && SPOTT.academias[id].extras)) +
      '<fieldset id="sec-avancado"><legend>Grade de aulas, depoimentos e perguntas (avançado)</legend>' +
        '<div class="p-trava" id="e-trava"><p>Editor avançado bloqueado. Para abrir, confirme a sua senha.</p>' +
          '<div class="p-trava-linha"><input type="password" id="e-senha-trava" autocomplete="current-password" aria-label="Sua senha"><button type="button" class="botao contorno" id="e-destravar">Desbloquear</button></div>' +
          '<p class="erro" id="e-trava-erro"></p></div>' +
        '<div id="e-avancado-caixa" hidden><p class="p-dica">Altere com cuidado: o painel confere tudo antes de salvar. Ao sair do editor, ele volta a ficar bloqueado.</p>' +
        '<textarea id="e-avancado" class="p-codigo" rows="18" spellcheck="false"></textarea></div></fieldset>' +
      '<p class="erro" id="e-erro" role="alert"></p>' +
      '<div class="p-salvar"><button type="button" class="botao contorno" id="e-cancelar">Cancelar</button><button type="submit" class="botao principal">Salvar alterações</button></div>';
    $("#e-brilho").addEventListener("input", (e) => { $("#e-brilho-v").textContent = e.target.value; });
    if (MODO === "academia") {
      // painel administrativo: visual, fotos e o editor avançado ficam com o Spott
      ["sec-visual", "sec-fotos", "sec-avancado"].forEach((sec) => { $("#" + sec).hidden = true; const a = $('#e-indice a[href="#' + sec + '"]'); if (a) a.remove(); });
      ["#e-nome", "#e-sigla"].forEach((c) => { $(c).readOnly = true; $(c).title = "Para mudar o nome, fale com o Spott."; });
      $("#e-titulo").textContent = "Editar a minha página";
      $("#form-editor").insertAdjacentHTML("afterbegin", '<p class="p-aviso">Você pode mudar horários e feriados, unidades, planos e preços, promoções, eventos e os textos. Visual, fotos, logos e o nome ficam com o Spott.</p>');
    }
    atualizarDescricoes(); atualizarUsoTabelas();
    avancadoTexto = JSON.stringify(avancado, null, 2); // só vai para a tela depois de desbloquear
    mostrar("editor");
  }

  $("#form-editor").addEventListener("click", (e) => {
    if (e.target.closest("#e-ev-novo")) {
      $("#e-eventos").insertAdjacentHTML("beforeend", linhaEvento({}, true)); $("#e-ev-vazio").hidden = true;
      const novo = $("#e-eventos .p-evento:last-child [data-ev=\"titulo\"]"); if (novo) novo.focus();
      return;
    }
    if (e.target.closest("[data-abrir-evento]")) {
      const ev = e.target.closest(".p-evento"), aberto = ev.classList.toggle("aberto");
      e.target.closest("[data-abrir-evento]").textContent = aberto ? "Fechar" : "Editar";
      return;
    }
    if (e.target.closest("[data-tirar-evento]")) {
      e.target.closest(".p-evento").remove();
      $("#e-ev-vazio").hidden = !!$("#e-eventos .p-evento");
      toast("Evento removido. Clique em Salvar alterações para confirmar.");
      return;
    }
    if (e.target.closest("[data-cores-originais]")) {
      const o = JSON.parse(e.target.closest("[data-cores-originais]").dataset.coresOriginais);
      $("#e-cor").value = o.principal; $("#e-suave").value = o.suave; $("#e-fundo").value = o.fundo; $("#e-fundo2").value = o.fundo2;
      toast("Cores originais de volta. Clique em Salvar alterações para manter.");
      return;
    }
    if (e.target.closest("#e-destravar")) { destravarAvancado(); return; }
    if (e.target.closest("#e-nova-unidade")) {
      $("#e-unidades").insertAdjacentHTML("beforeend", blocoUnidade(null, $$("#e-planos .p-tabela").map((t) => t.dataset.tab), true));
      atualizarDescricoes(); atualizarUsoTabelas(); return;
    }
    if (e.target.closest("[data-tirar-unidade]")) {
      e.preventDefault();
      if ($$("#e-unidades .p-unidade").length < 2) { toast("A academia precisa de pelo menos uma unidade."); return; }
      e.target.closest(".p-unidade").remove(); atualizarDescricoes(); atualizarUsoTabelas(); toast("Unidade removida. Salve para confirmar."); return;
    }
    if (e.target.closest("[data-nova-excecao]")) { $(".p-excecoes", e.target.closest(".p-unidade")).insertAdjacentHTML("beforeend", linhaExcecao()); return; }
    if (e.target.closest("[data-novo-plano]")) {
      const t = e.target.closest(".p-tabela"); $(".p-planos-lista", t).insertAdjacentHTML("beforeend", linhaPlano({}, true)); contarPlanos(t);
      const c = $(".p-plano:last-child [data-pl=\"nome\"]", t); if (c) c.focus(); return;
    }
    if (e.target.closest("[data-abrir-item]")) {
      const it = e.target.closest(".p-item"), aberto = it.classList.toggle("aberto");
      e.target.closest("[data-abrir-item]").textContent = aberto ? "Fechar" : "Editar"; return;
    }
    if (e.target.closest("#e-promo-nova")) {
      $("#e-promos").insertAdjacentHTML("beforeend", linhaPromo({ ativa: true }, true)); $("#e-promo-vazio").hidden = true;
      const c = $("#e-promos .p-promo:last-child [data-pr=\"titulo\"]"); if (c) c.focus(); return;
    }
    if (e.target.closest("[data-tirar-tabela]")) {
      e.preventDefault();
      const t = e.target.closest(".p-tabela");
      if (lerUnidades().some((u) => u.planos === t.dataset.tab)) { toast("Esta tabela está em uso. Troque a tabela das unidades antes."); return; }
      t.remove(); atualizarUsoTabelas(); return;
    }
    if (e.target.closest("#e-nova-tabela")) {
      const chave = paraId($("#e-nome-tabela").value);
      if (!chave) { toast("Digite o nome da nova tabela."); return; }
      if ($('#e-planos .p-tabela[data-tab="' + chave + '"]')) { toast("Já existe uma tabela com esse nome."); return; }
      $("#e-planos").insertAdjacentHTML("beforeend", blocoTabela(chave, [], true)); $(".p-tabela:last-child .p-planos-lista", $("#e-planos")).insertAdjacentHTML("beforeend", linhaPlano({}, true));
      contarPlanos($("#e-planos .p-tabela:last-child")); $("#e-nome-tabela").value = ""; atualizarUsoTabelas(); return;
    }
    if (e.target.closest("#e-nova-foto")) { $("#e-fotos").insertAdjacentHTML("beforeend", linhaFoto()); return; }
    const mv = e.target.closest("[data-mover]");
    if (mv) {
      const f = mv.closest(".p-foto"), dir = Number(mv.dataset.mover);
      if (dir < 0 && f.previousElementSibling) f.parentNode.insertBefore(f, f.previousElementSibling);
      if (dir > 0 && f.nextElementSibling) f.parentNode.insertBefore(f.nextElementSibling, f);
      return;
    }
    if (e.target.closest("[data-tirar-linha]")) {
      const item = e.target.closest(".p-excecao, .p-plano, .p-foto, .p-promo"), tab = item.closest(".p-tabela");
      item.remove();
      if (tab) contarPlanos(tab);
      if (item.classList.contains("p-promo")) { $("#e-promo-vazio").hidden = !!$("#e-promos .p-promo"); toast("Promoção removida. Clique em Salvar alterações para confirmar."); }
      if (item.classList.contains("p-plano")) toast("Plano removido. Clique em Salvar alterações para confirmar.");
      return;
    }
    if (e.target.closest("#e-cancelar")) voltar();
  });
  $("#voltar-lista").addEventListener("click", voltar);
  if (MODO === "academia") $("#voltar-lista").textContent = "Voltar para o início";
  // o resumo do plano e da promoção acompanha o que é digitado
  function atualizarPlano(p) {
    const pl = lerPlano(p), grupo = $('[data-pl="tipo"]', p).value === "grupo";
    $("[data-pl-resumo]", p).innerHTML = resumoPlano(pl);
    $("[data-pl-pessoas]", p).hidden = !grupo; $("[data-pl-cada]", p).hidden = !grupo;
    $("[data-pl-preco-rotulo]", p).firstChild.textContent = grupo ? "Preço por mês do grupo (99,90)" : "Preço por mês (99,90)";
    const cada = porPessoa(pl.preco, pl.grupo);
    $("[data-pl-cada]", p).textContent = cada ? "Na página aparece: sai R$ " + cada + " por pessoa." : "A página mostra quanto sai por pessoa.";
  }
  ["input", "change"].forEach((tipo) => $("#form-editor").addEventListener(tipo, (e) => {
    const p = e.target.closest(".p-plano"); if (p && e.target.matches("[data-pl]")) atualizarPlano(p);
    const pr = e.target.closest(".p-promo"); if (pr && e.target.matches("[data-pr]")) atualizarPromo(pr);
  }));
  $("#form-editor").addEventListener("change", (e) => {
    if (e.target.closest("[data-mod-u]")) atualizarDescricoes();
    if (e.target.id === "e-faixa") $("#e-faixa-previa").classList.toggle("desligada", !e.target.checked);
    if (e.target.closest('[data-u="planos"]')) atualizarUsoTabelas();
  });
  $("#form-editor").addEventListener("input", (e) => {
    const t = e.target.closest('[data-ev="titulo"]');
    if (t) { const b = $("[data-ev-titulo]", t.closest(".p-evento")); if (b) b.textContent = t.value || "Evento novo"; }
    const un = e.target.closest('[data-u="nome"]');
    if (un) { $("[data-u-titulo]", un.closest(".p-unidade")).textContent = un.value || "Unidade nova"; atualizarUsoTabelas(); }
    const fi = e.target.closest('[data-f="imagem"]');
    if (fi) { const pv = $(".p-foto-previa", fi.closest(".p-foto")); pv.innerHTML = fi.value.trim() ? '<img src="../img/' + esc(editando) + "/" + esc(fi.value.trim()) + '.jpg" alt="" onerror="this.remove()">' : ""; }
  });

  function validarAvancado(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return "O editor avançado precisa ser um objeto.";
    if (o.grade && typeof o.grade !== "object") return "A grade precisa ser um objeto.";
    if (o.depoimentos && !Array.isArray(o.depoimentos)) return "Os depoimentos precisam ser uma lista.";
    if (o.perguntas && !Array.isArray(o.perguntas)) return "As perguntas precisam ser uma lista.";
    return "";
  }
  function validarFormulario(unidades, planos) {
    if (!unidades.length) return "É preciso ter pelo menos uma unidade.";
    for (const u of unidades) {
      if (u.nome.length < 2) return "Toda unidade precisa de nome.";
      if (!u.horarios.length) return "A unidade " + u.nome + " está fechada todos os dias. Marque pelo menos um dia.";
      for (const h of u.horarios) if (!(h.abre < h.fecha)) return "Na unidade " + u.nome + ", o horário de fechar precisa ser depois do de abrir (" + h.rotulo + ").";
      for (const x of u.excecoes || []) if (!x.fechado && !(x.abre && x.fecha && x.abre < x.fecha)) return "Confira o horário da data especial " + x.data.split("-").reverse().join("/") + " na unidade " + u.nome + ".";
      if (!planos[u.planos]) return "A unidade " + u.nome + " precisa de uma tabela de planos.";
      if (u.whatsapp && !/^55\d{10,11}$/.test(u.whatsapp)) return "WhatsApp da unidade " + u.nome + ": use 55, o DDD e o número, só números.";
    }
    for (const k of Object.keys(planos)) for (const p of planos[k]) {
      if (!p.nome) return "Todo plano precisa de nome (tabela " + k + ").";
      if (!/^\d{1,5},\d{2}$/.test(p.preco)) return "Preço do plano " + p.nome + ": use o formato 99,90.";
      if (p.grupo != null && !(p.grupo >= 2 && p.grupo <= 20)) return "Plano em grupo " + p.nome + ": o número de pessoas vai de 2 a 20.";
    }
    return "";
  }

  $("#form-editor").addEventListener("submit", async (e) => {
    e.preventDefault();
    const erro = $("#e-erro"); erro.textContent = "";
    const A = academias[editando];
    let avancado;
    try { avancado = JSON.parse(avancadoAberto ? $("#e-avancado").value : avancadoTexto); }
    catch (err) { erro.textContent = "O editor avançado tem um erro de escrita (confira vírgulas e aspas)."; return; }
    const problema = validarAvancado(avancado);
    if (problema) { erro.textContent = problema; return; }
    const unidades = lerUnidades(), planos = lerPlanos();
    const problemaForm = validarFormulario(unidades, planos);
    if (problemaForm) { erro.textContent = problemaForm; return; }
    const promocoes = $$("#e-promos .p-promo").map(lerPromo);
    for (const pr of promocoes) {
      if (!pr.titulo) { erro.textContent = "Toda promoção precisa de título."; return; }
      if (pr.inicio && pr.fim && pr.fim < pr.inicio) { erro.textContent = "A promoção " + pr.titulo + " termina antes de começar. Confira as datas."; return; }
    }
    const nome = $("#e-nome").value.trim();
    if (nome.length < 2) { erro.textContent = "Digite o nome da academia."; return; }
    const mods = Array.from(new Set(unidades.flatMap((u) => u.modalidades || [])));
    const sobre = {}; mods.forEach((m) => { const c = $("#e-mod-" + m); const t = c ? c.value.trim() : ((A.sobreModalidades || {})[m] || ""); if (t) sobre[m] = t; });
    const lista = $$("#e-eventos .p-evento").map((d) => {
      const g = (k) => { const c = $('[data-ev="' + k + '"]', d); return c ? c.value.trim() : ""; };
      const ev = { titulo: g("titulo"), hora: g("hora"), unidade: g("unidade"), texto: g("texto") };
      if (g("data")) ev.data = g("data"); else if (g("daqui")) ev.daqui = Number(g("daqui"));
      return ev;
    }).filter((ev) => ev.titulo && (ev.data || ev.daqui != null));
    const opcional = (v) => v.trim() || null;
    const dados = Object.assign({}, A, avancado, {
      nome: nome, sigla: $("#e-sigla").value.trim() || nome.charAt(0).toUpperCase(),
      slogan: $("#e-slogan").value.trim(), texto: $("#e-texto").value.trim(),
      cidade: $("#e-cidade").value.trim(), instagram: $("#e-instagram").value.trim().replace(/^@/, ""),
      perfil: $("#e-perfil").value, botaoTopo: $("#e-botao").value, faixa: $("#e-faixa").checked, fotoMoldura: $("#e-moldura-ligada").checked, moldura: opcional($("#e-moldura").value),
      cores: Object.assign({}, A.cores, { principal: $("#e-cor").value, suave: $("#e-suave").value, fundo: $("#e-fundo").value, fundo2: $("#e-fundo2").value }),
      logo: opcional($("#e-logo").value), logoCompleta: opcional($("#e-logo2").value),
      capa: opcional($("#e-capa").value), capaPosicao: opcional($("#e-capapos").value), capaBrilho: Number($("#e-brilho").value),
      pico: $("#e-pico").value.trim() ? { horas: $("#e-pico").value.trim(), dica: $("#e-dica").value.trim() } : null,
      sobreModalidades: sobre,
      coresOriginais: originais(editando),
      unidades: unidades, planos: planos, estrutura: lerFotos(), promocoes: promocoes, promocao: null,
      eventos: { mostrar: $("#e-ev-mostrar").checked, lista: lista },
      extras: lerExtras()
    });
    if (MODO === "academia") {
      // o que é do dono fica exatamente como estava (as regras do banco também conferem isso)
      CAMPOS_DO_DONO.forEach((k) => { if (A[k] === undefined) delete dados[k]; else dados[k] = A[k]; });
      dados.alteradoPor = String(auth.currentUser.email || "").toLowerCase(); dados.alteradoEm = agora();
    }
    Object.keys(dados).forEach((k) => { if (dados[k] === null || dados[k] === undefined) delete dados[k]; });
    try {
      await db.collection("academias").doc(editando).set(SPOTT.paraBanco(dados));
      academias[editando] = dados;
      if (MODO === "academia") desenharMinhaAcademia(); else desenharLista();
      voltar(); toast("Alterações salvas. A página já mostra a versão nova.");
    } catch (err) { erro.textContent = mensagem(err); }
  });
})();
