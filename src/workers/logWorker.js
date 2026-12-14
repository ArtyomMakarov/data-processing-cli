import { parentPort, workerData } from 'node:worker_threads';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

const { filePath, start, end } = workerData;

const stats = {
  total: 0,
  levels: {},
  status: {},
  paths: {},
  responseTimeSum: 0,
};

const increment = (counter, key) => {
  counter[key] = (counter[key] ?? 0) + 1;
};

const lines = createInterface({
  input: createReadStream(filePath, { start, end }),
  crlfDelay: Infinity,
});

for await (const line of lines) {
  const parts = line.trim().split(/\s+/);
  if (parts.length < 7) continue;

  const [, level, , statusCode, responseTime, , ...pathParts] = parts;
  const code = Number(statusCode);
  const time = Number(responseTime);

  if (!Number.isFinite(code) || !Number.isFinite(time)) continue;

  stats.total += 1;
  stats.responseTimeSum += time;
  increment(stats.levels, level);
  increment(stats.status, `${Math.floor(code / 100)}xx`);
  increment(stats.paths, pathParts.join(' '));
}

parentPort.postMessage(stats);
