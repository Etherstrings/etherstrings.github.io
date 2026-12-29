export function analyze(d){
 for(const [key,min,max] of [['rows',1,32],['seats',2,48],['row',1,32],['seat',1,48],['aisle',0,5],['pitch',.6,3],['seatWidth',.35,1.5],['rise',0,.8],['front',2,30],['stageWidth',2,40],['stageHeight',0,4],['eye',.6,2]]){
  const x=d?.[key];if(!Number.isFinite(x)||x<min||x>max||(['row','seat','rows','seats'].includes(key)&&!Number.isInteger(x)))throw Error('Invalid '+key);
 }
 if(d.row>d.rows||d.seat>d.seats||d.seats%2)throw Error('Seat outside grid or odd seat count');
 const seats=[];
 for(let row=1;row<=d.rows;row++)for(let seat=1;seat<=d.seats;seat++){
  const x=(seat-(d.seats+1)/2)*d.seatWidth+Math.sign(seat-d.seats/2-.5)*d.aisle/2;
  seats.push({row,seat,x,y:(row-1)*d.rise,z:d.front+(row-1)*d.pitch});
 }
 const s=seats.find(q=>q.row===d.row&&q.seat===d.seat),eye=[s.x,s.y+d.eye,s.z];
 const angle=(Math.atan2(d.stageWidth/2-s.x,s.z)-Math.atan2(-d.stageWidth/2-s.x,s.z))*180/Math.PI;
 return {eye,seats,angle,distance:Math.hypot(s.x,s.z,d.stageHeight+1.5-eye[1]),capacity:seats.length};
}
