const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song from YouTube')
    .addStringOption(option =>
      option.setName('query')
        .setDescription('Song name or URL')
        .setRequired(true)
    ),
  async execute(interaction, client) {
    await interaction.deferReply();

    const query = interaction.options.getString('query');
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return interaction.editReply('You need to be in a voice channel to play music!');
    }

    try {
      await client.distube.play(voiceChannel, query, {
        member: interaction.member,
        textChannel: interaction.channel,
      });

      const embed = new EmbedBuilder()
        .setColor(0x0099ff)
        .setDescription(`Searching for **${query}**...`);

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      const msg = error?.message ? error.message.slice(0, 200) : String(error);
      await interaction.editReply(`Error: ${msg}`);
    }
  },
};
