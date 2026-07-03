const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Show the current queue'),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply('There is nothing playing!');

    const desc = queue.songs
      .map((song, i) => `${i === 0 ? '**Now Playing:**' : `${i}.`} ${song.name} - \`${song.formattedDuration}\``)
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle('Song Queue')
      .setDescription(desc.length > 4096 ? desc.slice(0, 4090) + '...' : desc)
      .setFooter({ text: `${queue.songs.length} song(s) in queue` });

    await interaction.reply({ embeds: [embed] });
  },
};
