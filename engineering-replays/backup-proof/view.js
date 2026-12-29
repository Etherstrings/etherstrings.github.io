function view(){
 const r=result,labels={match:t('已验证','Matched'),unknown:t('待读回','Pending'),missing:t('缺失','Missing'),mismatch:t('不一致','Mismatch'),error:t('读取失败','Read error'),skipped:t('跳过','Skipped')};
 const rows=input.files.map(f=>[f.path,f.bytes,labels[f.readback]+(f.reused?' *':'')]);
 const bar=Object.keys(labels).map((k,i)=>'<div style="width:'+100*r.counts[k]/r.total+'%;background:'+['#108365','#d1b575','#a3a9b0','#d26537','#963757','#6f7b8b'][i]+'"></div>').join('');
 $('stage').innerHTML=cards(title(t('核验清单','Verification ledger'))+'<div style="display:flex;height:13px;margin:16px 0;border-radius:6px;overflow:hidden">'+bar+'</div>'+table(t(['相对路径','字节','状态'],['Relative path','Bytes','Status']),rows.slice(0,300))+note(t('最多展示 300 行。* 表示复用上次核验结果。','First 300 rows. * indicates a cached match.')),t('验证通过','Verified'),r.counts.match+' / '+r.total,t('尚需核对 ','Follow up on ')+r.remaining.length+t(' 项。',' entries.'),[[t('通过字节','Matched bytes'),r.verifiedBytes],[t('总字节','Total bytes'),r.bytes],[t('本次重读通过','Fresh matches'),r.counts.match-r.reused],[t('复用','Reused'),r.reused]],r.review);
}
