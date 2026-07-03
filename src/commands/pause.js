const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pause the current song'),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply('There is nothing playing!');

    if (queue.paused) return interaction.reply('Already paused!');

    queue.pause();
    await interaction.reply('Paused!');
  },
};
