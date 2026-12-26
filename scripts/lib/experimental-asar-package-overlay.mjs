// FORK-ONLY EXPERIMENT HELPER — NEVER MERGE TO ECNU/EduWork.
// Overlays uncommitted/pre-publish local `@eduwork/dsh-artifact-services` and
// compiled `@eduwork/dsh-verymath` ASAR-adapted files into an isolated installed
// candidate copy between `finalizeWindowsPlugins` and `packWindowsProductAsar`,
// recording exact before/after SHA-256 digests and verifying zero stray changes.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'

const ARTIFACT_SERVICES_FILES = Object.freeze([
  'lib/asar-path.js',
  'lib/media.js',
  'lib/music.js',
  'lib/office-preview.js',
  'lib/office.js',
  'lib/official-office.js',
  'lib/remotion.js',
  'lib/runtime.js',
  'lib/speech.js',
  'lib/video-runner.js',
])

const VERYMATH_FILES = Object.freeze([
  'lib/core/index.js',
  'lib/core/paths.js',
  'lib/core/skills.js',
  'lib/tool/index.js',
])

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

async function listRelativeFiles(root, prefix = '', out = []) {
  const entries = (await readdir(root, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    const abs = join(root, entry.name)
    if (entry.isDirectory()) await listRelativeFiles(abs, rel, out)
    else if (entry.isFile()) out.push(rel)
  }
  return out
}

export async function applyExperimentalAsarPackageOverlay({
  product,
  repoRoot,
  verymathBuildDir,
  sourceCommit = 'unknown',
}) {
  const dRoot = join(resolve(product), 'd')
  const artifactDstPkg = join(dRoot, 'node_modules/@eduwork/dsh-artifact-services')
  const verymathDstPkg = join(dRoot, 'node_modules/@eduwork/dsh-verymath')
  const artifactSrcPkg = join(resolve(repoRoot), 'packages/dsh-knowledge-studio/packages/artifact-services')
  const verymathSrcPkg = resolve(verymathBuildDir)

  if (!existsSync(join(artifactDstPkg, 'package.json'))) {
    throw new Error(`Experimental overlay: missing ${artifactDstPkg}`)
  }
  if (!existsSync(join(verymathDstPkg, 'package.json'))) {
    throw new Error(`Experimental overlay: missing ${verymathDstPkg}`)
  }
  const artifactPkgJson = JSON.parse(await readFile(join(artifactDstPkg, 'package.json'), 'utf8'))
  const verymathPkgJson = JSON.parse(await readFile(join(verymathDstPkg, 'package.json'), 'utf8'))

  const plan = [
    ...ARTIFACT_SERVICES_FILES.map(rel => ({
      pkg: '@eduwork/dsh-artifact-services',
      rel: `node_modules/@eduwork/dsh-artifact-services/${rel}`,
      src: join(artifactSrcPkg, rel),
      dst: join(artifactDstPkg, rel),
    })),
    ...VERYMATH_FILES.map(rel => ({
      pkg: '@eduwork/dsh-verymath',
      rel: `node_modules/@eduwork/dsh-verymath/${rel}`,
      src: join(verymathSrcPkg, rel),
      dst: join(verymathDstPkg, rel),
    })),
  ]

  const allowedRel = new Set(plan.map(item => item.rel))
  const beforeTree = new Set(await listRelativeFiles(dRoot))
  const records = []

  for (const item of plan) {
    if (!existsSync(item.src)) {
      throw new Error(`Experimental overlay: source file missing: ${item.src}`)
    }
    const existed = existsSync(item.dst)
    const beforeSHA256 = existed ? sha256(await readFile(item.dst)) : null
    await mkdir(dirname(item.dst), { recursive: true })
    await copyFile(item.src, item.dst)
    const afterSHA256 = sha256(await readFile(item.dst))
    records.push({
      path: item.rel,
      action: existed ? (beforeSHA256 === afterSHA256 ? 'unchanged' : 'modified') : 'added',
      beforeSHA256,
      afterSHA256,
    })
  }

  const afterTree = new Set(await listRelativeFiles(dRoot))
  for (const rel of afterTree) {
    if (!beforeTree.has(rel) && !allowedRel.has(rel)) {
      throw new Error(`Experimental overlay: unexpected added file outside allowlist: ${rel}`)
    }
  }
  for (const rel of beforeTree) {
    if (!afterTree.has(rel)) {
      throw new Error(`Experimental overlay: unexpected removed file: ${rel}`)
    }
  }

  return {
    kind: 'fork-only-prepublish-overlay',
    sourceCommit,
    packages: {
      '@eduwork/dsh-artifact-services': artifactPkgJson.version,
      '@eduwork/dsh-verymath': verymathPkgJson.version,
    },
    files: records,
  }
}
