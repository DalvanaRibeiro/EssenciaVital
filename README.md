> **ADMINISTRADOR:** consulte [GUIA_ADMINISTRADOR.md](GUIA_ADMINISTRADOR.md). Acesse `/admin` após criar a conta no Firebase e autorizar o UID.

# Essência Vital — React + Firebase

Portal educativo e protótipo acadêmico de diretivas antecipadas de vontade, baseado nos dois PDFs fornecidos. Layout responsivo com identidade visual verde-escuro, creme e dourado.

## Requisitos

Node.js 20.19+ ou 22+, npm, projeto Firebase e conta Vercel (opcional).

## Rodar no VS Code

1. Extraia o ZIP e abra a pasta `essencia-vital` no VS Code.
2. Abra o terminal e execute:

```bash
npm install
npm run dev
```

O arquivo `.env` já vem preenchido com as informações do Firebase fornecidas. Não é necessário copiar credenciais.

3. Abra a URL informada pelo Vite (normalmente http://localhost:5173).

## Configuração Firebase

1. Abra o projeto **fire-1cfe3** em https://console.firebase.google.com.
2. As credenciais do aplicativo Web já estão preenchidas no `.env` para o projeto `fire-1cfe3`.
3. Ative **Authentication → Sign-in method → Email/Password**.
4. Crie um banco **Cloud Firestore** e um bucket **Cloud Storage**. Storage pode exigir plano Blaze.
5. Publique as regras de `firestore.rules` e `storage.rules` nos respectivos consoles.
6. Cadastre uma conta no site, abra **Authentication → Users** e copie seu **UID**.
7. Substitua `EDITOR_UID_AQUI` por esse UID em **ambos** os arquivos de regras e publique as regras novamente.
8. Defina `VITE_EDITOR_UIDS=seu_uid_aqui` no `.env` e reinicie o Vite.

**Importante:** a variável `VITE_EDITOR_UIDS` só controla a interface. A autorização real é feita pelas regras Firebase. Nunca configure permissões de edição apenas no cliente.

## Funcionalidades

- Página inicial, cuidados paliativos, procedimentos, diretivas antecipadas.
- Conteúdo inicial elaborado a partir dos documentos acadêmicos fornecidos.
- Editor autenticado para criar, editar e excluir artigos, publicar/ocultar e enviar imagens.
- Cadastro, login, recuperação de senha via Firebase Authentication.
- Testamento vital como **rascunho pessoal** salvo no Firestore, exportação TXT.
- Upload privado de PDFs e imagens (até 10 MB) no Firebase Storage.
- Regras de acesso por UID para rascunhos e anexos.
- Layout responsivo e navegação mobile.

## Publicar na Vercel

1. Envie a pasta para um repositório GitHub.
2. Na Vercel, clique em **Add New → Project**, importe o repositório.
3. Framework: **Vite**; Build Command: `npm run build`; Output Directory: `dist`.
4. Adicione todas as variáveis `.env` em **Project Settings → Environment Variables**.
5. Faça o deploy. O `vercel.json` já inclui rewrite para React Router.
6. Em **Firebase Authentication → Settings → Authorized domains**, inclua seu domínio `.vercel.app` e o domínio personalizado, se houver.

Para testar a compilação local: `npm run build`.

## Segurança e limites de uso

**Protótipo acadêmico, não sistema clínico de produção.** Dados de saúde são sensíveis pela LGPD. Antes de disponibilizar a pacientes reais, implementar avaliação jurídica e clínica, consentimento/base legal adequada, política de privacidade, retenção e exclusão, gestão de incidentes, auditoria, proteção contra abuso, App Check, revisão das regras e testes de segurança. O acesso via URL do Firebase Storage usa token de download; links compartilhados podem permanecer válidos para quem os possuir. Para produção, prefira entrega autenticada via backend com controle de acesso e revogação.

O projeto **não implementa** assinatura digital, validação jurídica do testamento, biometria, acesso emergencial, QR Code, integração hospitalar ou garantia de disponibilidade offline. Não trate o rascunho como documento formal.

O conteúdo dos PDFs foi adaptado para linguagem educativa resumida e precisa de revisão por profissionais habilitados antes da publicação definitiva. As imagens clínicas incorporadas aos PDFs não foram reproduzidas, pois sua licença e consentimentos de uso não foram comprovados; o editor permite adicionar imagens autorizadas. A foto do hero é carregada de Unsplash e pode ser substituída em `src/style.css` por imagem com licença apropriada.

## Estrutura

- `src/main.jsx`: páginas, autenticação, editor, testamento e anexos.
- `src/data.js`: conteúdos educativos iniciais.
- `src/firebase.js`: inicialização Firebase.
- `src/style.css`: identidade visual e responsividade.
- `firestore.rules` / `storage.rules`: políticas de acesso.
- `procedimentos-fonte.txt` / `pesquisa-fonte.txt`: textos extraídos dos PDFs para referência interna do projeto; **não são exibidos publicamente**.
