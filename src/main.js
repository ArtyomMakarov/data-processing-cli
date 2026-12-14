import { repl } from './repl.js';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const main = () => {
  const rl = readline.createInterface({ input, output });
  const workingDirectory = process.cwd();

  output.write(`Welcome to the Data Processing CLI!\nYou are currently in ${workingDirectory}\n> `);

  repl(rl, workingDirectory);
};

main();
