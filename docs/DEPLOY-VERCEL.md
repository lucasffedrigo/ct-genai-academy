# Preparar a publicação na Vercel

O projeto usa Next.js com funções Node e hoje grava simulados e revisões no SQLite. A Vercel executa funções em instâncias sem um volume local persistente compartilhado. O diretório `/tmp` serve para dados temporários, portanto a versão atual não oferece persistência confiável nessa hospedagem. Para rodar com SQLite, use o [servidor com volume persistente](DEPLOY-CASA.md).

## Antes de liberar uma versão hospedada

1. Mova tentativas, respostas, revisões e bancos importados para armazenamento persistente, por exemplo Supabase/PostgreSQL. Preserve o encerramento e a correção no servidor e o isolamento por conta ou sessão do navegador.
2. Prepare uma migração dos registros que precisar preservar. Valide a retomada de uma tentativa atravessando duas instâncias e o acesso de duas contas independentes.
3. Configure um projeto Supabase de teste, aplique suas migrações e habilite autenticação por e-mail. Use somente a URL e a chave publicável nas variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Chaves privilegiadas, se forem necessárias à implementação futura, devem ficar em variáveis exclusivas do servidor.
4. Na Vercel, importe o repositório GitHub como um projeto Next.js e selecione uma versão Node compatível com `package.json`. Configure as variáveis separadamente em **Preview** e **Production**, usando um banco de teste para **Preview**.
5. No Preview, valide login/logout, navegação, salvamento e retomada de simulados, revisão, histórico após novo deploy e acesso a resultados somente pelo perfil correspondente. Confirme os checks do GitHub e autorize a publicação antes de promover para **Production**.

[Next.js na Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) · [Sistema de arquivos das Vercel Functions](https://vercel.com/docs/functions/runtimes#file-system-support) · [Variáveis de ambiente](https://vercel.com/docs/environment-variables)
