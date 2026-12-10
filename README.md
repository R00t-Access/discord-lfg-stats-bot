# discord-lfg-stats-bot

Portfolio Discord **LFG / matchmaking & stats** bot for gaming communities, built with [discord.js](https://discord.js.org/) v14.

Post looking-for-group parties with join buttons, hop into a FIFO matchmaking queue (optional role-aware matching), and track per-user win/loss stats in JSON.

> Demo / proof-of-work project for freelance Discord bot gigs. Built for gaming-community servers. MIT licensed.

## Features

| Command / UI | Description |
|--------------|-------------|
| `/lfg` | Post an LFG embed (game, slots, optional role need) |
| **Join** / **Leave** / **Close** buttons | Party management; auto-closes when full |
| `/queue join` | Enter a FIFO matchmaking queue (optional role + party size) |
| `/queue leave` / `/queue status` | Leave or inspect a queue |
| `/stats view` | Profile: games played, wins, win rate, per-game breakdown |
| `/stats record` | Manually record a win/loss |

When an LFG fills or a queue match pops, members get a `gamesPlayed` bump automatically.

## Setup

### 1. Create a Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**.
2. Under **Bot**, click **Add Bot** → **Reset Token** → copy the token.
3. No privileged intents required.
4. Under **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
5. Invite the bot. Copy the **Application ID**.

### 2. Configure

```bash
cp .env.example .env
```

```
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here
# GUILD_ID=optional_dev_guild_for_fast_command_deploy
```

**Never commit `.env`.**

### 3. Install & deploy commands

```bash
npm install
npm run deploy
npm start
```

## Project layout

```
commands/          lfg.js, queue.js, stats.js
utils/             matchQueue, statsStore, lfgStore (unit-tested)
data/              Runtime JSON (gitignored)
test/
deploy-commands.js
index.js
```

## Scripts

| Script | What it does |
|--------|----------------|
| `npm start` | Run the bot |
| `npm run deploy` | Register slash commands |
| `npm run check` | Syntax-check every `.js` file |
| `npm test` | Run unit tests (no Discord connection) |

## License

MIT
