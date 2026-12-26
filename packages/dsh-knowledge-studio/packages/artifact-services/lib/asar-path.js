const INNERMOST_ASAR_ROOT = /([\\/])app\.asar(\.unpacked)?(?=[\\/](?:dsh(?:[\\/]|$)|node_modules[\\/]))(?!.*[\\/]app\.asar(?:\.unpacked)?(?=[\\/](?:dsh(?:[\\/]|$)|node_modules[\\/])))/u

/** Map an archive-internal path under `app.asar` to its sibling `app.asar.unpacked` file. */
export function asarUnpackedPath(filePath) {
  if (typeof filePath !== 'string' || !filePath) return filePath
  return filePath.replace(INNERMOST_ASAR_ROOT, (match, sep, unpacked) => (unpacked ? match : `${sep}app.asar.unpacked`))
}
