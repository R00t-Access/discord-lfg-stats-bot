'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { winRate } = require('../utils/statsStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('View gaming stats for yourself or another member')
    .addSubcommand((s) =>
      s
        .setName('view')
        .setDescription('View a profile')
        .addUserOption((o) => o.setName('user').setDescription('User to view (default: you)')),
    )
    .addSubcommand((s) =>
      s
        .setName('record')
        .setDescription('Record a win or loss for yourself')
        .addStringOption((o) => o.setName('game').setDescription('Game name').setRequired(true))
        .addBooleanOption((o) => o.setName('won').setDescription('Did you win?').setRequired(true)),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'view') {
      const user = interaction.options.getUser('user') || interaction.user;
      const profile = interaction.client.stats.get(user.id);
      if (!profile) {
        return interaction.reply({
          content: `No stats yet for **${user.tag}**. Play some games or use \`/stats record\`.`,
          ephemeral: true,
        });
      }

      const byGameLines = Object.entries(profile.byGame)
        .map(([game, g]) => `• **${game}** — ${g.played} played, ${g.wins} wins`)
        .join('\n') || '_No per-game breakdown._';

      const embed = new EmbedBuilder()
        .setColor(0x3498db)
        .setTitle(`${user.username}'s stats`)
        .addFields(
          { name: 'Games played', value: String(profile.gamesPlayed), inline: true },
          { name: 'Wins', value: String(profile.wins), inline: true },
          { name: 'Win rate', value: `${winRate(profile)}%`, inline: true },
          { name: 'By game', value: byGameLines },
        )
        .setThumbnail(user.displayAvatarURL())
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    if (sub === 'record') {
      const game = interaction.options.getString('game', true);
      const won = interaction.options.getBoolean('won', true);
      const profile = interaction.client.stats.record(interaction.user.id, { game, won });
      return interaction.reply({
        content: `Recorded a **${won ? 'win' : 'loss'}** in **${game}**. Overall: ${profile.wins}W / ${profile.losses}L (${profile.gamesPlayed} played).`,
        ephemeral: true,
      });
    }
  },
};
