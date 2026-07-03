const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { DisTube } = require('distube');
const { SpotifyPlugin } = require('@distube/spotify');
const { SoundCloudPlugin } = require('@distube/soundcloud');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

const distube = new DisTube(client, {
  nsfw: true,
  ffmpeg: {
    path: 'C:\\Users\\Kamibtood\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1.2-full_build\\bin\\ffmpeg.exe',
  },
  plugins: [new SpotifyPlugin(), new SoundCloudPlugin(), new YtDlpPlugin()],
});

client.distube = distube;

const commandsPath = path.join(__dirname, 'src', 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
  for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
    }
  }
}

client.once('clientReady', () => {
  console.log(`${client.user.tag} is online!`);
  client.user.setActivity('/play | Music Bot', { type: 3 });
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, client);
  } catch (error) {
    console.error(error);
    await interaction.reply({
      content: 'เกิดข้อผิดพลาดในการรันคำสั่งนี้!',
      ephemeral: true,
    });
  }
});

const statusMessages = [
  'Now Playing: **{song}**',
  'Requested by: {user}',
];

distube
  .on('playSong', (queue, song) => {
    queue.textChannel?.send(
      statusMessages[0].replace('{song}', song.name) +
      '\n' +
      statusMessages[1].replace('{user}', song.user)
    );
  })
  .on('addSong', (queue, song) => {
    queue.textChannel?.send(
      `เพิ่มเพลง **${song.name}** เข้าคิวแล้ว!`
    );
  })
  .on('addList', (queue, playlist) => {
    queue.textChannel?.send(
      `เพิ่มเพลง \`${playlist.name}\` playlist (${playlist.songs.length} songs) เข้าคิวแล้ว!`
    );
  })
  .on('error', (error, queue, song) => {
    console.error('DisTube Error:', error);
    const msg = error?.message ? error.message.slice(0, 200) : String(error);
    queue?.textChannel?.send(`เกิดข้อผิดพลาด: ${msg}`);
  })
  .on('finish', queue => {
    queue.textChannel?.send('หมดคิวแล้ว');
  })
  .on('disconnect', queue => {
    queue.textChannel?.send('ออกจากห้องแชทเสียงแล้ว');
  })
  .on('empty', queue => {
    queue.textChannel?.send('ห้องว่างแล้ว');
  });

client.login(process.env.DISCORD_BOT_TOKEN);
