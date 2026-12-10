# Discord LFG / Matchmaking & Stats Bot

A ready-to-deploy gaming-community bot. Looking-for-group posts with join/leave/close buttons, a FIFO matchmaking queue, and player win-rate stats.

**No coding required.** Configure via `.env` and `config.json`.


> RootBench **Lite** (free) — LFG, matchmaking queue, and stats.
>
> Not affiliated with or endorsed by Discord Inc.

## Upgrade to Pro

Pro adds:

- `/leaderboard` — wins leaderboard, global or per-game
- SQLite or Postgres storage instead of JSON files
- Docker, Railway, and Render deploy configs

**[Get LFG Matchmaking & Stats Bot Pro — $12](https://rootbench.gumroad.com/l/lwvvk)**

Browse the [full RootBench store](https://rootbench.gumroad.com) or grab every Pro bot in the [All-Access Bundle — $39](https://rootbench.gumroad.com/l/mtlwwp).

## Features

| Command | What it does |
|---------|--------------|
| `/lfg` | Post an LFG party card with Join / Leave / Close buttons |
| `/queue join` / `leave` / `status` | FIFO matchmaking queue (optional role filters) |
| `/stats` | Show a player's games played, wins, and win rate |

## Quick Start (15 minutes)

### 1. Create the Discord application

1. [Discord Developer Portal](https://discord.com/developers/applications) → **New Application** → **Create**.
2. **Bot** → **Add Bot** → **Reset Token** → copy token.
3. No privileged intents required.
4. **OAuth2 → URL Generator**: scopes `bot` + `applications.commands`; permissions: Send Messages, Embed Links, Read Message History, View Channels.
5. Invite the bot to your server. Copy the **Client ID** from OAuth2 → General.

**Invite link** (replace `YOUR_CLIENT_ID`):

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=277025508352&scope=bot%20applications.commands
```

Permissions integer: `277025508352`

### 2. Configure

```bash
cp .env.example .env
cp config.example.json config.json
```

Edit `.env` with your token + Client ID (+ optional `GUILD_ID`).

### 3. Install, deploy, start

```bash
npm install
npm run deploy
npm start
```

Try `/lfg game:Valorant size:5` and `/stats`.

## Hosting 24/7

Same options as our other bots: Railway, Pterodactyl, a cheap VPS with `pm2`, or your PC for testing. Keep `.env` / `config.json` off git.

## Config reference

### `.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_TOKEN` | Yes | Bot token |
| `CLIENT_ID` | Yes | Application / Client ID |
| `GUILD_ID` | No | Instant slash-command deploy to one server |

### `config.json`

| Key | Description |
|-----|-------------|
| `embedColor` | Embed color (hex) |
| `defaultPartySize` | Default LFG party size |
| `maxPartySize` | Hard cap on party size |
| `messages.*` | Customize reply strings (`{game}`, `{members}` placeholders) |
| `features.lfg` / `queue` / `stats` | Feature toggles |

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Commands missing | `npm run deploy` (add `GUILD_ID` for instant deploy) |
| Queue never matches | Party size / required roles may not be satisfiable — check `/queue status` |
| Stats empty | Stats record when an LFG fills or when you use the queue match flow |

## Scripts

| Script | What it does |
|--------|----------------|
| `npm start` | Run the bot |
| `npm run deploy` | Register slash commands |
| `npm run check` | Syntax-check |
| `npm test` | Unit tests (no Discord connection) |

## License

MIT — free to use, modify, and share. See `LICENSE`.