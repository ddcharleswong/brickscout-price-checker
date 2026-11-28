import { lstatSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';

export function assertRealNodeModules(cwd) {
  const checkout = realpathSync(cwd);
  const nodeModules = join(checkout, 'node_modules');
  const stat = lstatSync(nodeModules, { throwIfNoEntry: false });

  // lstat identifies a symlink even when its target is inside the checkout.
  if (stat?.isDirectory() && !stat.isSymbolicLink()) {
    const location = relative(checkout, realpathSync(nodeModules));
    if (location && location !== '..' && !location.startsWith(`..${sep}`) && !isAbsolute(location)) return;
  }

  throw new Error('Hostinger snapshots must be refreshed from a clean checkout with a real node_modules created by `npm ci`. See scripts/hostinger-fallback/README.md.');
}
