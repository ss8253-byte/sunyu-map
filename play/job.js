'use strict';
// 엔진은 그림 하나마다 이미 그렇게 되어 있는 그래픽 상태를 처음부터 다시 정한다(한 장면에 5천 번 남짓).
// 바뀌지 않는 명령은 브라우저에 넘기지 않고, 묶기(bind)는 정말 쓰일 때까지 미룬다. 그려지는 결과는 같다.
function sunyuLean(gl){
  if(!gl||gl.lean)return gl;
  // 엔진은 켜질 때 3D 셰이더 네 개를 무조건 만든다. 이 게임은 2D라 한 번도 쓰지 않는데 켜는 시간의 절반을 먹어서 빈 것으로 바꾼다.
  const make=gl.createShader,write=gl.shaderSource,kind=new WeakMap(),none={35633:'#version 300 es\nvoid main(){gl_Position=vec4(0.);}',35632:'#version 300 es\nprecision mediump float;out vec4 c;void main(){c=vec4(0.);}'};
  gl.createShader=k=>{const s=make.call(gl,k);if(s)kind.set(s,k);return s};
  gl.shaderSource=(s,t)=>write.call(gl,s,t.slice(0,300).includes('#define BASE_PASS\n')&&none[kind.get(s)]||t);
  const P={};for(const n of ['activeTexture','bindTexture','deleteTexture','useProgram','bindVertexArray','deleteVertexArray','bindBuffer','deleteBuffer','enableVertexAttribArray','disableVertexAttribArray','vertexAttribDivisor','enable','disable','uniform1i','uniform1ui','uniform1f','blendEquation','blendFuncSeparate'])P[n]=gl[n];
  const T=new Array(64).fill(null),plain={on:0,step:new Uint32Array(16)},caps={},ARRAY=34962,ELEMENT=34963,TEX=3553;
  let unit=33984,unitNow=33984,prog=null,vao=null,vaoNow=null,arr=null,arrNow=null,eq=0,b0=-1,b1=-1,b2=-1,b3=-1;
  const U=()=>{if(unit!==unitNow){unitNow=unit;P.activeTexture.call(gl,unit)}},V=()=>{if(vao!==vaoNow){vaoNow=vao;P.bindVertexArray.call(gl,vao)}},A=()=>{if(arr!==arrNow){arrNow=arr;P.bindBuffer.call(gl,ARRAY,arr)}};
  const state=()=>{V();const s=vaoNow;return !s?plain:s.lean||(s.lean={on:0,step:new Uint32Array(16)})};
  gl.activeTexture=u=>{unit=u};
  gl.bindTexture=(t,x)=>{x=x||null;if(t===TEX){const i=unit-33984;if(T[i]===x)return;T[i]=x}U();P.bindTexture.call(gl,t,x)};
  gl.deleteTexture=x=>{for(let i=0;i<64;i++)if(x&&T[i]===x)T[i]=null;P.deleteTexture.call(gl,x)};
  gl.useProgram=p=>{p=p||null;if(p!==prog){prog=p;P.useProgram.call(gl,p)}};
  gl.bindVertexArray=v=>{vao=v||null};
  gl.deleteVertexArray=v=>{if(v){if(vao===v)vao=null;if(vaoNow===v)vaoNow=null}P.deleteVertexArray.call(gl,v)};
  gl.bindBuffer=(t,b)=>{if(t===ARRAY){arr=b||null;return}if(t===ELEMENT)V();P.bindBuffer.call(gl,t,b)};
  gl.deleteBuffer=b=>{if(b){if(arr===b)arr=null;if(arrNow===b)arrNow=null}P.deleteBuffer.call(gl,b)};
  gl.enableVertexAttribArray=i=>{const s=state();if(!(s.on>>i&1)){s.on|=1<<i;P.enableVertexAttribArray.call(gl,i)}};
  gl.disableVertexAttribArray=i=>{const s=state();if(s.on>>i&1){s.on&=~(1<<i);P.disableVertexAttribArray.call(gl,i)}};
  gl.vertexAttribDivisor=(i,d)=>{const s=state();if(s.step[i]!==d){s.step[i]=d;P.vertexAttribDivisor.call(gl,i,d)}};
  gl.enable=c=>{if(caps[c]!==true){caps[c]=true;P.enable.call(gl,c)}};
  gl.disable=c=>{if(caps[c]!==false){caps[c]=false;P.disable.call(gl,c)}};
  for(const n of ['uniform1i','uniform1ui','uniform1f']){const f=P[n];gl[n]=(l,v)=>{if(l&&l.lean!==v){l.lean=v;f.call(gl,l,v)}}}
  gl.blendEquation=e=>{if(e!==eq){eq=e;P.blendEquation.call(gl,e)}};
  gl.blendFuncSeparate=(a,b,c,d)=>{if(a!==b0||b!==b1||c!==b2||d!==b3){b0=a;b1=b;b2=c;b3=d;P.blendFuncSeparate.call(gl,a,b,c,d)}};
  // 미뤄 둔 것을 써야 하는 명령들
  const before=(names,f)=>{for(const n of names){const g=gl[n];if(g)gl[n]=function(){f(arguments[0]);return g.apply(gl,arguments)}}};
  before(['texImage2D','texSubImage2D','texImage3D','texSubImage3D','texStorage2D','texStorage3D','texParameteri','texParameterf','generateMipmap','copyTexImage2D','copyTexSubImage2D','copyTexSubImage3D','compressedTexImage2D','compressedTexSubImage2D','compressedTexImage3D','compressedTexSubImage3D','getTexParameter'],U);
  before(['bufferData','bufferSubData','getBufferSubData','getBufferParameter'],t=>{if(t===ARRAY)A();else if(t===ELEMENT)V()});
  before(['copyBufferSubData','getParameter','getVertexAttrib','getVertexAttribOffset'],()=>{U();V();A()});
  before(['blendFunc','blendEquationSeparate'],()=>{eq=b0=-1});
  const ptr=gl.vertexAttribPointer,iptr=gl.vertexAttribIPointer,de=gl.drawElements,da=gl.drawArrays,dei=gl.drawElementsInstanced,dai=gl.drawArraysInstanced,dre=gl.drawRangeElements;
  gl.vertexAttribPointer=(i,s,t,n,w,o)=>{V();A();ptr.call(gl,i,s,t,n,w,o)};
  gl.vertexAttribIPointer=(i,s,t,w,o)=>{V();A();iptr.call(gl,i,s,t,w,o)};
  gl.drawElements=(m,c,t,o)=>{V();de.call(gl,m,c,t,o)};
  gl.drawArrays=(m,f,c)=>{V();da.call(gl,m,f,c)};
  gl.drawElementsInstanced=(m,c,t,o,n)=>{V();dei.call(gl,m,c,t,o,n)};
  gl.drawArraysInstanced=(m,f,c,n)=>{V();dai.call(gl,m,f,c,n)};
  gl.drawRangeElements=(m,a,b,c,t,o)=>{V();dre.call(gl,m,a,b,c,t,o)};
  gl.lean={bound:()=>T[unit-33984],want:()=>({prog,vao,arr,unit,T,state:state(),caps})};return gl}
