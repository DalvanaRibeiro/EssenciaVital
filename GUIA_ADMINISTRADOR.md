# Criar o administrador — Essência Vital

**Não existe uma conta de administrador pronta no ZIP.** O usuário precisa ser criado no Firebase Authentication para que a senha não seja compartilhada no código-fonte.

## 1. Criar login e senha

1. Abra https://console.firebase.google.com/project/fire-1cfe3/authentication/users
2. Em **Sign-in method**, habilite **E-mail/senha**.
3. Em **Users**, clique em **Adicionar usuário**.
4. Informe o e-mail de administrador **que você controla** e uma **senha forte e exclusiva**; clique em adicionar.
5. Copie o **UID** gerado (identificador do usuário, não é o e-mail).

**Login do administrador:** o e-mail que você cadastrou no passo 4. **Senha:** a senha definida nesse mesmo passo. Não publique a senha nem a coloque no `.env`.

## 2. Autorizar o UID no Firebase

1. Em `firestore.rules`, substitua `EDITOR_UID_AQUI` pelo UID do administrador, preservando as aspas simples.
2. No console Firebase → Firestore Database → Rules, cole o arquivo inteiro e clique em **Publicar**.
3. Faça o mesmo com `storage.rules` em Firebase → Storage → Rules.
4. No `.env` do projeto, preencha `VITE_EDITOR_UIDS=UID_COPIADO` (sem aspas).
5. Pare e reinicie o Vite com `npm run dev`.
6. Acesse **http://localhost:5173/admin**, faça login com o e-mail e a senha criados e abra **Painel administrativo**.

## 3. Se estiver na Vercel

Em **Project → Settings → Environment Variables**, adicione `VITE_EDITOR_UIDS` com o UID. Faça novo deploy. **As regras do Firebase são publicadas no console Firebase**, não na Vercel.

## 4. O que o administrador pode fazer

Criar, editar e excluir publicações de **Cuidados Paliativos, Procedimentos e Diretivas Antecipadas**; adicionar título, categoria, resumo, texto e imagem; publicar ou salvar como rascunho. O menu aparece apenas para o UID autorizado. Os cards iniciais do projeto continuam fixos no código e não são editáveis pelo painel; os novos cards ficam no Firestore.

## 5. Segurança

A variável `VITE_EDITOR_UIDS` serve apenas para exibir o painel. **A segurança real depende das regras**. Nunca use o modo de teste aberto do Firestore/Storage em produção. Como o projeto manipula preferências de saúde, antes de uso real são necessários revisão LGPD, controle de acesso, retenção de dados, auditoria, revisão jurídica e clínica. Os registros são rascunhos e não representam validação legal automática.

## 6. Se não funcionar

- `permission-denied`: UID divergente ou regras não publicadas.
- `auth/invalid-credential`: e-mail ou senha incorretos.
- `auth/api-key-not-valid`: confira `VITE_FIREBASE_API_KEY` e variáveis da Vercel.
- Upload não funciona: confira Storage habilitado, bucket e regras publicadas.
