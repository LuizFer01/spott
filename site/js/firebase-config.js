/* Configuração pública do Firebase do Spott (projeto spott-c6982).
   Ela não é segredo (todo site com Firebase mostra isso no navegador): quem protege os dados
   são as regras do Firestore, o login e a restrição da chave por domínio no Google Cloud. */
window.SPOTT_FIREBASE = {
  apiKey: "AIzaSyCVctwrb_W_KPk6tI4wn2yzQf2N5zXeP-4",
  authDomain: "spott-c6982.firebaseapp.com",
  projectId: "spott-c6982",
  storageBucket: "spott-c6982.firebasestorage.app",
  messagingSenderId: "411437014149",
  appId: "1:411437014149:web:6a4607d5e3a6054c149dec"
};
/* Não há e-mail nem senha aqui. O dono do Spott é reconhecido pelo documento donos/{uid} no Firestore
   (criado à mão no console do Firebase), e as academias pelo e-mail cadastrado em contas/{id}. */
