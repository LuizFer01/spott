/* Firebase falso para os testes do painel (substitui o SDK do gstatic).
   Guarda usuários e documentos na memória; window.__falso permite conferir. */
(function () {
  const F = window.__falso = { usuarios: {}, docs: { academias: {}, contas: {}, donos: {} }, ouvintes: [], atual: null, criadosNoSecundario: [],
    uid(email) { return "uid-" + email; },
    verificar(email) { const u = F.usuarios[email]; if (u) u.verificado = true; } };
  const erro = (code) => { const e = new Error(code); e.code = code; return e; };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function temListaEmLista(v) { if (Array.isArray(v)) return v.some((x) => Array.isArray(x) || temListaEmLista(x)); if (v && typeof v === "object") return Object.values(v).some(temListaEmLista); return false; }
  function usuario(email) {
    return { email: email, uid: F.uid(email), get emailVerified() { return !!(F.usuarios[email] && F.usuarios[email].verificadoVisto); },
      async sendEmailVerification() { F.usuarios[email].emailsEnviados = (F.usuarios[email].emailsEnviados || 0) + 1; },
      async reload() { F.usuarios[email].verificadoVisto = !!F.usuarios[email].verificado; },
      async getIdToken() { return "token"; },
      async updatePassword(nova) { if (!nova || nova.length < 6) throw erro("auth/weak-password"); F.usuarios[email].senha = nova; F.usuarios[email].senhaTrocada = (F.usuarios[email].senhaTrocada || 0) + 1; },
      async reauthenticateWithCredential(c) { if (!F.usuarios[email] || F.usuarios[email].senha !== c.senha) throw erro("auth/invalid-credential"); } };
  }
  const avisar = () => F.ouvintes.forEach((cb) => cb(F.atual));
  const auth = {
    get currentUser() { return F.atual; },
    onAuthStateChanged(cb) { F.ouvintes.push(cb); setTimeout(() => cb(F.atual), 0); },
    async signInWithEmailAndPassword(email, senha) {
      const u = F.usuarios[email]; if (!u || u.senha !== senha) throw erro("auth/invalid-credential");
      u.verificadoVisto = !!u.verificado; F.atual = usuario(email); avisar(); return { user: F.atual };
    },
    async createUserWithEmailAndPassword(email, senha) {
      if (F.usuarios[email]) throw erro("auth/email-already-in-use");
      F.usuarios[email] = { senha: senha, verificado: false }; F.atual = usuario(email); avisar(); return { user: F.atual };
    },
    async sendPasswordResetEmail(email) { F.resetEnviado = email; },
    async signOut() { F.atual = null; avisar(); }
  };
  function docRef(col, id) {
    return { id: id,
      async get() { const d = F.docs[col][id]; return { id: id, exists: !!d, data: () => clone(d) }; },
      async set(dados) { if (temListaEmLista(dados)) throw erro("invalid-argument"); F.docs[col][id] = clone(dados); },
      async update(p) { if (!F.docs[col][id]) throw erro("not-found"); Object.assign(F.docs[col][id], clone(p)); },
      async delete() { delete F.docs[col][id]; } };
  }
  function consulta(col, filtro, limite) {
    return {
      where: (campo, op, valor) => consulta(col, { campo: campo, valor: valor }, limite),
      limit: (n) => consulta(col, filtro, n),
      async get() {
        let lista = Object.keys(F.docs[col]).filter((id) => !filtro || F.docs[col][id][filtro.campo] === filtro.valor).map((id) => ({ id: id, data: () => clone(F.docs[col][id]) }));
        if (limite) lista = lista.slice(0, limite);
        return { forEach: (fn) => lista.forEach(fn), size: lista.length, empty: !lista.length };
      } };
  }
  const firestore = { collection(col) { F.docs[col] = F.docs[col] || {};
    return Object.assign(consulta(col, null, 0), { doc: (id) => docRef(col, id) }); } };
  const authFn = () => auth;
  authFn.EmailAuthProvider = { credential: (email, senha) => ({ email: email, senha: senha }) };
  // segundo app (o dono cria a conta da academia sem sair da dele)
  const authSecundario = {
    async createUserWithEmailAndPassword(email, senha) {
      if (F.usuarios[email]) throw erro("auth/email-already-in-use");
      F.usuarios[email] = { senha: senha, verificado: false }; F.criadosNoSecundario.push(email); return { user: usuario(email) };
    },
    async signOut() {}
  };
  const apps = {};
  window.firebase = {
    initializeApp(cfg, nome) { if (nome) { apps[nome] = { name: nome, auth: () => authSecundario }; return apps[nome]; } },
    app(nome) { if (!apps[nome]) throw erro("app/no-app"); return apps[nome]; },
    auth: authFn, firestore: () => firestore };
})();
