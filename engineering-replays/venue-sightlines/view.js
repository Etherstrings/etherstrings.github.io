function scene(c,d,r,pan){
 const ctx=c.getContext('2d'),W=1200,H=650;c.width=W;c.height=H;
 const [x,y,z]=r.eye,az=Math.atan2(-x,z)+pan*Math.PI/180,tilt=Math.atan2(d.stageHeight+1.5-y,Math.hypot(x,z));
 const cos=Math.cos,sin=Math.sin,f=W/2/Math.tan(38*Math.PI/180);
 function proj(a,b,c){
  const X=a-x,Y=b-y,Z=z-c,right=X*cos(az)-Z*sin(az),forward=X*sin(az)+Z*cos(az);
  const h=Y*cos(tilt)-forward*sin(tilt),depth=forward*cos(tilt)+Y*sin(tilt);
  return [W/2+f*right/depth,H*.48-f*h/depth,depth];
 }
 function poly(pts,color){
  const P=pts.map(p=>proj(...p));if(P.some(p=>p[2]<.1))return;
  ctx.fillStyle=color;ctx.beginPath();for(const a of P)ctx.lineTo(a[0],a[1]);ctx.closePath();ctx.fill();
 }
 function rect(a,b,c,w,h,color){poly([[a,b,c],[a+w,b,c],[a+w,b+h,c],[a,b+h,c]],color)}
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#101a2a');bg.addColorStop(.6,'#385161');bg.addColorStop(1,'#182532');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const width=d.stageWidth,h=d.stageHeight,side=Math.max(width*.6,d.seats*d.seatWidth/2+d.aisle/2+1);
 rect(-side,-2,-3,side*2,16,'#1f3342');
 for(let i=-10;i<10;i++)rect(side*i/10,-1,-2.9,.025,12,'#455662');
 poly([[-width/2,h,-3],[width/2,h,-3],[width/2,h,0],[-width/2,h,0]],'#dfad78');
 rect(-width/2,0,0,width,h,'#906248');rect(-width/2,h,0,width,.045,'#fff2cd');
 rect(-width*.46,h+.15,-2,width*.92,3.6,'#292439');
 rect(-width*.39,h+.32,-1.9,width*.78,3.26,'#42b399');
 for(let i=0;i<9;i++){const top=2.2+.62*Math.sin(i*.8);rect(width*(-.36+i*.083),h+.48,-1.85,width*.06,top,'#9ce9bc')}
 for(let k=0;k<=8;k++){const a=(k/8-.5)*width;rect(a-.05,h+3.91,-1.8,.11,.09,'#fff2d2');poly([[a-.05,h+3.86,-1.8],[a+.05,h+3.86,-1.8],[a+.67,h,-.2],[a-.67,h,-.2]],'rgba(255,246,205,.09)')}
 for(let j=0;j<d.row-1;j++){
  const b=j*d.rise,a=d.front+j*d.pitch;
  poly([[-side,b,a-.5*d.pitch],[side,b,a-.5*d.pitch],[side,b,a+.45*d.pitch],[-side,b,a+.45*d.pitch]],'#263640');
  rect(-d.aisle/2,b,a+.44*d.pitch,d.aisle,.024,'#eece96');
  const people=r.seats.slice(j*d.seats,(j+1)*d.seats).map(s=>({...s,p:proj(s.x,b+d.eye,a)})).sort((l,r)=>r.p[2]-l.p[2]);
  for(const s of people){
   const [X,Y,D]=s.p;if(D<.15||X< -W||X>2*W)continue;
   const scale=f/D;
   ctx.fillStyle='#14232e';ctx.beginPath();ctx.ellipse(X,Y+.29*scale,.20*scale,.16*scale,0,0,7);ctx.fill();
   ctx.beginPath();ctx.ellipse(X,Y,.104*scale,.13*scale,0,0,7);ctx.fill();
   ctx.fillStyle=(s.row+s.seat)%2?'#96434a':'#a94f4c';
   ctx.beginPath();ctx.roundRect(X-d.seatWidth*.43*scale,Y+.23*scale,d.seatWidth*.86*scale,.56*scale,.05*scale);ctx.fill();
   ctx.strokeStyle='#cd7566';ctx.lineWidth=1.6;ctx.stroke();
  }
 }
}
function view(){
 const r=result,d=input;
 const plot=r.seats.map(s=>'<rect x="'+(s.seat*13+(s.seat>d.seats/2?14:0))+'" y="'+(s.row*13+8)+'" width="10" height="10" rx="2" data-row="'+s.row+'" data-seat="'+s.seat+'" style="cursor:pointer" fill="'+(s.row===d.row&&s.seat===d.seat?'#c6ff94':'#678e84')+'"/>').join('');
 const w=d.seats*13+49;
 $('stage').innerHTML=cards(title(t('座位视角','View from the seat'))+'<canvas id="eye" style="margin-top:10px"></canvas>'+slider(t('左右转头','Pan'),'pan',-32,32,1,0,'°')+note(t('拖动排、座滑块，或直接点下方座位图。','Use the row and seat controls or select on the plan below.'))+slider(t('排','Row'),'row',1,d.rows,1,d.row)+slider(t('座','Seat'),'seat',1,d.seats,1,d.seat),t('舞台水平张角','Horizontal stage angle'),r.angle.toFixed(1)+'°',t('相机位于所选观众的眼睛位置。浅绿色标出当前座位。','The camera is placed at eye level. The selected seat is lime green.'),[[t('座位','Seat'),'R'+d.row+' / S'+d.seat],[t('到舞台目标距离','Distance'),r.distance.toFixed(2)+' m'],[t('容量','Capacity'),r.capacity]]);
 $('stage').querySelector('aside').insertAdjacentHTML('afterbegin','<svg id="plan" viewBox="0 0 '+w+' '+(d.rows*13+28)+'" style="max-height:340px"><rect x="'+w*.22+'" width="'+w*.56+'" height="10" fill="#f0bd84"/>'+plot+'</svg>');
 const repaint=()=>{const pan=+$('pan').value;$('pan').previousElementSibling.querySelector('b').textContent=pan+'°';scene($('eye'),d,r,pan)};
 repaint();$('pan').oninput=repaint;
 $('plan').onclick=e=>{const q=e.target.dataset;if(q.row)update({row:+q.row,seat:+q.seat})};
 for(const k of ['row','seat'])$(k).onchange=()=>update({[k]:+$(k).value});
}
