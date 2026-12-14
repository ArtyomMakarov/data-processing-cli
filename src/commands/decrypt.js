import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import crypto from 'node:crypto';
import { pathResolver } from '../utils/pathResolver.js';
import { stat } from 'node:fs/promises';

const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const HEADER_LENGTH = SALT_LENGTH + IV_LENGTH;

const readRange = async (path, start, end) => {
  const chunks = [];

  for await (const chunk of createReadStream(path, { start, end })) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
};

export const decrypt = async (inputFile, outputFile, password) => {
  const inputPath = pathResolver(inputFile);
  const outputPath = pathResolver(outputFile);
  const algorithm = 'aes-256-gcm';
  const { size } = await stat(pathResolver(inputFile));

  const header = await readRange(inputPath, 0, 27);
  const authTag = await readRange(inputPath, size - TAG_LENGTH, size - 1);

  const salt = header.subarray(0, SALT_LENGTH);
  const iv = header.subarray(SALT_LENGTH, HEADER_LENGTH);
  const key = crypto.scryptSync(password, salt, 32);

  const decipher = crypto.createDecipheriv(algorithm, key, iv, { authTagLength: 16 });
  decipher.setAuthTag(authTag);

  await pipeline(
    createReadStream(inputPath, { start: 28, end: size - 17 }),
    decipher,
    createWriteStream(outputPath),
  );
};
