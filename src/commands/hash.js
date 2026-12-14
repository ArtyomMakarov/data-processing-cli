import { createReadStream } from 'fs';
import { createHash } from 'crypto';
import { pathResolver } from '../utils/pathResolver.js';
import { writeFile } from 'fs/promises';

export const hash = async (inputFile, algorithm = 'sha256', isSave = false) => {
  const stream = createReadStream(pathResolver(inputFile));
  const hash = createHash(algorithm);

  for await (const chunk of stream) {
    hash.update(chunk, 'utf8');
  }

  const result = algorithm.toLowerCase() + ':' + hash.digest('hex');
  console.log(result);

  if (isSave) {
    const outputFile = `${inputFile}.${algorithm.toLowerCase()}`;
    await writeFile(pathResolver(outputFile), result, 'utf8');
    console.log(`Hash saved to ${outputFile}`);
  }
};
