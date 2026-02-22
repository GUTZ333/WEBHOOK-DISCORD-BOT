import { Client, GatewayIntentBits } from 'discord.js';
import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

// Carregar variáveis de ambiente
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// DEBUG: verificar se as variáveis foram carregadas
console.log('=== VERIFICANDO CONFIGURAÇÕES ===');
console.log('DISCORD_TOKEN:', process.env.DISCORD_TOKEN ? '✅ Carregado' : '❌ FALTANDO');
console.log('WEBHOOK_N8N:', process.env.WEBHOOK_N8N ? '✅ Carregado' : '❌ FALTANDO');
console.log('CHANNEL_DEV_ID:', process.env.CHANNEL_DEV_ID ? '✅ Carregado' : '❌ FALTANDO');
console.log('=================================');

const client = new Client({ 
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ] 
});

// Quando o bot estiver pronto
client.once('ready', () => {
  console.log(`✅ Bot logado como: ${client.user?.tag}`);
  console.log(`📢 Monitorando canal: ${process.env.CHANNEL_DEV_ID}`);
});

// Quando receber uma mensagem
client.on('messageCreate', async (message) => {
  // Ignorar mensagens do próprio bot
  if (message.author.bot) return;
  
  // Verificar se é no canal DEV
  if (message.channelId === process.env.CHANNEL_DEV_ID) {
    console.log(`📨 Mensagem recebida: ${message.content}`);
    console.log(`👤 Autor: ${message.author.username}`);
    
    try {
      // Enviar para o n8n
      const response = await axios.post(process.env.WEBHOOK_N8N!, {
        content: message.content,
        author: message.author.username,
        userId: message.author.id,
        channelId: message.channelId,
        messageId: message.id
      });
      
      console.log('✅ Mensagem enviada para o n8n com sucesso!');
      console.log('Resposta do n8n:', response.status);
      
    } catch (error) {
      console.error('❌ Erro ao enviar para n8n:');
      if (axios.isAxiosError(error)) {
        console.error('Status:', error.response?.status);
        console.error('Mensagem:', error.response?.data || error.message);
      } else {
        console.error(error);
      }
    }
  }
});

// Login do bot
client.login(process.env.DISCORD_TOKEN)
  .then(() => console.log('🔄 Tentando fazer login...'))
  .catch(error => {
    console.error('❌ Erro no login:');
    console.error(error);
  });