import { Bot, InputFile } from 'grammy';

/**
 * Telegram bot token used for Bot API calls.
 */
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
/**
 * Target chat/channel identifier where files are uploaded.
 */
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!TELEGRAM_BOT_TOKEN) {
  throw new Error('Please define the TELEGRAM_BOT_TOKEN environment variable');
}

const bot = new Bot(TELEGRAM_BOT_TOKEN);

/**
 * Upload a file to Telegram and return the file_id and message_id
 *
 * @param buffer - Buffer of the file content.
 * @param filename - Original filename.
 * @param mimeType - Mime type of the file.
 * @returns Uploaded file details returned by Telegram.
 */
export async function uploadToTelegram(buffer: Buffer, filename: string, mimeType: string) {
  if (!TELEGRAM_CHAT_ID) {
    throw new Error('Please define the TELEGRAM_CHAT_ID environment variable');
  }

  const message = await bot.api.sendDocument(
    TELEGRAM_CHAT_ID,
    new InputFile(buffer, filename),
    {
      caption: `Vectra File: ${filename}`,
      parse_mode: 'HTML',
    }
  );

  // Telegram might return the file in different fields depending on how it's processed
  const msg = message as any;
  const fileId = msg.document?.file_id || 
                 msg.video?.file_id || 
                 msg.audio?.file_id || 
                 msg.photo?.[msg.photo.length - 1]?.file_id ||
                 msg.animation?.file_id ||
                 msg.voice?.file_id;

  if (!fileId) {
    console.error('Telegram Upload Error - Full Response:', JSON.stringify(message, null, 2));
    throw new Error(`Failed to get file_id from Telegram response for ${filename}`);
  }

  return {
    file_id: fileId,
    message_id: message.message_id,
    chat_id: TELEGRAM_CHAT_ID,
  };
}

/**
 * Get the direct download URL for a file from Telegram
 *
 * @param fileId - Telegram file_id.
 * @returns Direct download URL for the stored file.
 */
export async function getTelegramDownloadUrl(fileId: string) {
  const file = await bot.api.getFile(fileId);
  return `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${file.file_path}`;
}

export default bot;
