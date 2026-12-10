'use strict';

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');
const { LfgStore } = require('./utils/lfgStore');
const { StatsStore } = require('./utils/statsStore');
const { loadConfig, parseColor } = require('./utils/config');
const lfgCmd = require('./commands/lfg');

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('Missing DISCORD_TOKEN. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const config = loadConfig(__dirname);

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.config = config;
client.embedColor = parseColor(config.embedColor, 0x57f287);
client.commands = new Collection();
client.lfg = new LfgStore(path.join(__dirname, 'data', 'lfg.json'));
client.stats = new StatsStore(path.join(__dirname, 'data', 'stats.json'));
client.queues = new Map(); // game -> queue object (in-memory)

const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
  }
}

async function refreshLfgMessage(post) {
  try {
    const channel = await client.channels.fetch(post.channelId);
    const message = await channel.messages.fetch(post.messageId);
    await message.edit({
      embeds: [lfgCmd.buildEmbed(post)],
      components: [lfgCmd.buildRow(post.id, !post.open)],
    });
  } catch (err) {
    console.error(`Failed to refresh LFG ${post.id}:`, err.message);
  }
}

client.once(Events.ClientReady, (c) => {
  console.log(`Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction);
      return;
    }

    if (interaction.isButton()) {
      const [ns, action, id] = interaction.customId.split(':');
      if (ns !== 'lfg') return;

      const post = client.lfg.get(id);
      if (!post) {
        return interaction.reply({ content: 'This LFG no longer exists.', ephemeral: true });
      }

      if (action === 'join') {
        const result = client.lfg.join(id, interaction.user.id);
        if (!result.ok) {
          return interaction.reply({ content: result.reason, ephemeral: true });
        }
        await refreshLfgMessage(result.post);
        if (!result.post.open) {
          // Party filled — bump gamesPlayed for everyone
          for (const uid of result.post.members) {
            client.stats.record(uid, { game: result.post.game, won: false });
          }
        }
        return interaction.reply({ content: config.messages?.joined || 'Joined the party!', ephemeral: true });
      }

      if (action === 'leave') {
        const result = client.lfg.leave(id, interaction.user.id);
        if (!result.ok) {
          return interaction.reply({ content: result.reason, ephemeral: true });
        }
        await refreshLfgMessage(result.post);
        return interaction.reply({ content: config.messages?.left || 'Left the party.', ephemeral: true });
      }

      if (action === 'close') {
        if (interaction.user.id !== post.hostId && !interaction.memberPermissions?.has('ManageGuild')) {
          return interaction.reply({ content: 'Only the host (or a mod) can close this LFG.', ephemeral: true });
        }
        const closed = client.lfg.close(id);
        await refreshLfgMessage(closed);
        return interaction.reply({ content: config.messages?.closed || 'LFG closed.', ephemeral: true });
      }
    }
  } catch (err) {
    console.error(err);
    const payload = { content: 'Something went wrong.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

client.login(token);
