'use strict';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');

function buildEmbed(post) {
  const spots = `${post.members.length}/${post.slots}`;
  const memberList = post.members.map((id) => `<@${id}>`).join(', ') || 'None';
  return new EmbedBuilder()
    .setColor(post.open ? 0x2ecc71 : 0x95a5a6)
    .setTitle(`Looking for group — ${post.game}`)
    .setDescription(
      [
        post.role ? `**Looking for:** ${post.role}` : null,
        `**Host:** <@${post.hostId}>`,
        `**Party:** ${spots}`,
        `**Members:** ${memberList}`,
        post.open ? '_Click Join to hop in._' : '_This LFG is closed._',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .setFooter({ text: `ID: ${post.id}` })
    .setTimestamp();
}

function buildRow(postId, disabled = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`lfg:join:${postId}`)
      .setLabel('Join')
      .setStyle(ButtonStyle.Success)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId(`lfg:leave:${postId}`)
      .setLabel('Leave')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId(`lfg:close:${postId}`)
      .setLabel('Close')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(disabled),
  );
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lfg')
    .setDescription('Post a looking-for-group party')
    .addStringOption((o) => o.setName('game').setDescription('Game name').setRequired(true))
    .addIntegerOption((o) =>
      o.setName('slots').setDescription('Total party size including you').setRequired(true).setMinValue(2).setMaxValue(20),
    )
    .addStringOption((o) => o.setName('role').setDescription('Role or rank you need (e.g. Tank, Gold+)')),

  buildEmbed,
  buildRow,

  async execute(interaction) {
    const game = interaction.options.getString('game', true);
    const slots = interaction.options.getInteger('slots', true);
    const role = interaction.options.getString('role');
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    await interaction.deferReply();

    const draft = {
      id,
      hostId: interaction.user.id,
      game,
      role,
      slots,
      members: [interaction.user.id],
      open: true,
    };

    const msg = await interaction.editReply({
      embeds: [buildEmbed(draft)],
      components: [buildRow(id)],
    });

    interaction.client.lfg.create({
      id,
      channelId: interaction.channelId,
      messageId: msg.id,
      guildId: interaction.guildId,
      hostId: interaction.user.id,
      game,
      role,
      slots,
    });
  },
};