// 직업 하나를 불러 세 장의 투명한 그림판에 그리게 한다. 문서와 반복은 가짜로 바꿔 준다. 게임의 페이지와 그림 일꾼(worker.js)이 함께 쓴다.
globalThis.sunyuHost=function(make,sound,stop){
  // 그림판은 모두 CPU로 그린다. 그래픽 카드로 그리면 크롬의 그래픽 프로세스가 꺼져 게임 화면까지 사라진 적이 있다(태엽 기사, 던전).
  const board=()=>{const e=typeof document==='undefined'?new OffscreenCanvas(300,150):document.createElement('canvas'),get=e.getContext.bind(e);e.getContext=(kind,o)=>get(kind,kind==='2d'?{...o,willReadFrequently:true}:o);return e};
  const W=640,H=360,sheets=[0,1,2].map(()=>{let c=board();c.width=W;c.height=H;return c}),pens=sheets.map(c=>c.getContext('2d'));
  const nothing=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'0':k==='value'?100:k==='checked'?false:k==='textContent'||k==='innerHTML'?'':k==='style'||k==='classList'?nothing:k==='getBoundingClientRect'?()=>({left:0,top:0,width:W,height:H}):nothing,set:()=>true,apply:()=>nothing});
  const screen=board();screen.width=W;screen.height=H;
  const doc={getElementById:id=>id==='view'?screen:id==='years'?null:nothing,createElement:n=>n==='canvas'?board():nothing,body:nothing,documentElement:nothing,addEventListener(){},querySelector:()=>nothing};
  const host={sheets,pens,sound,stop,used:[null,null,null]};
  // 그린 장에서 그림이 있는 네모만 읽는다. 앞 장면의 그림이 있던 자리도 넣어서 함께 지워지게 한다.
  // 기술 없이 서 있거나 걸을 때는 주인공 둘레(near)만 본다.
  host.cut=(bits,near)=>{const out=[];for(let k=0;k<3;k++){if(!(bits>>k&1))continue;
    const was=host.used[k],all=[0,0,W,H],inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],box=near&&k===1&&(!was||inside(was,near))?near:all;
    const [l,t,r,b]=box,w=r-l,h=b-t;if(w<1||h<1)continue;
    const px=pens[k].getImageData(l,t,w,h).data,see=new Uint32Array(px.buffer);
    let y0=0,y1=h,x0=w,x1=0;const row=y=>{for(let i=y*w,e=i+w;i<e;i++)if(see[i])return true;return false};
    while(y0<y1&&!row(y0))y0++;while(y1>y0&&!row(y1-1))y1--;
    for(let y=y0;y<y1;y++){const o=y*w;for(let x=0;x<x0;x++)if(see[o+x]){x0=x;break}for(let x=w-1;x>=x1;x--)if(see[o+x]){x1=x+1;break}}
    const now=y1>y0?[l+x0,t+y0,l+x1,t+y1]:null,u=!was?now:!now?was:[Math.min(was[0],now[0]),Math.min(was[1],now[1]),Math.max(was[2],now[2]),Math.max(was[3],now[3])];
    host.used[k]=now;if(u)out.push({k,x:u[0],y:u[1],w:u[2]-u[0],h:u[3]-u[1],px,row:w,left:u[0]-l,top:u[1]-t})}
   return out};
  host.api=make(host,doc,{addEventListener(){}},()=>0);return host};
