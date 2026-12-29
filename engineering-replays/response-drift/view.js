function view(){
 const r=result,l={unit:t('单位','Unit'),missing:t('缺失','Missing'),type:t('类型','Type')};
 $('stage').innerHTML=cards(title(t('需要复核的字段','Field alerts'))+(r.alerts.length?table(t(['样本','路径','问题','原约束','实际'],['Row','Path','Flag','Expected','Actual']),r.alerts.slice(0,300).map(x=>[x.row,x.path,l[x.reason],x.expected,x.actual])):note(t('本轮没有发现违背现有约束的字段。','All observed records match the inferred rules.')))+
 note(t('新增字段 · ','Added fields · ')+(r.added.slice(0,20).map(x=>x.path).join(', ')||'—'))+'<button id="contract" class="primary">'+t('保存字段约束','Save contract')+'</button>',t('异常项','Alerts'),String(r.alerts.length),t('正常的数值波动不会触发告警。单位只检查明确标记的路径。','Ordinary number changes are accepted. Only designated paths enforce unit values.'),[[t('旧样本','Baseline'),input.baseline.length],[t('新样本','Observed'),input.observed.length],[t('已知字段','Known paths'),r.contract.length]],r.review)+
 '<div class="card extra">'+title(t('从旧样本推断','Inferred from baseline'))+table(t(['字段','允许类型','必填','单位'],['Field','Types','Required','Units']),r.contract.slice(0,300).map(f=>[f.path,f.types.join(' | '),f.required?'✓':'—',f.units.join(' | ')||'—']))+'</div>';
 $('contract').onclick=()=>download(JSON.stringify(r.contract,null,2),'contract.json','application/json');
}
