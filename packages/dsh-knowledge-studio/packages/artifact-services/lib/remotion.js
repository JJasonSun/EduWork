/** Shared rendering backend for structured templates and editable projects. */
let bundleTail = Promise.resolve()

function serializeBundle(task) {
  const run = bundleTail.then(task, task)
  bundleTail = run.then(() => undefined, () => undefined)
  return run
}

export async function prepareComposition({entryPoint, outDir, publicDir, rootDir, inputProps, id, runtime, enableCaching=true, onProgress=()=>{}}) {
  const serveUrl = await serializeBundle(async () => {
    const previousCwd = process.cwd()
    const previousEsbuild = process.env.ESBUILD_BINARY_PATH
    const setEsbuild = Boolean(runtime?.esbuildBinaryPath && previousEsbuild === undefined)
    if (setEsbuild) process.env.ESBUILD_BINARY_PATH = runtime.esbuildBinaryPath
    try {
      // Load @remotion/bundler after ESBUILD_BINARY_PATH is set because esbuild
      // caches the override at initial module evaluation.
      const bundler = runtime?.managedRequire ? runtime.managedRequire('@remotion/bundler') : await import('@remotion/bundler')
      return await bundler.bundle({entryPoint,enableCaching,...(outDir?{outDir}:{}),...(publicDir?{publicDir}:{}),...(rootDir?{rootDir}:{}),onProgress:percent=>onProgress('bundle',percent),
        ...(runtime?.nodeModules?{webpackOverride:configuration=>({...configuration,
          resolve:{...configuration.resolve,modules:[runtime.nodeModules],symlinks:false},
          resolveLoader:{...configuration.resolveLoader,modules:[runtime.nodeModules],symlinks:false}})}:{})})
    } finally {
      if (setEsbuild) delete process.env.ESBUILD_BINARY_PATH
      if (process.cwd() !== previousCwd) {
        try { process.chdir(previousCwd) } catch { /* Best-effort restore if previous cwd vanished. */ }
      }
    }
  })
  const renderer = runtime?.managedRequire ? runtime.managedRequire('@remotion/renderer') : await import('@remotion/renderer')
  const binaries = runtime?.binariesDirectory ? {binariesDirectory: runtime.binariesDirectory} : {}
  const composition = await renderer.selectComposition({serveUrl,id,inputProps,...(runtime?.browserExecutable?{browserExecutable:runtime.browserExecutable}: {}),...binaries})
  return {renderer,serveUrl,composition,inputProps,...(runtime?.browserExecutable?{browserExecutable:runtime.browserExecutable}:{}),...binaries}
}

export async function renderComposition(prepared,{output,format='mp4',signal,onProgress=()=>{},concurrency=2}) {
  signal?.throwIfAborted()
  const {renderer,...options}=prepared
  const {cancelSignal,cancel}=renderer.makeCancelSignal()
  const abort=()=>cancel();signal?.addEventListener('abort',abort,{once:true})
  try {
    if(signal?.aborted)cancel()
    await renderer.renderMedia({...options,outputLocation:output,codec:format==='wav'?'wav':'h264',
      ...(format==='mp4'?{audioCodec:'aac'}:{}),concurrency,cancelSignal,onProgress:({progress})=>onProgress('render',progress*100)})
  } finally {signal?.removeEventListener('abort',abort)}
}

export async function renderFrame(prepared,{output,frame}) {
  const {renderer,...options}=prepared
  await renderer.renderStill({...options,output,frame,imageFormat:'png'})
}
