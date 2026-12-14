import { Worker } from 'node:worker_threads';

const WORKER_URL = new URL('./workers/worker.js', import.meta.url);

export const calculateArr = async (arr) => {
  const sum = await new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_URL, { workerData: arr });

    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker exited with code ${code} before sending results`));
      }
    });
  });

  console.log('Result is:', sum);
  return sum;
};

calculateArr([4, 5, 6, 7, 23]);
