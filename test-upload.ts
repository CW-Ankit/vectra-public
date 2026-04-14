import { uploadToTelegram } from './packages/utils/telegram';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load env from apps/web/.env.local
dotenv.config({ path: path.join(__dirname, 'apps/web/.env.local') });

async function test() {
  try {
    console.log('Starting upload test...');
    const buffer = Buffer.from('Hello Vectra! This is a test file.');
    const result = await uploadToTelegram(buffer, 'test.txt', 'text/plain');
    console.log('Upload successful:', result);
  } catch (error) {
    console.error('Upload failed:', error);
  }
}

test();
