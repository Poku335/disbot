const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Skip the current song'),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply('There is nothing playing!');

    const song = queue.songs[0];
    await queue.skip();
    await interaction.reply(`Skipped **${song.name}**!`);
  },
};
