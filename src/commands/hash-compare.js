import { readFile } from 'fs/promises';
import { createReadStream } from 'fs';
import { createHash } from 'crypto';
import { pathResolver } from '../utils/pathResolver.js';

export const hashCompare = async (file1, file2, algorithm = 'sha256') => {
  const stream1 = createReadStream(pathResolver(file1), { encoding: 'utf8' });
  const fileContent = await readFile(pathResolver(file2), { encoding: 'utf8' });

  const hash = createHash(algorithm);
  const expectedHash = fileContent.trim().split(':').pop().toLowerCase();

  for await (const chunk of stream1) {
    hash.update(chunk, 'utf8');
  }

  const actualHash = hash.digest('hex').toLowerCase();

  console.log(actualHash === expectedHash ? 'OK' : 'MISMATCH');
};
