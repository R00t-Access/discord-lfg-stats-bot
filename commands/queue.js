'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { createQueue, enqueue, dequeue, tryMatch, queueSize } = require('../utils/matchQueue');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Join or leave the matchmaking queue')
    .addSubcommand((s) =>
      s
        .setName('join')
        .setDescription('Join the queue for a game')
        .addStringOption((o) => o.setName('game').setDescription('Game to queue for').setRequired(true))
        .addIntegerOption((o) =>
          o.setName('party_size').setDescription('Players needed to match (default 5)').setMinValue(2).setMaxValue(10),
        )
        .addStringOption((o) => o.setName('role').setDescription('Your role (Tank / DPS / Support / etc.)')),
    )
    .addSubcommand((s) =>
      s
        .setName('leave')
        .setDescription('Leave the queue for a game')
        .addStringOption((o) => o.setName('game').setDescription('Game queue to leave').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('status')
        .setDescription('Check queue size for a game')
        .addStringOption((o) => o.setName('game').setDescription('Game').setRequired(true)),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const game = interaction.options.getString('game', true).trim().toLowerCase();
    const queues = interaction.client.queues;

    if (sub === 'join') {
      const partySize = interaction.options.getInteger('party_size') || 5;
      const role = interaction.options.getString('role');

      if (!queues.has(game)) {
        queues.set(game, createQueue({ game, partySize, rolesNeeded: [] }));
      }
      const queue = queues.get(game);
      // Allow party size from first joiner to stick; ignore later mismatches quietly
      const result = enqueue(queue, { userId: interaction.user.id, role });
      if (!result.ok) {
        return interaction.reply({ content: result.reason, ephemeral: true });
      }

      const match = tryMatch(queue);
      if (match) {
        const mentions = match.members.map((m) => `<@${m.userId}>`).join(', ');
        // Record a played game for each member (win unknown yet — count as played)
        for (const m of match.members) {
          interaction.client.stats.record(m.userId, { game: match.game, won: false });
        }
        const embed = new EmbedBuilder()
          .setColor(0x9b59b6)
          .setTitle(`Match found — ${match.game}`)
          .setDescription(`Party ready: ${mentions}`)
          .setTimestamp();
        return interaction.reply({ content: mentions, embeds: [embed] });
      }

      return interaction.reply({
        content: `Queued for **${game}** at position **${result.position}** (need ${queue.partySize}, have ${queueSize(queue)}).`,
        ephemeral: true,
      });
    }

    if (sub === 'leave') {
      const queue = queues.get(game);
      if (!queue) {
        return interaction.reply({ content: 'No queue for that game.', ephemeral: true });
      }
      const result = dequeue(queue, interaction.user.id);
      if (!result.ok) {
        return interaction.reply({ content: 'You were not in that queue.', ephemeral: true });
      }
      return interaction.reply({ content: `Left the **${game}** queue.`, ephemeral: true });
    }

    if (sub === 'status') {
      const queue = queues.get(game);
      const size = queue ? queueSize(queue) : 0;
      const need = queue ? queue.partySize : '—';
      return interaction.reply({
        content: `**${game}** queue: **${size}** waiting (party size ${need}).`,
        ephemeral: true,
      });
    }
  },
};
