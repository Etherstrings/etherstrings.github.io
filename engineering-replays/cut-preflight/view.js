function view(){
 const r=result,names={overlap:t('字幕重叠','Overlap'),overrun:t('超出片尾','Past end'),repost:t('疑似重复发稿','Possible repost')};
 if(!custom&&extra){URL.revokeObjectURL(extra);extra=null}
 const buttons=r.issues.map(i=>i.kind==='repost'?note(names.repost+' · '+i.channel+' / '+i.asset+' × '+i.receipts.length):'<button class="jump" data-ms="'+i.at+'">'+t('字幕 #','Cue #')+E(i.cue)+' · '+names[i.kind]+' '+i.ms+' ms · '+(i.at/1000).toFixed(2)+' s ↗</button>').join('');
 $('stage').innerHTML=cards('<video id="player" aria-label="Preview" controls playsinline preload="auto" src="'+(extra||'./signals.mp4#t=1')+'"></video>'+note(t('选择时间，跳到对应字幕。','Select a timestamp to inspect the cue.'))+buttons,t('需要复核','Items to check'),String(r.issues.length),t('样片有内嵌字幕。按钮检查外部 SRT，可对照原画面。','The sample has burned-in text. Timing checks use the external SRT.'),[[t('时长','Duration'),(r.durationMs/1000).toFixed(2)+' s'],[t('字幕','Cues'),r.cues.length],[t('发稿记录','Posts'),input.posts.length]],r.review)+
 '<div class="card extra"><div class="bar"><label>'+t('替换视频','Local clip')+' <input type="file" accept="video/*" id="clip"></label><label>SRT <input type="file" accept=".srt" id="srt"></label></div><p id="warn" role="alert"></p><p class="info" id="mediaLabel"></p>'+r.cues.slice(0,100).map(c=>'<button class="jump" data-ms="'+c.start+'">#'+E(c.cue)+' · '+(c.start/1000).toFixed(2)+' · '+E(c.text)+'</button>').join('')+'</div>';
 const v=$('player');
 $('mediaLabel').textContent=extra?t('本地片段','Local clip'):t('示例片段 · Signals','Sample · Signals');
 for(const b of document.querySelectorAll('.jump'))b.onclick=()=>{v.pause();v.currentTime=Math.min(+b.dataset.ms/1000,Math.max(0,(v.duration||r.durationMs/1000)-.04));v.scrollIntoView({block:'nearest'})};
 $('clip').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const url=URL.createObjectURL(f),tmp=document.createElement('video');
  tmp.onloadedmetadata=()=>{if(!Number.isFinite(tmp.duration)||tmp.duration<=0)return tmp.onerror();if(extra)URL.revokeObjectURL(extra);extra=url;update({durationMs:Math.max(1,Math.round(tmp.duration*1000)),posts:[]})};
  tmp.onerror=()=>{URL.revokeObjectURL(url);$('warn').textContent=t('无法读取时长','Cannot read duration')};tmp.src=url;
 };
 $('srt').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{if(f.size>4000000)throw Error('4 MB max');setInput({...input,srt:await f.text()})}catch(err){$('warn').textContent=err.message}
 };
}
