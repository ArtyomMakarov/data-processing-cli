import { up, cd, ls } from './navigation.js';
import { argsParser } from './utils/argsParser.js';
import {
  csvToJson,
  jsonToCsv,
  count,
  hash,
  hashCompare,
  encrypt,
  decrypt,
} from './commands/index.js';
import { pathResolver } from './utils/pathResolver.js';

export const repl = (rl, workingDirectory) => {
  rl.on('line', async (line) => {
    const [command, ...rest] = line.trim().split(/\s+/);
    const args = argsParser(rest);

    try {
      switch (command) {
        case 'up':
          up(workingDirectory);
          break;

        case 'cd':
          cd(rest[0]);
          break;

        case 'ls':
          await ls();
          break;

        case 'csv-to-json':
          if (!args.input || !args.output) {
            console.log('Usage: csv-to-json --input <file.csv> --output <file.json>\n> ');
          } else {
            await csvToJson(pathResolver(args.input), pathResolver(args.output));
            console.log('Conversion completed successfully.\n> ');
          }
          break;

        case 'json-to-csv':
          if (!args.input || !args.output) {
            console.log('Usage: json-to-csv --input <file.json> --output <file.csv>\n> ');
          } else {
            await jsonToCsv(pathResolver(args.input), pathResolver(args.output));
            console.log('Conversion completed successfully.\n> ');
          }
          break;

        case 'count':
          if (!args.input) {
            console.log('Usage: count --input <file>\n> ');
          } else {
            await count(pathResolver(args.input));
            console.log('Count completed successfully.\n> ');
          }
          break;

        case 'hash':
          if (!args.input) {
            console.log('Usage: hash --input <file> [--algorithm sha256|md5|sha512] [--save]\n> ');
          } else {
            await hash(pathResolver(args.input), args.algorithm, args.save);
            console.log('Hashing completed successfully.\n> ');
          }
          break;

        case 'hash-compare':
          if (!args.input || !args.hash) {
            console.log(
              'Usage: hash-compare --input <file1> --hash <file2> --algorithm sha256|md5|sha512\n> ',
            );
          } else {
            await hashCompare(pathResolver(args.input), pathResolver(args.hash), args.algorithm);
            console.log('Hash comparison completed successfully.\n> ');
          }
          break;

        case 'encrypt':
          if (!args.input || !args.output || !args.password) {
            console.log('Usage: encrypt --input <file> --output <file> --password <password>\n> ');
          } else {
            await encrypt(pathResolver(args.input), pathResolver(args.output), args.password);
            console.log('File encrypted successfully.\n> ');
          }
          break;

        case 'decrypt':
          if (!args.input || !args.output || !args.password) {
            console.log('Usage: decrypt --input <file> --output <file> --password <password>\n> ');
          } else {
            await decrypt(pathResolver(args.input), pathResolver(args.output), args.password);
            console.log('File decrypted successfully.\n> ');
          }
          break;

        case 'exit':
          console.log('Thank you for using Data Processing CLI!');
          rl.close();
          break;

        default:
          console.log(`Invalid input: ${command}\n> `);
      }
    } catch (error) {
      console.error(`Operation failed: ${error.message}\n> `);
    }
  });

  rl.on('SIGINT', () => {
    console.log('Thank you for using Data Processing CLI!');
    rl.close();
  });
};
