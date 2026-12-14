import { pipeline } from 'stream/promises';
import { Transform } from 'stream';
import { createReadStream, createWriteStream } from 'fs';
import { pathResolver } from '../utils/pathResolver.js';

class TransformStream extends Transform {
  constructor(options = {}) {
    super(options);
    this.bufferedData = '';
  }

  _transform(chunk, enc, callback) {
    this.bufferedData += chunk;
    callback();
  }

  _flush(callback) {
    const jsonData = JSON.parse(this.bufferedData);
    const csvData = this.convertJsonToCsv(jsonData);

    this.push(csvData);
    callback();
  }

  convertJsonToCsv(jsonData) {
    if (!Array.isArray(jsonData)) {
      throw new Error('Input JSON must be an array of objects');
    }

    const headers = Object.keys(jsonData[0]);
    const csvRows = [headers.join(',')];

    jsonData.forEach((obj) => {
      const row = headers.map((header) => obj[header]).join(',');
      csvRows.push(row);
    });

    return csvRows.join('\n');
  }
}

export const jsonToCsv = async (inputFile, outputFile) => {
  await pipeline(
    createReadStream(pathResolver(inputFile), { encoding: 'utf8' }),
    new TransformStream(),
    createWriteStream(pathResolver(outputFile)),
  );
};
