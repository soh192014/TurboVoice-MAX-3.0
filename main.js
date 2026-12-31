// TurboVoice MAX 3.0 - experimental TurboWarp extension
// Requires unsandboxed mode and internet access for PeerJS.
(function(Scratch) {
'use strict';
if (!Scratch.extensions.unsandboxed) throw new Error('需要无沙箱模式');
const LIMIT = 8;
const str = v => String(v ?? '');
const clean = v => str(v).trim().slice(0, 24);
class Voice {
 constructor(){
  this.peer=null; this.stream=null; this.room=''; this.name='玩家';
  this.host=false; this.status='未启动'; this.muted=false; this.deaf=false;
  this.volume=100; this.links=new Map(); this.roster=new Map();
  this.pending=null; this.generation=0; this.eventName=''; this.eventType='';
 }
 getInfo(){
  const B=Scratch.BlockType,A=Scratch.ArgumentType;
  const arg=(type,defaultValue)=>({type,defaultValue});
  return {id:'turbovoicemax',name:'🎙 TurboVoice MAX',color1:'#16a085',color2:'#117864',
   blocks:[
    {opcode:'setName',blockType:B.COMMAND,text:'设置用户名 [N]',arguments:{N:arg(A.STRING,'小乌龟')}},
    {opcode:'getName',blockType:B.REPORTER,text:'我的用户名'},
    {opcode:'start',blockType:B.COMMAND,text:'启动在线语音'},
    {opcode:'create',blockType:B.COMMAND,text:'创建语音房间'},
    {opcode:'join',blockType:B.COMMAND,text:'加入房间 [R]',arguments:{R:arg(A.STRING,'房间ID')}},
    {opcode:'getRoom',blockType:B.REPORTER,text:'房间 ID'},
    {opcode:'statusText',blockType:B.REPORTER,text:'语音状态'},
    {opcode:'count',blockType:B.REPORTER,text:'房间人数'},
    {opcode:'names',blockType:B.REPORTER,text:'全部用户名列表 JSON'},
    {opcode:'others',blockType:B.REPORTER,text:'其他玩家用户名列表 JSON'},
    {opcode:'nameAt',blockType:B.REPORTER,text:'第 [I] 位玩家的用户名',arguments:{I:arg(A.NUMBER,1)}},
    {opcode:'members',blockType:B.REPORTER,text:'成员信息 JSON'},
    {opcode:'sync',blockType:B.COMMAND,text:'同步用户名到 Scratch 列表 [L]',arguments:{L:{type:A.STRING,menu:'lists'}}},
    {opcode:'mute',blockType:B.COMMAND,text:'静音麦克风'},
    {opcode:'unmute',blockType:B.COMMAND,text:'开启麦克风'},
    {opcode:'deafen',blockType:B.COMMAND,text:'关闭接收声音'},
    {opcode:'undeafen',blockType:B.COMMAND,text:'开启接收声音'},
    {opcode:'setVolume',blockType:B.COMMAND,text:'设置接收音量 [V]',arguments:{V:arg(A.NUMBER,80)}},
    {opcode:'leave',blockType:B.COMMAND,text:'离开房间'},
    {opcode:'shutdown',blockType:B.COMMAND,text:'完全关闭语音并释放麦克风'}
   ],
   menus:{lists:{acceptReporters:true,items:'getLists'}}};
 }
 getLists(){
  const vm=Scratch.vm;
  if(!vm) return [{text:'没有列表',value:''}];
  const stage=vm.runtime.getTargetForStage();
  const target=vm.runtime.getEditingTarget();
  const result=new Map();
  for(const t of [stage,target]) if(t) for(const v of Object.values(t.variables||{}))
   if(v.type==='list'&&!result.has(v.name)) result.set(v.name,{text:v.name,value:v.name});
  return result.size?[...result.values()]:[{text:'没有列表',value:''}];
 }
 sync(a){
  const vm=Scratch.vm;
  if(!vm){this.status='当前环境无法访问 Scratch 列表';return;}
  const rt=vm.runtime, target=rt.getEditingTarget(), stage=rt.getTargetForStage();
  const v=[target,stage].filter(Boolean).flatMap(t=>Object.values(t.variables||{}))
   .find(v=>v.type==='list'&&v.name===str(a.L));
  if(!v){this.status='请先创建 Scratch 列表';return;}
  const next=this.getNames();
  if(JSON.stringify(v.value)!==JSON.stringify(next)){
   v.value=next;
   if(typeof rt.requestUpdateMonitor==='function') rt.requestUpdateMonitor(v.id);
  }
 }
 setName(a){
  const n=clean(a.N);
  if(!n){this.status='用户名不能为空';return;}
  this.name=n;
  if(this.room){
   this.roster.set(this.peer.id,n);
   if(this.host)this.broadcast();
   else this.send(this.room,{t:'rename',name:n});
  }
  this.status='用户名已更新';
 }
 getName(){return this.name;}
 getNames(){return this.room?[...this.roster.values()]:[];}
 names(){return JSON.stringify(this.getNames());}
 others(){return JSON.stringify(this.getNames().filter((_,i)=>[...this.roster.keys()][i]!==this.peer?.id));}
 nameAt(a){return this.getNames()[Math.floor(Number(a.I))-1]||'';}
 members(){return JSON.stringify([...this.roster].map(([id,name])=>({id,name,self:id===this.peer?.id,host:id===this.room})));}
 count(){return this.roster.size;}
 getRoom(){return this.room;}
 statusText(){return this.status;}
 load(){
  if(window.Peer)return Promise.resolve();
  if(this.loading)return this.loading;
  this.loading=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js';
   s.onload=resolve;s.onerror=()=>{s.remove();reject(new Error('PeerJS 加载失败'));};
   document.head.appendChild(s);
  }).finally(()=>{this.loading=null;});
  return this.loading;
 }
 start(){
  if(this.peer&&!this.peer.destroyed)return Promise.resolve();
  if(this.pending)return this.pending;
  const token=++this.generation;
  this.pending=(async()=>{
   let stream=null;
   try{
    this.status='等待麦克风权限';
    await this.load();
    if(token!==this.generation)return;
    if(!navigator.mediaDevices?.getUserMedia)throw Error('请使用 HTTPS 或 localhost');
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    if(token!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}
    this.stream=stream;
    stream.getAudioTracks().forEach(t=>t.enabled=!this.muted);
    const peer=new window.Peer(); this.peer=peer;
    this.status='连接信令服务';
    peer.on('open',()=>{if(this.peer===peer)this.status='在线，可以创建或加入房间';});
    peer.on('connection',c=>{
     if(this.peer!==peer||!this.host||!this.room||this.links.size>=LIMIT-1){c.close();return;}
     this.attachData(c);
    });
    peer.on('call',c=>{
     if(this.peer!==peer||!this.room||!this.links.has(c.peer)){c.close();return;}
     const link=this.links.get(c.peer);
     if(link.call){c.close();return;}
     c.answer(this.stream);this.attachCall(c);
    });
    peer.on('error',e=>{if(this.peer===peer)this.status='网络错误：'+e.type;});
    peer.on('disconnected',()=>{if(this.peer===peer)this.status='信令连接中断';});
   }catch(e){
    if(stream)stream.getTracks().forEach(t=>t.stop());
    this.stream=null;this.status=str(e.message);
   }
  })().finally(()=>{this.pending=null;});
  return this.pending;
 }
 ready(){return !!(this.peer?.open&&this.stream);}
 create(){
  if(!this.ready()){this.status='请先启动在线语音并等待在线';return;}
  this.leave();this.host=true;this.room=this.peer.id;
  this.roster.set(this.peer.id,this.name);this.status='房间已创建';
 }
 join(a){
  if(!this.ready()){this.status='请先启动在线语音并等待在线';return;}
  const r=str(a.R).trim();
  if(!r||r===this.peer.id){this.status='房间 ID 无效';return;}
  this.leave();this.room=r;this.status='正在加入';
  this.attachData(this.peer.connect(r,{reliable:true}));
 }
 send(id,msg){const c=this.links.get(id)?.conn;if(c?.open)c.send(msg);}
 broadcast(){
  const msg={t:'roster',members:[...this.roster]};
  for(const id of this.links.keys())this.send(id,msg);
 }
 attachData(c){
  const id=c.peer;
  if(this.links.has(id)){c.close();return;}
  this.links.set(id,{conn:c,call:null,audio:null});
  c.on('open',()=>{
   if(this.host){
    this.roster.set(id,'等待用户名');
    this.broadcast();
   }else this.send(id,{t:'hello',name:this.name});
   if(!this.host)this.attachCall(this.peer.call(id,this.stream));
   this.status='已连接到房间';
  });
  c.on('data',d=>{
   if(!d||typeof d!=='object')return;
   if(this.host&&(d.t==='hello'||d.t==='rename')){
    const n=clean(d.name);
    if(n&&this.links.has(id)){this.roster.set(id,n);this.broadcast();}
   }
   if(!this.host&&id===this.room&&d.t==='roster'&&Array.isArray(d.members)){
    const entries=d.members.slice(0,LIMIT).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string');
    this.roster=new Map(entries);
   }
  });
  c.on('close',()=>this.drop(id));
  c.on('error',()=>this.drop(id));
 }
 attachCall(c){
  const id=c.peer,link=this.links.get(id);
  if(!link||link.call){c.close();return;}
  link.call=c;
  c.on('stream',stream=>{
   if(!link.audio){link.audio=document.createElement('audio');link.audio.autoplay=true;link.audio.playsInline=true;document.body.appendChild(link.audio);}
   link.audio.srcObject=stream;link.audio.muted=this.deaf;link.audio.volume=this.volume/100;
   link.audio.play().catch(()=>{this.status='浏览器阻止播放，请点击页面';});
  });
  c.on('close',()=>this.clearAudio(link));
  c.on('error',()=>this.clearAudio(link));
 }
 clearAudio(link){
  if(link.audio){link.audio.pause();link.audio.srcObject=null;link.audio.remove();link.audio=null;}
  link.call=null;
 }
 drop(id){
  const link=this.links.get(id);if(!link)return;
  this.links.delete(id);this.clearAudio(link);
  if(link.conn.open)link.conn.close();
  this.roster.delete(id);
  if(this.host)this.broadcast();
  else if(id===this.room){this.leave();this.status='房主已离开或连接中断';}
 }
 mute(){this.muted=true;this.stream?.getAudioTracks().forEach(t=>t.enabled=false);}
 unmute(){this.muted=false;this.stream?.getAudioTracks().forEach(t=>t.enabled=true);}
 deafen(){this.deaf=true;for(const l of this.links.values())if(l.audio)l.audio.muted=true;}
 undeafen(){this.deaf=false;for(const l of this.links.values())if(l.audio)l.audio.muted=false;}
 setVolume(a){const v=Number(a.V);this.volume=Number.isFinite(v)?Math.max(0,Math.min(100,v)):100;for(const l of this.links.values())if(l.audio)l.audio.volume=this.volume/100;}
 leave(){
  const links=[...this.links.values()];
  this.links.clear();this.roster.clear();this.room='';this.host=false;
  for(const l of links){this.clearAudio(l);if(l.conn)l.conn.close();}
  this.status='已离开房间';
 }
 shutdown(){
  this.generation++;this.leave();
  if(this.stream)this.stream.getTracks().forEach(t=>t.stop());
  this.stream=null;
  if(this.peer)this.peer.destroy();
  this.peer=null;this.status='语音已关闭';
 }
}
Scratch.extensions.register(new Voice());
})(Scratch);