'use strict';
// zip의 직업(태엽 기사, 기하의 마법사 등)을 게임에 붙인다. 게임(job_player.gd)이 window.sunyuJob을 부른다.
// 계산(움직임, 피해, 소리)은 여기서 하고, 그림은 일꾼(jobs/worker.js)이 같은 입력으로 따라 계산해 그린다. 그래서 그리는 일이 게임을 멈추지 않는다.
// 일꾼을 쓸 수 없는 브라우저에서는 여기서 그린다. 그린 세 장(바닥, 몸, 앞)은 게임의 그림(WebGL 텍스처)에 바로 올리고, 소리는 게임과 같은 소리 길로 낸다.
(()=>{
const packs=new Map();                       // 학과 → 소리 묶음(풀기 전)
let host=null,api=null,name='',gl=null,tex=[],bank=new Map(),banked='',bus=null,level=.5,voices=0,last=0,pace=16,slow=false,turn=false,spent=0,mean=0;
let helper=null,busy=false,late=0,asks=[],asked=null,done=[],epoch=0,first=true;
const zipped='DecompressionStream'in window,script=id=>`jobs/${id}.js`+(zipped?'.gz':'');
const read=async(file,tell)=>{const s=flow(file,tell);return new Response(file.endsWith('.gz')?s.pipeThrough(new DecompressionStream('gzip')):s)};

// ---- 소리
function makeBus(c){
  const sfx=c.createGain(),air=c.createGain(),room=c.createConvolver(),wet=c.createGain(),out=c.createGain(),n=Math.floor(c.sampleRate*1.2),ir=c.createBuffer(2,n,c.sampleRate);
  const a=Math.exp(-6/c.sampleRate),b=Math.exp(-5.5/c.sampleRate),up=c.sampleRate*.02;
  for(let k=0;k<2;k++){const d=ir.getChannelData(k);let low=0,p=.3,q=1;for(let i=0;i<n;i++){low+=(Math.random()*2-1-low)*(.05+p);d[i]=low*q*Math.min(1,i/up);p*=a;q*=b}} // 돌벽에 울리는 짧은 잔향
  room.buffer=ir;wet.gain.value=.5;sfx.connect(out);air.connect(room).connect(wet).connect(out);out.gain.value=level;out.connect(c.destination);return {c,sfx,air,out}}
function play(n,g,{rate,pan,wet}){
  const b=bank.get(n),c=sound;if(!b||!c||c.state!=='running'||voices>28)return null;
  ready();
  const s=c.createBufferSource(),v=c.createGain(),p=c.createStereoPanner(),w=c.createGain();
  s.buffer=b;s.playbackRate.value=rate;v.gain.value=g;p.pan.value=pan;w.gain.value=wet;s.connect(v).connect(p);p.connect(bus.sfx);p.connect(w).connect(bus.air);
  voices++;s.onended=()=>{voices--;p.disconnect();w.disconnect()};s.start();return {s,v}}
function stop(h){const now=sound.currentTime;h.v.gain.setTargetAtTime(0,now,.018);try{h.s.stop(now+.15)}catch{}}
const ready=()=>{if(sound&&bus?.c!==sound)bus=makeBus(sound)};
// 소리는 시작을 막지 않게 뒤에서 조금씩 푼다.
async function unpack(id){
  if(banked===id||!sound)return;banked=id;const mine=bank=new Map(),all=packs.get(id),head=new DataView(all).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,head)));
  const work=async()=>{for(let one;one=list.shift();){if(bank!==mine)return;try{mine.set(one[0],await sound.decodeAudioData(all.slice(4+head+one[1],4+head+one[1]+one[2])))}catch(e){console.warn('소리를 풀지 못함',one[0],e)}}};
  await Promise.all([work(),work(),work()])}

