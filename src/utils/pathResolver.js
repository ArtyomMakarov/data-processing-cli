import path from 'path';

export const pathResolver = (targetPath) => {
  if (!targetPath) {
    return process.cwd();
  }

  if (path.isAbsolute(targetPath)) {
    return targetPath;
  }

  return path.resolve(process.cwd(), targetPath);
};
