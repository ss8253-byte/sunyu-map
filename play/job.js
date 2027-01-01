// 직업 하나를 불러 세 장의 투명한 그림판에 그리게 한다. 문서와 반복은 가짜로 바꿔 준다.
window.sunyuHost=function(make,sound,stop){
  // 그림판은 모두 CPU로 그린다. 그래픽 카드로 그리면 크롬의 그래픽 프로세스가 꺼져 게임 화면까지 사라진 적이 있다(태엽 기사, 던전).
  const board=()=>{const e=document.createElement('canvas'),get=e.getContext.bind(e);e.getContext=(kind,o)=>get(kind,kind==='2d'?{...o,willReadFrequently:true}:o);return e};
  const W=640,H=360,sheets=[0,1,2].map(()=>{let c=board();c.width=W;c.height=H;return c}),pens=sheets.map(c=>c.getContext('2d'));
  const nothing=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'0':k==='value'?100:k==='checked'?false:k==='textContent'||k==='innerHTML'?'':k==='style'||k==='classList'?nothing:k==='getBoundingClientRect'?()=>({left:0,top:0,width:W,height:H}):nothing,set:()=>true,apply:()=>nothing});
  const screen=board();screen.width=W;screen.height=H;
  const doc={getElementById:id=>id==='view'?screen:id==='years'?null:nothing,createElement:n=>n==='canvas'?board():nothing,body:nothing,documentElement:nothing,addEventListener(){},querySelector:()=>nothing};
  const host={sheets,pens,sound,stop};
  host.api=make(host,doc,{addEventListener(){}},()=>0);return host};
'use strict';
// zip의 직업(태엽 기사, 기하의 마법사 등)을 게임에 붙인다. 게임(job_player.gd)이 window.sunyuJob을 부른다.
// 직업 스크립트가 그린 세 장(바닥, 몸, 앞)을 게임의 그림(WebGL 텍스처)에 바로 올리고, 소리는 게임과 같은 소리 길로 낸다.
(()=>{
const packs=new Map();                       // 학과 → 소리 묶음(풀기 전)
let host=null,api=null,name='',gl=null,tex=[],bank=new Map(),banked='',bus=null,level=.5,voices=0,last=0,pace=16,slow=false,turn=false,spent=0,mean=0;
const zipped='DecompressionStream'in window,script=id=>`jobs/${id}.js`+(zipped?'.gz':'');
const read=async(file,tell)=>{const s=flow(file,tell);return new Response(file.endsWith('.gz')?s.pipeThrough(new DecompressionStream('gzip')):s)};

// ---- 소리
function makeBus(c){
  const sfx=c.createGain(),air=c.createGain(),room=c.createConvolver(),wet=c.createGain(),out=c.createGain(),n=Math.floor(c.sampleRate*1.2),ir=c.createBuffer(2,n,c.sampleRate);
  for(let k=0;k<2;k++){const d=ir.getChannelData(k);let low=0;for(let i=0;i<n;i++){const s=i/c.sampleRate;low+=(Math.random()*2-1-low)*(.05+.3*Math.exp(-s*6));d[i]=low*Math.exp(-s*5.5)*Math.min(1,s/.02)}} // 돌벽에 울리는 짧은 잔향
  room.buffer=ir;wet.gain.value=.5;sfx.connect(out);air.connect(room).connect(wet).connect(out);out.gain.value=level;out.connect(c.destination);return {c,sfx,air,out}}
function play(n,g,{rate,pan,wet}){
  const b=bank.get(n),c=sound;if(!b||!c||c.state!=='running'||voices>28)return null;
  if(bus?.c!==c)bus=makeBus(c);
  const s=c.createBufferSource(),v=c.createGain(),p=c.createStereoPanner(),w=c.createGain();
  s.buffer=b;s.playbackRate.value=rate;v.gain.value=g;p.pan.value=pan;w.gain.value=wet;s.connect(v).connect(p);p.connect(bus.sfx);p.connect(w).connect(bus.air);
  voices++;s.onended=()=>{voices--;p.disconnect();w.disconnect()};s.start();return {s,v}}
function stop(h){const now=sound.currentTime;h.v.gain.setTargetAtTime(0,now,.018);try{h.s.stop(now+.15)}catch{}}
// 소리는 시작을 막지 않게 뒤에서 조금씩 푼다.
async function unpack(id){
  if(banked===id||!sound)return;banked=id;const mine=bank=new Map(),all=packs.get(id),head=new DataView(all).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,head)));
  const work=async()=>{for(let one;one=list.shift();){if(bank!==mine)return;try{mine.set(one[0],await sound.decodeAudioData(all.slice(4+head+one[1],4+head+one[1]+one[2])))}catch(e){console.warn('소리를 풀지 못함',one[0],e)}}};
  await Promise.all([work(),work(),work()])}

// ---- 그림
function upload(k){
  const was=gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,host.sheets[k]);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.bindTexture(gl.TEXTURE_2D,was)}

window.sunyuJob={
  has:id=>`jobs/${id}.snd` in SIZES,
  size:id=>SIZES[script(id)]+SIZES[`jobs/${id}.snd`],
  async load(id,tell){
    if(packs.has(id))return;
    const [code,all]=await Promise.all([window.sunyuJobs?.[id]?'':read(script(id),tell).then(r=>r.text()),read(`jobs/${id}.snd`,tell).then(r=>r.arrayBuffer())]);
    if(code){const s=document.createElement('script');s.textContent=code;document.body.append(s);s.remove()}
    if(!window.sunyuJobs?.[id])throw Error('직업을 읽지 못함 '+id);packs.set(id,all)},
  // 맵에 설 때마다. a, b, c는 Godot이 만든 그림 세 장의 번호다.
  start(id,a,b,c,x,y){
    if(name!==id){host=sunyuHost(sunyuJobs[id],play,stop);api=host.api;name=id}
    unpack(id);gl=cv.getContext('webgl2');tex=[a,b,c].map(n=>engine.rtenv.GL.textures[n]);api.reset(x,y);
    host.pens.forEach((p,k)=>{p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,640,360);upload(k)})},
  reset(x,y){api.reset(x,y)},
  look(x,y,lock){api.look(x,y,lock)},
  press(on){api.press(on)},
  letGo(){api?.letGo()},
  use:i=>api.use(i),
  step:(ms,gx,gy,x,y,fast,foes)=>api.step(ms,gx,gy,x,y,fast,foes),
  // 느린 기기에서는 몸과 이펙트를 번갈아 그려 한 장면의 일을 반으로 나눈다.
  draw(x,y){
    const now=performance.now(),gap=now-last;last=now;if(gap<200)pace+=(gap-pace)*.05;slow=slow?pace>20:pace>27;
    turn=!turn;const bits=api.draw(x,y,slow?turn?2:5:7);for(let k=0;k<3;k++)if(bits>>k&1)upload(k);const took=performance.now()-now;spent=Math.max(spent*.98,took);mean+=(took-mean)*.05;return bits},
  just(){api.just()},
  hurt(){api.hurt()},
  guard:n=>api.guard(n),
  cools:()=>api.cools(),
  volume(v){level=v*.5;if(bus)bus.out.gain.value=level},
  // 시험용
  peek:()=>({...api.peek(),name,pace,slow,spent,mean,voices,sounds:bank.size}),
};
})();
