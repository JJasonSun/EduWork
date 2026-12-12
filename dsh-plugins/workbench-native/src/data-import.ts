import React, { useEffect, useState } from 'react'
const h = React.createElement
const accent = 'var(--dsw-alias-state-business-primary, #3575ef)'
const border = 'var(--dsw-alias-border-l2, #ddd)'
const secondary = 'var(--dsw-alias-label-secondary, #777)'
const danger = 'var(--dsw-alias-state-error-primary, #a82332)'
const button = { padding: '8px 12px', border: `1px solid ${border}`, borderRadius: 8, background: 'var(--dsw-alias-bg-layer-1, #fff)', color: 'inherit', cursor: 'pointer', fontSize: 13, whiteSpace: 'nowrap' as const }
const primary = { ...button, background: accent, borderColor: accent, color: '#fff' }
const note = { margin: '8px 0 0', color: secondary, fontSize: 12, lineHeight: 1.55 }

export function DataImportPanel({ service }) {
 const [job,setJob]=useState(null as any),[error,setError]=useState(''),[choosing,setChoosing]=useState(false)
 useEffect(()=>{let active=true,timer;const poll=async()=>{try{const next=await service.status();if(active)setJob(next)}catch(e){if(active)setError(e.message)}finally{if(active)timer=setTimeout(poll,800)}};void poll();return()=>{active=false;clearTimeout(timer)}},[service])
 const start=async()=>{setError('');setChoosing(true);try{const path=await service.pickDirectory();if(path)setJob(await service.preview(path))}catch(e){setError(e.message)}finally{setChoosing(false)}}
 const confirm=async()=>{setError('');setChoosing(true);try{setJob(await service.start(job.id))}catch(e){setError(e.message)}finally{setChoosing(false)}}
 const cancel=async()=>{setError('');try{setJob(await service.cancel())}catch(e){setError(e.message)}}
 const scanning=job?.state==='scanning',running=job?.state==='running',busy=choosing||scanning||running
 const total=scanning?job?.found:job?.total,done=scanning?job?.scanned:job?.completed
 const progress=total>0?Math.min(100,Math.floor((done||0)/total*100)):undefined
 const confirmDisabled=busy||!job?.total
 return h('section',{'data-eduwork-data-import':true,style:{padding:'16px 0',borderBottom:`1px solid ${border}`}},
  h('div',{style:{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:16,flexWrap:'wrap'}},
   h('div',{style:{minWidth:0,flex:'1 1 260px'}},
    h('div',{style:{fontSize:14}},'导入历史数据'),
    h('p',{style:{...note,margin:'4px 0 0'}},'选择旧客户端的程序根目录（包含程序和 data 文件夹）。合并会话及程序目录内的工作区、附件；重复内容跳过，冲突会话保留为副本。请先退出旧客户端。')),
   h('button',{type:'button',disabled:busy,style:{...button,flexShrink:0,opacity:busy?0.6:1},onClick:start},scanning?'正在检查…':busy?'正在处理…':'选择旧客户端目录并检查')),
  job?.state==='ready'&&h('div',{style:{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}},
   h('button',{type:'button',disabled:confirmDisabled,style:{...primary,opacity:confirmDisabled?0.6:1},onClick:confirm},`导入 ${job.total} 个可读会话`),
   h('button',{type:'button',disabled:busy,style:button,onClick:cancel},'取消')),
  (scanning||running)&&h('div',{style:{marginTop:12}},
   h('div',{role:'progressbar','aria-label':scanning?'兼容性检查进度':'数据导入进度','aria-valuemin':0,'aria-valuemax':100,...(progress!==undefined?{'aria-valuenow':progress}:{}),style:{height:6,overflow:'hidden',borderRadius:999,background:border}},
    h('div',{style:{width:progress!==undefined?`${progress}%`:'30%',height:'100%',borderRadius:999,background:accent,transition:progress!==undefined?'width .2s ease':undefined}})),
   progress!==undefined&&h('p',{style:{...note,marginTop:6,fontVariantNumeric:'tabular-nums'}},`${scanning?'已检查':'已导入'} ${done} / ${total} · ${progress}%`)),
  job?.targetFormat>0&&h('p',{style:note},`来源客户端：${job.sourceVersion||'未标注'}；发现会话格式：${job.formats.map(v=>`v${v}`).join('、')||'未识别'}；本机支持至 v${job.targetFormat}。兼容性以会话格式为准。`),
  job?.message&&h('p',{role:job.state==='error'?'alert':'status',style:{margin:'8px 0 0',fontSize:13,lineHeight:1.55,overflowWrap:'anywhere',...(job.state==='error'?{color:danger}:{})}},job.message),
  error&&h('p',{role:'alert',style:{margin:'8px 0 0',fontSize:12,lineHeight:1.55,color:danger,overflowWrap:'anywhere'}},error),
  job?.issues?.length>0&&h('details',{open:job.state==='ready',style:{marginTop:10}},h('summary',{style:{cursor:'pointer',fontSize:13}},`无法导入（${job.issues.length} 项）`),h('ul',{style:{margin:'6px 0 0',paddingLeft:18}},...job.issues.map((row,i)=>h('li',{key:i,style:{fontSize:12,lineHeight:1.55,overflowWrap:'anywhere'}},`${row.path}：${row.reason}`)))),
  job?.warnings?.length>0&&h('details',{style:{marginTop:8}},h('summary',{style:{cursor:'pointer',fontSize:13}},`导入说明（${job.warnings.length} 项）`),h('ul',{style:{margin:'6px 0 0',paddingLeft:18}},...job.warnings.map((text,i)=>h('li',{key:i,style:{fontSize:12,lineHeight:1.55,overflowWrap:'anywhere'}},text)))),
  job?.state==='complete'&&h('p',{style:note},'导入记录已保存。完成当前任务后重新打开客户端，即可查看导入的会话。'),
  h('p',{style:note},'已有数据、模型配置和登录信息不变。跨机时，程序目录之外的项目文件需要另外复制。'))
}
