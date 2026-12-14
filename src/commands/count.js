import { createReadStream } from 'fs';
import { pathResolver } from '../utils/pathResolver.js';

export const count = async (inputFile) => {
  const stream = createReadStream(pathResolver(inputFile), { encoding: 'utf8' });

  let lines = 0;
  let words = 0;
  let characters = 0;
  let prevEndedInWord = false;

  for await (const chunk of stream) {
    lines += (chunk.match(/\n/g) || []).length;

    words += chunk.split(/\s+/).filter(Boolean).length;

    if (prevEndedInWord && /^\S/.test(chunk)) {
      words -= 1;
    }

    prevEndedInWord = /\S$/.test(chunk);

    characters += chunk.length;
  }

  console.log(`Lines: ${lines}`);
  console.log(`Words: ${words}`);
  console.log(`Characters: ${characters}`);
};
