import React from 'react'

const h = React.createElement
const danger = 'var(--dsw-alias-state-error-primary, #a82332)'
const defaultSize = n => n < 1048576 ? Math.ceil(Math.max(0, n || 0) / 1024) + ' KB' : (Math.max(0, n || 0) / 1048576).toFixed(1) + ' MB'

export function SameVersionMigration({ migration, run, locked, button, primary = button, note, row, border = 'var(--dsw-alias-border-l2, #ddd)', secondary = 'var(--dsw-alias-label-secondary, #777)', size = defaultSize, progressBar }) {
  const { state, error, failedOperation, retryDownload, downloadedBytes, totalBytes, cancellable, version } = migration
  const canInstall = state === 'ready' || (state === 'error' && failedOperation === 'install' && !retryDownload)
  const downloading = state === 'downloading'
  const progress = downloading && totalBytes > 0 ? Math.min(100, Math.floor(downloadedBytes / totalBytes * 100)) : undefined
  const expanded = state !== 'available'
  const progressRow = row || { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }
  const actionRow = { display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap' as const, gap: 8, marginTop: 10 }
  return h('div', { 'data-portable-migration': true, style: expanded ? { borderBottom: `1px solid ${border}`, paddingBottom: 12 } : undefined },
    h('div', { 'data-update-row': true, style: expanded ? { borderBottom: 'none' } : undefined },
      h('span', { style: { minWidth: 0 } }, '标准安装版',
        h('p', { style: note }, '自动保留当前数据与设置，后续支持增量更新。')),
      state === 'available' && h('button', { type: 'button', style: button, disabled: locked,
        onClick: () => run('download-portable-migration') }, '切换到标准安装（需重启一次）')),
    downloading && h('div', null,
      progressBar('安装包下载进度', progress),
      h('div', { style: { ...progressRow, marginTop: 6, fontSize: 11, color: secondary, fontVariantNumeric: 'tabular-nums' } },
        h('span', { style: { minWidth: 0, overflowWrap: 'anywhere' } }, version ? `正在下载 ${version} 标准安装器` : '正在下载标准安装器'),
        h('span', { style: { flexShrink: 0 } }, progress !== undefined ? `${size(downloadedBytes)} / ${size(totalBytes)} · ${progress}%` : '后台下载中…')),
      h('p', { style: note }, '下载期间可以继续对话，关闭此面板不影响下载。')),
    (state === 'verifying' || state === 'applying') && h('div', null,
      progressBar(state === 'verifying' ? '安装包校验进度' : '安装准备进度', undefined),
      h('p', { role: 'status', style: { ...note, marginTop: 8 } }, state === 'verifying' ? '正在校验安装包…' : '正在退出并安装…')),
    cancellable && h('div', { style: actionRow },
      h('button', { type: 'button', style: button, onClick: () => run('cancel-portable-migration') }, '取消下载')),
    state === 'ready' && h('div', { style: { marginTop: 10, padding: 11, border: `1px solid ${border}`, borderRadius: 10 } },
      h('p', { role: 'status', style: { margin: 0, fontSize: 12 } }, '已下载并校验，可以继续使用。'),
      h('p', { style: note }, '重启安装前，请先完成正在运行的任务。'),
      h('div', { style: actionRow },
        h('button', { type: 'button', style: primary, disabled: locked, onClick: () => run('install-portable-migration') }, '立即重启更新'))),
    error && h('p', { role: 'alert', style: { ...note, marginTop: 10, color: danger, overflowWrap: 'anywhere' } }, error),
    state === 'error' && h('div', { style: actionRow },
      canInstall
        ? h('button', { type: 'button', style: primary, disabled: locked, onClick: () => run('install-portable-migration') }, '立即重启更新')
        : h('button', { type: 'button', style: button, disabled: locked, onClick: () => run('download-portable-migration') }, '重新下载')))
}
