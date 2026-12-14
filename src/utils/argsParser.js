import { parseArgs } from 'node:util';

export const argsParser = (args = []) => {
  const { values } = parseArgs({
    args,
    options: {
      input: { type: 'string' },
      output: { type: 'string' },
      algorithm: { type: 'string' },
      hash: { type: 'string' },
      save: { type: 'boolean' },
      password: { type: 'string' },
    },
    strict: false,
  });

  return values;
};
