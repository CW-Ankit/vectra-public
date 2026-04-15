import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { uploadToTelegram } from './telegram';

/**
 * Supported low-resolution variants generated for uploaded videos.
 */
type VideoResolution = '144p' | '360p' | '720p';

/**
 * Transcodes a local video file to a specific resolution.
 *
 * @param inputPath - Absolute path to the source file.
 * @param resolution - Target output resolution.
 * @returns Absolute path to the generated MP4 file.
 */
export async function transcodeVideo(inputPath: string, resolution: VideoResolution): Promise<string> {
  const tempDir = os.tmpdir();
  const outputPath = path.join(tempDir, `transcoded_${resolution}_${Date.now()}.mp4`);

  const sizeMap = {
    '144p': '256x144',
    '360p': '640x360',
    '720p': '1280x720'
  };

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .size(sizeMap[resolution])
      .videoCodec('libx264')
      .audioCodec('aac')
      .format('mp4')
      .on('error', (err) => reject(err))
      .on('end', () => resolve(outputPath))
      .save(outputPath);
  });
}

/**
 * Process video: Generate low-res versions and upload to Telegram
 *
 * @param inputBuffer - Source video bytes.
 * @param filename - Original file name used for generated assets.
 * @returns Telegram file metadata keyed by generated resolution.
 */
export async function processVideoQualities(inputBuffer: Buffer, filename: string) {
  const tempDir = os.tmpdir();
  const inputPath = path.join(tempDir, `input_${Date.now()}.mp4`);
  fs.writeFileSync(inputPath, inputBuffer);

  const results: any = {};
  const resolutions: VideoResolution[] = ['144p', '360p'];

  for (const res of resolutions) {
    try {
      const outputPath = await transcodeVideo(inputPath, res);
      const transcodedBuffer = fs.readFileSync(outputPath);
      const telegramData = await uploadToTelegram(transcodedBuffer, `${res}_${filename}`, 'video/mp4');
      
      results[res] = {
        fileId: telegramData.file_id,
        messageId: telegramData.message_id
      };

      // Cleanup
      fs.unlinkSync(outputPath);
    } catch (error) {
      console.error(`Failed to transcode ${res}:`, error);
    }
  }

  // Cleanup input
  fs.unlinkSync(inputPath);
  return results;
}
