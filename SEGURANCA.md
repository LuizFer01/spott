# Segurança do Spott: o passo a passo antes de publicar no GitHub

Siga na ordem. Os passos 1 e 2 precisam vir **antes** de enviar o código novo, senão o painel de controle não reconhece você como dono.

## O que é público e o que não é

| Item | Onde fica | É segredo? |
|---|---|---|
| Configuração do Firebase (`apiKey`, `projectId`...) | `site/js/firebase-config.js` | **Não.** Todo site com Firebase mostra isso no navegador. Quem protege os dados são as regras, o login e a restrição da chave (passo 3). |
| Regras do banco | `firestore.rules` | Não. Desde a versão 27, não têm e-mail nem senha. |
| Seu e-mail de dono | **em nenhum arquivo** | O dono é reconhecido pelo documento `donos/<seu UID>` no Firestore, criado só por você no console. |
| Senhas (suas e das academias) | só no Firebase Auth | **Sim.** Nunca vão para o código, para o banco ou para o GitHub. |
| WhatsApp, endereço e Instagram das academias | páginas das academias | São públicos de propósito: é o que o aluno precisa ver. |
| E-mail de acesso de cada academia | `contas/{id}` no Firestore | Só você e a própria academia leem. |

## 1. Criar o documento de dono (console do Firebase)

1. Abra o console do Firebase, projeto **spott-c6982**.
2. **Authentication > Usuários**: copie o **UID do usuário** da sua conta (uma sequência de letras e números).
3. **Firestore Database > Dados > Iniciar coleção**: nome da coleção `donos`.
4. **ID do documento**: cole o seu UID. Adicione um campo `desde` (string) com a data de hoje e salve.

Se você entrar no painel e aparecer "Este e-mail não tem acesso", a própria mensagem mostra o UID que precisa estar em `donos/`.

## 2. Publicar as regras novas

1. **Firestore Database > Regras**.
2. Apague tudo, cole o conteúdo de `firestore.rules` e toque em **Publicar**.

As regras novas fazem três coisas: reconhecem o dono pelo documento `donos/<UID>`, deixam cada academia editar só a própria página e só o que é dela, e fecham todo o resto.

## 3. Restringir a chave da API ao seu site

A chave pode aparecer, mas só deve funcionar no seu endereço.

1. Abra o **Google Cloud Console** com a mesma conta, projeto **spott-c6982**.
2. **APIs e serviços > Credenciais**: abra a chave do navegador (Browser key, criada pelo Firebase).
3. **Restrições de aplicativo: Referenciadores HTTP (sites)**. Adicione:
   - `https://SEU_USUARIO.github.io/*`
   - `http://localhost:*/*` e `http://127.0.0.1:*/*` (para o Live Server)
4. **Restrições de API: Restringir chave**. Marque **Identity Toolkit API**, **Token Service API** e **Cloud Firestore API**.
5. Salve. A mudança pode levar alguns minutos para valer.

## 4. Ajustar o login do Firebase

Em **Authentication > Configurações**:

- **Domínios autorizados**: deixe só `localhost`, `spott-c6982.firebaseapp.com` e `SEU_USUARIO.github.io`. Apague os que não usa.
- **Proteção contra enumeração de e-mail**: ativada (impede descobrir quais e-mails têm conta).
- **Política de senha** (opcional): mínimo de 8 caracteres, com letra e número, igual ao painel.

## 5. Proteger as contas que mandam em tudo

- Ative a **verificação em duas etapas** na conta Google dona do projeto Firebase. Se essa conta cair, cai tudo; é o passo mais importante.
- Ative também a verificação em duas etapas no **GitHub**.

## 6. Não expor o seu e-mail nos commits

Cada commit leva o e-mail de quem fez. Para não mostrar o seu:

1. No GitHub: **Settings > Emails**, marque **Keep my email addresses private** e **Block command line pushes that expose my email**. Copie o endereço que termina em `@users.noreply.github.com`.
2. No terminal do VS Code, dentro da pasta do projeto:
   ```
   git config user.email "NUMERO+SEU_USUARIO@users.noreply.github.com"
   ```

## 7. Conferir antes de cada envio

```
git status
git grep -n "gmail.com"
git grep -n -i "senha" -- "*.js"
```

O primeiro mostra o que vai subir: não pode ter `shots/`, nem `.zip`, nem arquivos `.env` ou `*serviceAccount*.json` (o `.gitignore` já barra esses). O segundo não deve achar nada. O terceiro só deve mostrar textos de tela, como "Senha nova", nunca uma senha de verdade.

## 8. Publicar no GitHub Pages

O site fica em `site/`, e o GitHub Pages sozinho só publica a raiz ou `docs/`. Por isso o projeto já traz `.github/workflows/pages.yml`, que publica **só a pasta `site/`**. Os testes e os arquivos de documentação ficam fora do site.

1. Crie o repositório e envie o projeto para a branch `main`.
2. **Settings > Pages > Source: GitHub Actions**.
3. A cada envio para `main`, o site é publicado de novo (acompanhe em **Actions**).

## Por que ninguém vê a senha das academias, nem o dono

O Firebase guarda as senhas de um jeito que não dá para ler de volta, nem com acesso total ao projeto. É assim de propósito: muita gente repete a mesma senha no e-mail e no banco, e uma senha que pode ser lida pode vazar.

Para você entrar no painel administrativo de qualquer academia, use "Abrir no painel administrativo" no cartão dela: você entra como dono, sem precisar da senha de ninguém.

Para você ter o controle do sistema, o painel de controle mostra, para cada academia, se o acesso está aguardando o primeiro acesso, ativo ou pausado; quando ela criou a senha; o último acesso; e a última alteração feita por ela, com o e-mail de quem alterou. E você pode, a qualquer momento:

- **Nova senha:** enviar um link para a academia criar a senha, ou definir uma senha provisória nova (excluindo antes o login antigo em Authentication, no console);
- **Trocar e-mail:** o antigo perde o acesso e o novo começa com senha provisória;
- **Pausar o acesso** (ela não entra mais até você liberar);
- **Remover o acesso**.

Tudo o que a academia muda fica na página dela, que você também edita. E as regras do banco impedem a academia de mexer no que é seu: ativar a página, visual, fotos, logos e grade.
