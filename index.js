const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");

const bot = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const conversations = new Map();

bot.once("ready", () => {
  console.log(`Nexus AI đã online: ${bot.user.tag}`);
});

bot.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (!message.mentions.has(bot.user)) return;

  const prompt = message.content
    .replace(/<@!?\d+>/g, "")
    .trim();

  if (!prompt) return message.reply("Gọi t có chuyện gì? 😎");

  const key = `${message.guildId}-${message.author.id}`;
  const history = conversations.get(key) || [];

  try {
    await message.channel.sendTyping();

    const response = await ai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Bạn là Nexus AI, một chatbot Discord nói tiếng Việt, vui vẻ, hài hước, thân thiện và cà khịa nhẹ đúng lúc. Trả lời tự nhiên, dễ hiểu."
        },
        ...history,
        { role: "user", content: prompt }
      ]
    });

    const answer = response.choices[0].message.content;

    history.push(
      { role: "user", content: prompt },
      { role: "assistant", content: answer }
    );

    conversations.set(key, history.slice(-20));

    await message.reply(answer.slice(0, 1900));

  } catch (error) {
    console.error(error);
    await message.reply("T đang gặp lỗi, thử lại sau nhé 💀");
  }
});

bot.login(process.env.DISCORD_TOKEN);
