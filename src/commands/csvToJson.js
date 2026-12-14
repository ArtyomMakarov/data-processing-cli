import { pipeline } from 'stream/promises';
import { Transform } from 'stream';
import { createReadStream, createWriteStream } from 'fs';
import { pathResolver } from '../utils/pathResolver.js';

class TransformStream extends Transform {
  constructor(options = {}) {
    super(options);

    this.headers = null;
    this.endOfPreviousChunk = '';
    this.isFirstObject = true;
  }

  _transform(chunk, enc, callback) {
    const lines = (this.endOfPreviousChunk + chunk.toString()).split('\n');

    this.endOfPreviousChunk = lines.pop();

    for (const line of lines) {
      this.processLine(line);
    }

    callback();
  }

  _flush(callback) {
    if (this.endOfPreviousChunk) {
      this.processLine(this.endOfPreviousChunk);
    }

    this.push(this.isFirstObject ? '[]' : '\n]');
    callback();
  }

  processLine(rawLine) {
    const line = rawLine.replace(/\r$/, '');

    if (!line) return;

    if (!this.headers) {
      this.headers = line.split(',');
      return;
    }

    const prefix = this.isFirstObject ? '[\n' : ',\n';
    this.push(prefix + JSON.stringify(this.createObjectFromLine(line), null, 2));
    this.isFirstObject = false;
  }

  createObjectFromLine(line) {
    const values = line.split(',');
    const jsonObject = {};

    this.headers.forEach((header, index) => {
      jsonObject[header] = values[index];
    });

    return jsonObject;
  }
}

export const csvToJson = async (inputFile, outputFile) => {
  await pipeline(
    createReadStream(pathResolver(inputFile), { encoding: 'utf8' }),
    new TransformStream(),
    createWriteStream(pathResolver(outputFile)),
  );
};
