import { createReadStream, createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import crypto from 'crypto';
import { pathResolver } from '../utils/pathResolver.js';
import { finished } from 'stream/promises';

export const encrypt = async (inputFile, outputFile, password) => {
  const algorithm = 'aes-256-gcm';
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, 32);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, key, iv, { authTagLength: 16 });
  const writeStream = createWriteStream(pathResolver(outputFile));

  writeStream.write(Buffer.concat([salt, iv]));

  await pipeline(createReadStream(inputFile), cipher, writeStream, { end: false });

  writeStream.end(cipher.getAuthTag());
  await finished(writeStream);
};
