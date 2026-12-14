import { open, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import { Worker } from 'node:worker_threads';
import { pathResolver } from '../utils/pathResolver.js';

const WORKER_URL = new URL('../workers/logWorker.js', import.meta.url);
const TOP_PATHS_LIMIT = 10;
const NEWLINE = 0x0a;

const findNextLineStart = async (fileHandle, position, size) => {
  const buffer = Buffer.alloc(64 * 1024);
  let current = position;

  while (current < size) {
    const { bytesRead } = await fileHandle.read(buffer, 0, buffer.length, current);
    if (bytesRead === 0) break;

    const index = buffer.subarray(0, bytesRead).indexOf(NEWLINE);
    if (index !== -1) return current + index + 1;

    current += bytesRead;
  }

  return size;
};

const getLineAlignedRanges = async (filePath, size, count) => {
  const chunkSize = Math.ceil(size / count);
  const boundaries = [0];
  const fileHandle = await open(filePath, 'r');

  try {
    for (let i = 1; i < count; i++) {
      const rawBoundary = i * chunkSize;
      if (rawBoundary >= size) break;

      boundaries.push(await findNextLineStart(fileHandle, rawBoundary - 1, size));
    }
  } finally {
    await fileHandle.close();
  }

  boundaries.push(size);

  const ranges = [];

  for (let i = 0; i < boundaries.length - 1; i++) {
    const start = boundaries[i];
    const end = boundaries[i + 1] - 1;

    if (start <= end) ranges.push({ start, end });
  }

  return ranges;
};

const runWorker = (workerData) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_URL, { workerData });

    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => {
      reject(new Error(`Worker exited with code ${code} before sending results`));
    });
  });

const addCounts = (target, source) => {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] ?? 0) + value;
  }
};

const mergeStats = (partials) => {
  const merged = {
    total: 0,
    levels: {},
    status: { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 },
    paths: {},
    responseTimeSum: 0,
  };

  for (const partial of partials) {
    merged.total += partial.total;
    merged.responseTimeSum += partial.responseTimeSum;
    addCounts(merged.levels, partial.levels);
    addCounts(merged.status, partial.status);
    addCounts(merged.paths, partial.paths);
  }

  const topPaths = Object.entries(merged.paths)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_PATHS_LIMIT);

  const avgResponseTimeMs =
    merged.total > 0 ? Math.round((merged.responseTimeSum / merged.total) * 100) / 100 : 0;

  return {
    total: merged.total,
    levels: merged.levels,
    status: merged.status,
    topPaths,
    avgResponseTimeMs,
  };
};

export const logStats = async (inputFile, outputFile) => {
  const inputPath = pathResolver(inputFile);
  const outputPath = pathResolver(outputFile);

  const { size } = await stat(inputPath);
  const cpuCount = os.availableParallelism();

  const ranges = await getLineAlignedRanges(inputPath, size, cpuCount);

  const partials = await Promise.all(
    ranges.map(({ start, end }) => runWorker({ filePath: inputPath, start, end })),
  );

  const result = mergeStats(partials);

  await writeFile(outputPath, JSON.stringify(result, null, 2));
};
