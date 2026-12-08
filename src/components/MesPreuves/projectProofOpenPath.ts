/** BE open_path `/projects/:id/proof` → route FE `/proof/project/:id`. */
export function resolveProjectProofOpenPath(openPath: string): string {
  const m = openPath.match(/^\/projects\/(\d+)\/proof\/?$/);
  if (m) return `/proof/project/${m[1]}`;
  if (openPath.startsWith('/proof/')) return openPath;
  return openPath;
}