// ---- 그림
// 그림이 있는 네모만 올린다. px는 색에 투명도를 곱하지 않은 점들이다.
function put({k,x,y,w,h,px,row,left,top}){
  const was=gl.lean?gl.lean.bound():gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,tex[k]);
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,row);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,left);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,top);
  gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(px.buffer));
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);gl.bindTexture(gl.TEXTURE_2D,was)}
function blank(){for(let k=0;k<3;k++)put({k,x:0,y:0,w:640,h:360,px:new Uint8Array(640*360*4),row:640,left:0,top:0});host.used=[null,null,null]}
// 일꾼. 한 번에 한 장면만 맡기고, 다 되면 그동안 밀린 입력과 가장 새로운 카메라 자리를 준다.
function hire(){
  if(helper!==null)return;helper=false;if(typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.getContext)return;
  try{helper=new Worker('jobs/worker.js'+V)}catch(e){console.warn('그림 일꾼을 쓰지 못함',e);return}
  helper.onerror=e=>{e.preventDefault?.();fire(e.message)};
  helper.onmessage=({data:d})=>{busy=false;if(d.epoch===epoch){done.push(d);spent=Math.max(spent*.98,d.ms);mean+=(d.ms-mean)*.05}send()}}
function fire(why){console.warn('그림 일꾼이 멈춤. 여기서 그린다.',why);if(helper)helper.terminate();helper=false;busy=false;asks=[];asked=null;done=[];if(gl&&host)blank()}
function send(){if(busy||!asked||!helper)return;busy=true;late=0;const [x,y,n]=asked;asked=null;helper.postMessage({ops:asks,at:[x,y],n,epoch});asks=[]}
const tell=(...a)=>{if(helper)asks.push(a)};
// 다 된 그림 하나를 올리고 번호를 돌려준다: 그린 장(1 바닥, 2 몸, 4 앞), 더 있으면 8, 차례×16
function take(){const d=done.shift();if(!d)return 0;d.cuts.forEach(put);return d.bits|(done.length?8:0)|d.n<<4}

