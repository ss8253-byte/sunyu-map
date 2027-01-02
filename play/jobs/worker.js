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
// 직업의 그림을 게임과 따로 그리는 일꾼(Web Worker). 게임이 준 입력을 똑같이 따라 계산해 그리고, 그림이 있는 네모만 돌려준다.
// 그리는 일이 아무리 오래 걸려도 게임의 움직임은 멈추지 않는다. 앞에는 host.js가 붙는다(page.py).
self.window=self;self.CanvasRenderingContext2D=self.OffscreenCanvasRenderingContext2D;
// 일꾼에는 그림 요소가 없어서, 받은 그림을 담은 그림판으로 대신한다.
self.Image=class extends OffscreenCanvas{
  constructor(){super(1,1);this.complete=false}
  set src(u){fetch(u).then(r=>r.blob()).then(b=>createImageBitmap(b)).then(b=>{this.width=b.width;this.height=b.height;this.getContext('2d',{willReadFrequently:true}).drawImage(b,0,0);b.close();this.complete=true}).catch(e=>console.warn('그림을 풀지 못함',e))}
};
let host=null,api=null,name='';
const own={
  start(id,x,y){if(name!==id){host=sunyuHost(sunyuJobs[id],null,null);api=host.api;name=id}api.reset(x,y);host.used=[[0,0,640,360],[0,0,640,360],[0,0,640,360]]},
};
onmessage=({data:d})=>{
  if(d.code){(0,eval)(d.code);return}
  const from=performance.now();
  for(const [f,...a] of d.ops)(own[f]||api[f]).apply(api,a);
  const [x,y]=d.at,bits=api.draw(x,y),cuts=host.cut(bits,api.still()?api.near():null);
  postMessage({bits,cuts,n:d.n,epoch:d.epoch,ms:performance.now()-from},cuts.map(c=>c.px.buffer))};
