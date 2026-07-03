const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing song'),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply('There is nothing playing!');

    const song = queue.songs[0];
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle('Now Playing')
      .setDescription(`**${song.name}**`)
      .addFields(
        { name: 'Duration', value: song.formattedDuration, inline: true },
        { name: 'Views', value: song.views?.toLocaleString() || 'N/A', inline: true },
        { name: 'Requested by', value: `${song.user}`, inline: true }
      )
      .setThumbnail(song.thumbnail);

    await interaction.reply({ embeds: [embed] });
  },
};
