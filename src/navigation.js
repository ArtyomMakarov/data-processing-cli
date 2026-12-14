import { readdir } from 'fs/promises';

export const cd = (targetPath) => {
  try {
    process.chdir(targetPath || '.');
    console.log(`You are currently in ${process.cwd()}\n> `);
  } catch (err) {
    console.error(err);
    console.log(`Operation failed\n> `);
  }
};

export const up = (rootDirectory) => {
  if (process.cwd() === rootDirectory) {
    console.log(`You are already in the root directory: ${rootDirectory}\n> `);
  } else {
    process.chdir('..');
    console.log(`You are currently in ${process.cwd()}\n> `);
  }
};

export const ls = async () => {
  const entries = await readdir(process.cwd(), { withFileTypes: true });

  const byName = (a, b) => a.name.localeCompare(b.name);
  const dirs = entries.filter((entry) => entry.isDirectory()).sort(byName);
  const files = entries.filter((entry) => entry.isFile()).sort(byName);

  dirs.forEach((dir) => console.log(`\x1b[34m${dir.name}\x1b[0m folder`));
  files.forEach((file) => console.log(`${file.name} file`));

  console.log(`\n> `);
};