window.sunyuJob={
  has:id=>`jobs/${id}.snd` in SIZES,
  size:id=>SIZES[script(id)]+SIZES[`jobs/${id}.snd`],
  async load(id,tell){
    if(packs.has(id))return;
    const [code,all]=await Promise.all([window.sunyuJobs?.[id]?'':read(script(id),tell).then(r=>r.text()),read(`jobs/${id}.snd`,tell).then(r=>r.arrayBuffer())]);
    if(code){hire();if(helper)helper.postMessage({code});const s=document.createElement('script');s.textContent=code;document.body.append(s);s.remove()}
    if(!window.sunyuJobs?.[id])throw Error('직업을 읽지 못함 '+id);packs.set(id,all)},
  // 맵에 설 때마다. a, b, c는 Godot이 만든 그림 세 장의 번호다.
  start(id,a,b,c,x,y){
    if(name!==id){host=sunyuHost(sunyuJobs[id],play,stop);api=host.api;name=id;asks=[]}
    ready();unpack(id);gl=cv.getContext('webgl2');tex=[a,b,c].map(n=>engine.rtenv.GL.textures[n]);api.reset(x,y);
    epoch++;done=[];asked=null;first=true;tell('start',id,x,y);blank()},
  reset(x,y){api.reset(x,y);tell('reset',x,y)},
  look(x,y,lock){api.look(x,y,lock);tell('look',x,y,lock)},
  press(on){api.press(on);tell('press',on)},
  letGo(){if(api){api.letGo();tell('letGo')}},
  use(i){tell('use',i);return api.use(i)},
  step(ms,gx,gy,x,y,fast,foes){tell('step',ms,gx,gy,x,y,fast,foes);return api.step(ms,gx,gy,x,y,fast,foes)},
  // 카메라의 왼쪽 위와 게임이 매긴 차례(0이면 다 된 그림만 받는다). take()의 번호를 돌려준다.
  draw(x,y,n){
    const now=performance.now(),gap=now-last;last=now;if(gap<200)pace+=(gap-pace)*.05;
    if(helper&&!first){
      if(n){api.see(x,y);asked=[x,y,n];if(busy&&++late>400)fire('답이 없음');send()}
      if(helper)return take()}
    if(!n)return 0;
    // 일꾼이 없으면 여기서 그린다. 느린 기기에서는 몸과 이펙트를 번갈아 그려 한 장면의 일을 반으로 나눈다.
    // 맵에 선 첫 장면은 일꾼이 있어도 여기서 그린다. 바로 창이 열려 게임이 멈춰도 주인공이 보인다.
    slow=slow?pace>20:pace>27;turn=!turn;const bits=api.draw(x,y,first&&helper?2:slow&&!first?turn?2:5:7);first=false;
    host.cut(bits,api.still()?api.near():null).forEach(put);const took=performance.now()-now;if(!helper){spent=Math.max(spent*.98,took);mean+=(took-mean)*.05}return bits|n<<4},
  take,
  just(){api.just();tell('just')},
  hurt(){api.hurt();tell('hurt')},
  guard(n){tell('guard',n);return api.guard(n)},
  cools:()=>api.cools(),
  volume(v){level=v*.5;if(bus)bus.out.gain.value=level},
  // 시험용
  peek:()=>({...api.peek(),name,pace,slow,spent,mean,voices,sounds:bank.size,helper:!!helper,waiting:late}),
  fire,
};
})();
