# Rodar a Academy em um computador de casa

Este roteiro usa um computador Linux de 64 bits como servidor, Docker Engine com Compose v2 e Tailscale para acesso privado. O modo inicial funciona sem conta no Supabase. O SQLite fica num volume Docker e permanece após reiniciar ou recriar o contêiner.

## 1. Preparar o computador

- Use uma distribuição com atualizações de segurança, como Ubuntu LTS ou Debian. Confira com `uname -m` se a arquitetura é `x86_64` ou `aarch64`.
- Como ponto de partida, teste com 4 GB de RAM e espaço para o sistema, imagens e backups. A compilação é a fase que mais exige recursos.
- Instale Git, Docker Engine com o plugin Compose e Tailscale pelos guias oficiais. Confira `git --version`, `docker compose version` e `tailscale version`.
- Mantenha o computador ligado, com a suspensão automática desabilitada e o serviço Docker habilitado na inicialização.

[Instalação do Docker Engine](https://docs.docker.com/engine/install/) · [Instalação do Tailscale](https://tailscale.com/kb/1017/install)

## 2. Subir e testar na própria máquina

Depois que as mudanças da Sprint 5 entrarem na `main`, execute no terminal da máquina que vai hospedar:

```bash
git clone https://github.com/lucasffedrigo/ct-genai-academy.git
cd ct-genai-academy
docker compose up -d --build
docker compose ps
curl -f http://127.0.0.1:3000/simulados -o /dev/null
```

Se já tiver um clone limpo, atualize com `git pull --ff-only`. O contêiner publica a porta apenas em `127.0.0.1`. Se a porta 3000 estiver ocupada, use `ACADEMY_HOST_PORT=3100 docker compose up -d --build` e substitua 3000 por 3100 nos passos seguintes. Consulte `docker compose logs --tail=100 academy` se o serviço não responder. Execute Docker com o acesso compatível com a instalação da sua máquina.

## 3. Acessar de fora por HTTPS privado

1. Adicione o servidor e o celular ou notebook à mesma rede Tailscale. Ative o DNS da rede e os certificados HTTPS no painel do Tailscale quando solicitados.
2. No servidor, execute:

   ```bash
   sudo tailscale up
   sudo tailscale serve --bg http://127.0.0.1:3000
   tailscale serve status
   ```

3. Abra o endereço `https://...ts.net` informado pelo Serve no dispositivo conectado à rede. Para verificar que funciona de fora, desligue o Wi-Fi do celular, mantenha Tailscale conectado e use o 4G ou 5G.
4. Abra as aulas, inicie um simulado e revise um cartão. Recarregue e confirme que o histórico continua disponível. Depois, reinicie o serviço com `docker compose restart academy` e confira o mesmo histórico.

Use **Tailscale Serve**, com acesso limitado aos dispositivos autorizados na rede Tailscale. Mantenha o Funnel desligado e a porta 3000 sem redirecionamento no roteador. Use sempre o mesmo endereço HTTPS para estudar. Endereços diferentes, como `127.0.0.1` e `...ts.net`, têm armazenamento e cookies separados. No modo sem conta, o histórico também é separado por perfil de navegador.

[Documentação do Tailscale Serve](https://tailscale.com/kb/1242/tailscale-serve)

## 4. Atualizar e fazer backup

O volume `academy-data` guarda o SQLite de simulados e flashcards e eventual banco de questões importado. Guarde backups fora do clone e do próprio computador. As conclusões de aulas feitas sem conta ficam no armazenamento do navegador e não fazem parte desse backup. O backup do servidor, sozinho, não recupera o identificador de um navegador após apagar cookies.

Em uma janela curta de manutenção, execute no diretório do projeto:

```bash
umask 077
backup_dir="$HOME/backups-ct-genai"
mkdir -p "$backup_dir"
backup="$backup_dir/academy-$(date +%F-%H%M%S).tar.gz"

docker compose stop academy
docker compose run --rm --no-deps -T --entrypoint tar academy -czf - -C /data . > "$backup"
docker compose start academy
tar -tzf "$backup"
```

Confirme que o arquivo foi criado e contém `quizzes.sqlite` se já houver tentativas ou revisões. Para ensaiar a restauração sem substituir seus dados, mantenha o serviço original ativo e use outro projeto Compose e outra porta:

```bash
ACADEMY_HOST_PORT=3101 docker compose -p ct-genai-restauro run --rm --no-deps -T \
  --entrypoint tar academy -xzf - -C /data < "$backup"
ACADEMY_HOST_PORT=3101 docker compose -p ct-genai-restauro up -d --no-build
curl -f http://127.0.0.1:3101/simulados -o /dev/null
ACADEMY_HOST_PORT=3101 docker compose -p ct-genai-restauro down
```

Antes de atualizar, faça backup e anote o commit em execução com `git rev-parse HEAD`. Rode `git pull --ff-only` e `docker compose up -d --build`, depois confira o endereço HTTPS e o histórico. Para voltar à última versão estável, faça checkout do commit anotado no clone de configuração e reconstrua o contêiner. Evite `docker compose down -v` no projeto principal, pois apaga o volume.

## Quando escolher outra hospedagem

Se o computador não puder ficar ligado, uma máquina remota com Node.js e volume persistente pode usar o mesmo Compose. Para usar Vercel com histórico durável, siga o [plano de publicação na Vercel](DEPLOY-VERCEL.md).
