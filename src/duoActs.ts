// The eye and Claude Code's crab act out a game's genres between them, from the edge of the screen to the bar beside the eye.
// Each act is a pose at a time: nothing here knows of the page, `duo.ts` draws it.
// The eye is 100 units across; feet stand at 102 and the bar is at 238, whatever the size of the screen.

type Beat = [at: number, value: number];
export interface Pose {
  /** Seconds the act takes. */ T: number;
  /** What the lid turns into, and how far it has. */ shape: string; m: number;
  /** How far the eye has made room, and the stage it then has. */ near: number; span: [number, number];
  tint: number[]; ex: number; ey: number; er: number; es: number; eo: number; gx: number; gy: number;
  /** The pupil: moved by, moved by, sized. */ ball: [number, number, number];
  /** The shape turns about its pivot by this, as it is or by the share it has become itself. */ sw: number; swm?: number; pivot: [number, number]; lean: number;
  cx: number; cy: number; cr: number; cs: number; run: boolean; sit: boolean; sq: number; prop: string; pr: number; drop: number; claw: number; wide: number; shut: number; look: number;
  sparks: [at: number, x: number, y: number, size: number][];
  mark: number; mx?: number; my?: number; behind: boolean; blink: boolean; jolt: number;
  /** The act's own clock, which `beats` may bend. */ u: number;
  /** Drawn behind both, over the eye and over all; on the eye, below and above; and on the crab. */
  back: string; over: string; front: string; under: string; worn: string; hold: string; hat: string; wings: string;
}
interface Plan { T: number; off: number; on?: number; shape: string; dot: [number, number, number]; tint: number[]; x: number; play(t: number, a: Pose): void }
interface Opening { T: number; back: [number, number]; start: number; up: number; leap: number; sly?: boolean; until: number; run(t: number): boolean; cx(t: number): number; look(t: number): number; pr?(t: number): number; beats: Beat[] }

const made = (own: Partial<Pose>): Pose => ({
  T: 0, shape: "lid", m: 0, near: 0, span: [-26, 238], tint: [0, 0, 0], ex: 0, ey: 0, er: 0, es: 1, eo: 1, gx: 0, gy: 0, ball: [0, 0, 1], sw: 0, pivot: [58, 60], lean: 0,
  cx: 0, cy: 0, cr: 0, cs: 1, run: false, sit: false, sq: 0, prop: "none", pr: 0, drop: 0, claw: 0, wide: 0, shut: 0, look: -1, sparks: [], mark: 0, behind: false, blink: false, jolt: 0, u: 0,
  back: "", over: "", front: "", under: "", worn: "", hold: "", hat: "", wings: "", ...own,
});

/** Outlines that are the acts' own, of 96 points as those in `shapes.ts`. */
export const OWN: Record<string, number[]> = {
  fishingR: [32,28,35,26.8,38,25.5,41,24.3,44,23,47,21.8,50,20.5,53,19.3,56,18,59.2,19.3,62.5,20.5,65.7,21.8,69,23,72.2,24.3,75.5,25.5,78.7,26.8,82,28,84.2,30.8,86.5,33.5,88.7,36.3,91,39,93.2,41.8,95.5,44.5,97.7,47.3,100,50,97.7,52.8,95.5,55.5,93.2,58.3,91,61,88.7,63.8,86.5,66.5,84.2,69.3,82,72,78.7,73.3,75.5,74.5,72.2,75.8,69,77,65.7,78.3,62.5,79.5,59.2,80.8,56,82,53,80.8,50,79.5,47,78.3,44,77,41,75.8,38,74.5,35,73.3,32,72,29.6,69.2,27.2,66.4,24.8,63.6,22.4,60.8,20,58,17.4,60.4,14.8,62.8,12.2,65.2,9.6,67.6,7,70,4.4,72.4,1.8,74.8,-0.8,77.2,-3.4,79.6,-6,82,-5.1,78.4,-4.2,74.9,-3.3,71.3,-2.4,67.8,-1.6,64.2,-0.7,60.7,0.2,57.1,1.1,53.6,2,50,1.1,46.4,0.2,42.9,-0.7,39.3,-1.6,35.8,-2.4,32.2,-3.3,28.7,-4.2,25.1,-5.1,21.6,-6,18,-3.4,20.4,-0.8,22.8,1.8,25.2,4.4,27.6,7,30,9.6,32.4,12.2,34.8,14.8,37.2,17.4,39.6,20,42,22.4,39.2,24.8,36.4,27.2,33.6,29.6,30.8],
  helm: [85.9,22.3,88.5,25.0,90.4,28.4,92.2,31.8,94.0,35.1,93.3,37.0,89.5,37.0,85.7,37.0,81.8,37.0,78.0,37.0,74.2,37.0,70.3,37.0,66.5,37.0,62.7,37.0,58.9,37.0,55.2,37.6,52.2,39.9,49.1,42.2,48.0,45.4,48.0,49.3,48.0,53.1,48.7,56.5,51.8,58.8,54.9,61.1,58.4,62.0,62.2,62.0,66.0,62.0,69.9,62.0,73.7,62.0,77.5,62.0,81.3,62.0,85.2,62.0,89.0,62.0,92.8,62.0,93.6,64.6,93.1,68.4,92.5,72.2,92.0,76.0,89.9,79.2,87.8,82.4,85.6,85.5,83.2,88.4,79.8,90.1,76.4,91.8,73.0,93.5,69.5,95.2,65.9,96.2,62.1,96.5,58.3,96.8,54.4,97.1,50.6,97.5,46.8,97.8,43.0,97.9,39.2,97.4,35.4,96.9,31.6,96.5,27.8,95.9,24.6,93.9,21.3,92.0,18.0,90.0,17.1,86.3,16.3,82.5,15.5,78.8,14.6,75.1,13.8,71.3,13.0,67.6,12.8,63.8,12.6,60.0,12.4,56.1,12.2,52.3,12.0,48.5,12.9,44.8,13.9,41.1,14.9,37.4,16.0,33.7,17.0,30.0,19.4,27.1,21.9,24.2,24.4,21.3,26.9,18.4,29.9,16.1,33.3,14.5,36.8,12.9,40.3,11.3,43.8,9.9,47.6,9.7,51.5,9.5,55.3,9.3,59.1,9.1,62.8,9.9,66.4,11.0,70.1,12.2,73.7,13.3,77.1,14.9,80.1,17.4,83.0,19.8],
  kart: [30.6,66.0,33.8,66.0,36.9,66.0,40.0,66.0,43.2,66.0,46.3,66.0,49.5,66.0,52.6,66.0,55.7,66.0,58.9,66.0,62.0,66.0,65.2,66.0,68.3,66.0,71.4,66.0,74.6,66.0,77.7,66.0,80.8,66.0,84.0,66.0,87.1,66.0,90.3,66.0,93.4,66.0,96.5,66.6,99.5,67.4,102.5,68.1,105.6,68.9,108.2,70.6,110.7,72.5,113.2,74.4,112.4,76.4,110.0,78.4,107.4,80.0,104.3,80.0,101.1,80.0,98.0,80.0,94.8,80.0,91.7,80.0,88.6,80.0,85.4,80.0,82.3,80.0,79.2,80.0,76.0,80.0,72.9,80.0,69.7,80.0,66.6,80.0,63.5,80.0,60.3,80.0,57.2,80.0,54.0,80.0,50.9,80.0,47.8,80.0,44.6,80.0,41.5,80.0,38.3,80.0,35.2,80.0,32.1,80.0,28.9,80.0,25.8,80.0,22.6,80.0,19.5,80.0,16.4,80.0,13.2,80.0,10.1,80.0,7.0,80.0,3.9,79.9,1.9,77.5,-0.1,75.0,-0.8,72.2,-0.4,69.1,0.0,66.0,-0.5,62.9,-1.0,59.8,-1.6,56.7,-2.1,53.6,-2.6,50.5,-3.4,47.5,-5.4,45.1,-7.4,42.7,-5.8,42.0,-2.7,42.0,0.5,42.0,3.6,42.0,6.7,42.0,9.9,42.0,13.0,42.0,13.7,44.1,13.1,47.2,13.3,50.3,13.6,53.5,13.9,56.6,14.3,59.7,14.7,62.8,15.0,65.9,18.1,66.0,21.2,66.0,24.4,66.0,27.5,66.0],
};

const ease=(x: number)=>x*x*(3-2*x);
/** The value at t, eased between the two around it. */
export const k=(t: number,...p: Beat[])=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];return x+(y-x)*ease((t-a)/(b-a))}return p[p.length-1][1]};
const hop=(t: number,a: number,b: number,h: number)=>t>a&&t<b?-h*4*((t-a)/(b-a))*(1-(t-a)/(b-a)):0;
const lin=(t: number,a: number,b: number)=>Math.max(0,Math.min(1,(t-a)/(b-a))),TAU=Math.PI*2;

const scene=(o: Plan)=>(t: number): Pose=>{const m=k(t,[o.on??.34,0],[(o.on??.34)+.2,1],[o.off,1],[o.off+.18,0]),d=o.dot,p=o.off+.16;
 const a=made({T:o.T,shape:o.shape,m,near:k(t,[.34,0],[.54,1],[o.T-.24,1],[o.T,0]),span:[-26,238],tint:o.tint,ex:0,ey:hop(t,.34,.54,14)+hop(t,p,p+.2,15)+hop(t,p+.22,p+.38,8),er:k(t,[p,0],[p+.1,-8],[p+.3,-8],[p+.42,0]),es:1,eo:1,
  gx:t<.18?0:k(t,[.18,0],[.28,8],[p+.3,8],[o.T,0]),gy:0,ball:[(d[0]-50)*m,(d[1]-50)*m,1+(d[2]/25-1)*m],sw:0,swm:1,pivot:[50,50],
  cx:k(t,[0,215],[.24,166],[.36,166],[.56,o.x]),cy:0,cr:0,run:t<.24||t>.34&&t<.56,sq:0,prop:"none",pr:0,claw:0,wide:0,shut:0,look:-1,cs:1,sparks:[[p+.03,50,50,3.4]],mark:0,behind:false,u:t});
 o.play(t,a);return a};
/** Thrown behind the bar. */
const fling=(a: Pose,t: number,at: number,long: number,high: number,turn: number)=>{if(t<at)return;const q=Math.min(1,(t-at)/long);a.cx+=q*(300-a.cx);a.cy-=high*4*q*(1-q);a.cr+=turn*q;a.run=false;a.claw=1;a.wide=1};
const flee=(a: Pose,t: number,at: number,long: number)=>{if(t<at)return;const q=Math.min(1,(t-at)/long);a.cx+=q**1.3*(290-a.cx);a.run=true;a.look=1};
const puffs=(t: number,at: number,x: number,y: number,n=4,dir=1)=>{let s="";for(let i=0;i<n;i++){const q=(t-at-i*.07)/.4;if(q>0&&q<1)s+=`<circle cx="${x-dir*q*22+i*5*dir}" cy="${y-q*12}" r="${3+q*8}" fill="#cfd8ee" opacity="${.5*(1-q)}"/>`}return s};
const mini=(x: number,y: number,s=.14,r=0,o=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-135 -150)" opacity="${o}" fill="#d97757"><path d="M45 0H225V120H45ZM15 50H45V80H15ZM225 50H255V80H225ZM60 112h15v38h-15ZM90 112h15v38h-15ZM165 112h15v38h-15ZM195 112h15v38h-15Z"/><path d="M75 30h15v32h-15ZM180 30h15v32h-15Z" fill="#14100f"/></g>`;
const word=(x: number,y: number,s: string,size: number,fill: string,z=1,r=0,o=1)=>z<=0?"":`<text transform="translate(${x} ${y}) rotate(${r}) scale(${z})" text-anchor="middle" font-size="${size}" font-family="system-ui,sans-serif" font-weight="900" fill="${fill}" opacity="${o}">${s}</text>`;
const pop=(t: number,at: number,out: number)=>k(t,[at,0],[at+.1,1.25],[at+.18,1],[out,1],[out+.12,0]);

const ACTS: Record<string, (t: number) => Pose>={
 action(t){const m=k(t,[1.05,0],[1.4,1],[6.05,1],[6.45,0]);
  return made({T:8,shape:"sword",m,span:[-26,238],tint:[255,122,69],
   ex:k(t,[1.75,0],[1.9,7],[2.2,0],[3.9,-5],[4.05,14],[4.6,0]),ey:hop(t,5.62,6,20)+hop(t,6.55,6.85,17)+hop(t,6.9,7.18,11),er:k(t,[6.4,0],[6.6,-9],[7.1,-9],[7.35,0]),es:k(t,[6.4,1],[6.65,1.1],[7.1,1.1],[7.35,1]),eo:1,
   gx:k(t,[4.1,7],[4.6,9],[5.6,9],[6,2],[6.5,9],[7.2,9],[7.7,0]),gy:k(t,[5.5,0],[5.8,-7],[6.3,-7],[6.6,-3],[7.4,0]),
   ball:[-14*m,12*m,1-.14*m],
   // beaten, it twirls the sword once, holds it up, and is itself again
   sw:t>5.5?k(t,[5.5,14],[5.72,-6],[6.05,-6]):k(t,[1.4,8],[1.7,-32],[1.87,42],[2.15,10],[2.5,-28],[2.72,96],[3,100],[3.25,28],[3.42,38],[3.65,-46],[3.95,-46],[4.08,66],[4.45,14],[4.9,14],[5.5,374]),
   cx:k(t,[1.2,137],[1.87,137],[2.05,145],[2.45,140],[3.4,132],[3.6,146],[4.0,138],[4.07,140])+(t>4.07?Math.min(1,(t-4.07)/.62)*150:0),
   cy:hop(t,2.5,3.4,58)+hop(t,4.07,4.72,52),
   cr:k(t,[1.87,0],[2,9],[2.3,0],[4.07,0])+(t>4.07?(t-4.07)*760:0),
   run:false,sq:k(t,[3.38,0],[3.46,.2],[3.65,0]),
   prop:"stick",pr:k(t,[1.2,10],[1.65,48],[1.87,-44],[2.15,8],[2.6,-14],[3.2,26],[3.42,-46],[3.7,30],[3.95,56],[4.08,-40],[4.4,20]),
   claw:k(t,[4.05,0],[4.15,1]),wide:k(t,[4.05,0],[4.12,1]),shut:0,look:-1,
   sparks:[[1.87,103,38,1],[3.42,104,34,1],[4.08,108,44,2],[5.8,60,-26,1.5],[6.62,50,44,3.4]],behind:false})},
 horror(t){const m=k(t,[.4,0],[1.05,1],[6.75,1],[7.2,0]),shy=t>3.25&&t<4.05,laugh=t>6.2&&t<6.8?Math.sin((t-6.2)*30):0;
  return made({T:8.7,shape:"horror",m,span:[-66,238],tint:[176,132,255],
   ex:k(t,[1,0],[1.8,8],[2.9,6],[3.9,-8],[4.12,-20],[4.5,2],[5.2,4],[6.6,0])+laugh*1.6,
   ey:k(t,[.6,0],[1.1,-12],[3.9,-22],[4.12,-8],[4.6,-16],[4.95,-16],[5.2,2],[5.6,2],[5.85,-32],[6.1,-32],[6.3,0])+m*Math.sin(t*3.4)*k(t,[4.6,3.5],[5,0])-Math.abs(laugh)*6+hop(t,7.3,7.6,17)+hop(t,7.65,7.92,11),er:k(t,[3,0],[3.8,-8],[4.12,-13],[4.5,0],[5.6,0],[5.85,7],[6.1,7],[6.3,0],[7.15,0],[7.35,-9],[7.85,-9],[8.1,0]),
   es:k(t,[3.9,1],[4.12,1.24],[4.5,1.12],[5.6,1.12],[6.8,1],[7.15,1],[7.4,1.1],[7.85,1.1],[8.1,1]),eo:k(t,[.9,1],[1.4,.34],[3,.34],[3.6,.8],[4.05,1]),
   gx:k(t,[.8,0],[1.1,8],[2.1,0],[3,-8],[4.5,-8],[5,0],[6.2,0],[6.4,9],[7.9,9],[8.4,0]),gy:k(t,[1.6,2],[2.2,8],[4.2,6],[4.9,9],[6.1,10],[6.4,0],[7.3,-4],[8.1,0]),
   ball:[0,-8*m,1-.4*m],sw:0,
   cx:k(t,[1.55,176],[2,138],[2.2,138],[2.95,-18],[4.1,-18],[4.45,-30])+(t>4.6?Math.min(1,(t-4.6)/.45)*85:0),
   cy:hop(t,4.1,4.45,56)+(t>4.6&&t<5.05?-Math.abs(Math.sin((t-4.6)*14))*10:0)-k(t,[4.95,0],[5.15,9],[5.35,16]),cr:shy?Math.sin(t*52)*1.8:t>4.6&&t<5?9:t>=5?Math.sin(t*55)*2.4:0,
   run:t<1.35||t>1.6&&t<2||t>2.2&&t<2.9||t>4.55&&t<5.05,sq:k(t,[3.9,0],[4.08,.18],[4.14,0],[4.44,0],[4.5,.24],[4.6,0]),
   prop:"lamp",pr:Math.sin(t*5)*6,drop:k(t,[4.1,0],[4.5,1]),
   claw:k(t,[4.05,0],[4.15,1]),wide:k(t,[3.2,0],[3.3,.4],[4.05,.4],[4.13,1]),shut:0,cs:k(t,[5.4,1],[5.58,0]),
   look:k(t,[3.3,-1],[3.8,1]),sparks:[[7.42,50,44,3.4]],behind:t>4.47})},
 fighting:scene({T:3.1,off:2.3,shape:"fighting",dot:[62,46,16],tint:[255,92,92],x:172,play(t,a){
  // the crab's glove, in its own units: how far out, how high, how big, how turned
  const gx=k(t,[0,-34],[.6,-20],[.68,-20],[.75,-158],[.88,-34],[1.06,-10],[1.14,-122],[1.24,-30],[1.32,120],[1.46,150],[1.58,150],[1.68,-60],[1.76,-190],[1.88,-90]),
   gy=k(t,[0,40],[.68,24],[.75,8],[.88,24],[1.06,24],[1.14,2],[1.24,24],[1.46,-96],[1.58,-96],[1.68,-176],[1.76,-120],[1.88,40]),
   gs=k(t,[0,1.45],[1.26,1.45],[1.42,2.3],[1.5,2.1],[1.86,2.1],[2,1.45]),gr=k(t,[1.24,0],[1.46,100],[1.58,110],[1.68,20],[1.76,-40],[1.88,-20]);
  const shake=t>1.42&&t<1.58?Math.sin(t*110)*4:0;
  a.hold=`<path d="M30 74Q${(30+gx)/2+10} ${(74+gy)/2+16} ${gx+34} ${gy}" stroke="#d97757" stroke-width="24" stroke-linecap="round" fill="none"/><g transform="translate(${gx+shake} ${gy}) rotate(${gr}) scale(${gs})"><rect x="26" y="-31" width="25" height="62" rx="8" fill="#fff"/><path d="M30-39C8-56-34-56-52-34-66-14-64 24-44 38-24 50 12 48 30 37Z" fill="#2f86ff"/><path d="M-34 6C-30-10-4-12 6 0 14 14 4 28-14 27-28 26-37 18-34 6Z" fill="#1b63d6"/><path d="M-44-22Q-32-40-8-41" stroke="#a9d0ff" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
  a.sw=90*a.m;a.claw=0;
  a.ex=k(t,[.72,0],[.8,-20],[.9,-14],[.96,34],[1.04,0],[1.08,-8],[1.14,20],[1.24,-10],[1.4,-14],[1.86,4],[1.96,66],[2.12,54],[2.3,0]);
  a.er+=k(t,[.72,0],[.8,-18],[.92,0],[1.4,0],[1.5,-8],[1.62,0],[1.86,14],[1.96,-22],[2.2,0]);
  a.es=k(t,[1.54,1],[1.64,.64],[1.78,.64],[1.88,1.1],[1.96,1.18],[2.2,1]);a.ey+=k(t,[1.54,0],[1.64,22],[1.84,24],[1.96,-22],[2.12,-16],[2.3,0]);
  a.cx+=k(t,[.68,0],[.75,-14],[.9,0],[.95,0],[1.02,16],[1.1,-6],[1.18,12],[1.3,0],[1.5,8],[1.68,-14],[1.78,-26],[1.94,-22]);
  a.cr=k(t,[.68,0],[.75,-8],[.88,0],[.95,0],[1.02,14],[1.12,-8],[1.2,8],[1.3,0],[1.46,14],[1.58,16],[1.7,-14],[1.8,-20],[1.94,-14]);a.wide=k(t,[.94,0],[.97,.7],[1.1,0],[1.76,0],[1.82,1]);
  fling(a,t,1.95,.45,62,900);a.sparks.push([.75,88,56,1.3],[.96,136,62,1.2],[1.14,112,54,2],[1.95,146,46,2.4]);
  const z=k(t,[2.02,0],[2.12,1.25],[2.2,1],[2.42,1],[2.54,0]);a.front=`<text transform="translate(166 56) rotate(-9) scale(${z})" text-anchor="middle" font-size="36" font-family="system-ui,sans-serif" font-weight="900" fill="#ffd45c">K.O.</text>`}}),
 shooter:scene({T:3,off:2.2,shape:"shooter",dot:[50,50,14],tint:[255,84,84],x:190,play(t,a){
  // wings pop out, then it is up in the sky, dodging; the sight chases it
  const g=k(t,[.36,0],[.5,1.2],[.56,1]),dead=t>=1.74,beat=dead?.25+.1*Math.sin(t*60):Math.sin(t*34),up=k(t,[.5,0],[.78,1]);
  const wing=`<path d="M0 0C-34-62-96-84-150-70-132-60-128-50-134-38-116-38-108-28-110-14-92-18-82-8-80 6-60 0-40 10-34 24-20 26-6 22 0 14Z" fill="#fff"/><path d="M-16-4C-44-40-84-54-118-54M-16 4C-40-16-66-24-92-24" stroke="#b9c8ee" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  a.wings=g>0?`<g transform="translate(64 40) scale(${g} ${g*(.35+.75*beat)})">${wing}</g><g transform="translate(206 40) scale(${-g} ${g*(.35+.75*beat)})">${wing}</g>`:"";
  a.behind=t>.56;if(t>.56){a.cx=k(t,[.56,190],[.86,150],[1.08,96],[1.3,166],[1.48,196],[1.74,140]);a.cr=k(t,[.56,0],[.8,-10],[1.08,-12],[1.2,12],[1.48,8],[1.6,-10],[1.74,0]);a.run=false}
  a.cy=k(t,[.5,0],[.8,-58],[1.08,-44],[1.3,-70],[1.48,-42],[1.74,-60])+(up?Math.sin(t*34)*2.4*up:0);a.shut=t>1.24&&t<1.42||t>1.0&&t<1.12?1:0;a.wide=k(t,[1.6,0],[1.66,1]);a.look=t>1.2?-1:-.4;
  a.ex=k(t,[.56,0],[.94,60],[1.04,66],[1.36,132],[1.46,118],[1.66,88],[1.74,90],[1.9,90],[2.2,0]);a.ey+=k(t,[.56,0],[.94,-26],[1.04,-24],[1.36,-14],[1.46,-44],[1.66,-36],[1.74,-40],[1.9,-40],[2.2,0]);
  a.es=k(t,[.5,1],[.8,.6],[1.9,.6],[2.2,1])*(1+.2*hop(t,1.04,1.14,-1)+.2*hop(t,1.44,1.54,-1)+.25*hop(t,1.73,1.85,-1));a.gx=0;
  const cloud=(x: number,y: number,s: number,o: number)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o*k(t,[.5,0],[.7,1],[2.1,1],[2.3,0])}" fill="#8fa6d8"><circle r="11"/><circle cx="14" cy="-6" r="14"/><circle cx="30" r="11"/><rect x="-6" y="0" width="42" height="11" rx="5"/></g>`;
  a.back=cloud(16-t*9,18,.9,.22)+cloud(196-t*12,2,1,.2)+cloud(110-t*7,74,.75,.14);
  for(const[at,x,y]of[[1.04,116,30],[1.44,170,8],[1.74,140,14]]){const u=(t-at)/.09;if(u>0&&u<1)a.front+=`<path d="M${60+(x-60)*u*.8} ${108+(y-108)*u*.8}L${60+(x-60)*Math.min(1,u*.8+.25)} ${108+(y-108)*Math.min(1,u*.8+.25)}" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/>`}
  // hit: feathers fly and it spirals down behind the bar
  if(dead){const q=Math.min(1,(t-1.74)/.56);a.cx=140+q*170;a.cy=-60-26*Math.sin(q*Math.PI*.55)+84*q*q;a.cr=700*q;a.claw=1;a.wide=1;
   for(let i=0;i<7;i++){const p=(t-1.74)/(.7+i*.05);if(p<1)a.front+=`<path transform="translate(${140+(i-3)*24*Math.sqrt(p)+Math.sin(p*9+i*2)*7} ${16+(i*29%5-2)*13*Math.sqrt(p)+p*p*58}) rotate(${i*50+p*160})" d="M-8 0Q0-6 8 0 0 6-8 0Z" fill="#fff" opacity="${1-p*p}"/>`}}
  a.sparks.push([1.04,104,24,1],[1.44,170,6,1],[1.74,140,14,2.4])}}),
 rpg:scene({T:3.4,off:2.6,shape:"helm",dot:[66,50,12],tint:[90,175,255],x:178,play(t,a){
  const g=k(t,[.62,0],[.72,.35],[.78,.25],[.92,1],[1.98,1],[2.14,0]),s=t<2?1+1.05*g:.5+1.55*g;a.cs=s;a.cx+=k(t,[.6,0],[.92,-2],[1.98,0],[2.1,8]);
  const m=a.m,jit=t>.62&&t<1.02?Math.sin(t*110)*2.4:0;a.cx+=jit;
  const horn='<path d="M58 6Q34-20 34-62 2-40 8-2 16 26 48 34Z" fill="#fff3da"/><path d="M34-62Q18-48 14-26L36-20Q32-40 34-62Z" fill="#ffb35c"/>',eye='<path d="M58 14L112 40 104 72 58 66Z" fill="#7a1f12"/><path d="M66 27L104 45 98 65 66 60Z" fill="#ffe14d"/><circle cx="84" cy="53" r="6" fill="#14100f"/>';
  a.hat=g>.02?`<g opacity="${Math.min(1,g*1.6)}"><g transform="translate(0 ${34*(1-g)}) scale(1 ${g})">${horn}<g transform="matrix(-1 0 0 1 270 0)">${horn}</g><path d="M92 2L108-30 124 2M120 2L136-40 152 2M148 2L164-30 180 2" fill="#a8452a"/></g>${eye}<g transform="matrix(-1 0 0 1 270 0)">${eye}</g><path d="M84 82H186L178 ${100+a.sq}Q135 ${112} 92 100Z" fill="#4a120b"/><path d="M92 82L101 102 110 82M126 82L135 98 144 82M160 82L169 102 178 82" fill="#fff"/></g>`:"";
  // roar, leap, two-claw smash on the shield
  a.claw=k(t,[.6,0],[.7,1],[1.02,1],[1.1,.2],[1.18,1],[1.26,1],[1.32,-.3],[1.5,.2],[1.7,.8]);a.cy+=hop(t,1.06,1.3,16);a.cx+=k(t,[1.06,0],[1.3,-22],[1.46,-22],[1.66,0]);a.cr=k(t,[.7,0],[.84,6],[1.04,0],[1.16,9],[1.3,-13],[1.5,0],[1.74,0],[1.8,14],[1.98,6],[2.1,0]);a.run=a.run&&t<.6;
  a.es=k(t,[.4,1],[.56,.78],[2.56,.78],[2.76,1]);
  a.ex=k(t,[.5,0],[.62,-6],[1.28,-6],[1.36,-22],[1.5,-14],[1.6,-10],[1.74,58],[1.92,66],[2.2,20],[2.6,0]);a.ey+=k(t,[1.28,0],[1.5,0],[1.58,12],[1.74,-44],[1.8,-40],[1.96,8],[2.04,6],[2.6,0]);a.er+=k(t,[1.28,0],[1.36,-13],[1.5,0],[1.62,-16],[1.74,-8],[1.86,20],[2.02,0]);
  const sw=k(t,[.5,-20],[.7,20],[1.1,24],[1.5,0],[1.62,-70],[1.74,-60],[1.86,125],[2.02,110],[2.24,8],[2.34,-6],[2.46,8]),sx=k(t,[1,82],[1.2,94],[1.46,94],[1.6,54]),sy=k(t,[1,84],[1.2,66],[1.46,66],[1.6,84]);
  a.under=`<g transform="translate(46 16) scale(${m})"><path d="M10 0C-4-30-40-28-56-6-62 6-60 24-50 34-48 18-38 8-24 8-12 6 0 8 10 8Z" fill="#ff5a4d"/></g><g transform="translate(96 80) rotate(${sw}) scale(${m})"><path d="M-6-14V-74L0-88 6-74V-14Z" fill="#eaf1ff"/><path d="M0-14V-82" stroke="#a9b9df" stroke-width="2.4"/><rect x="-17" y="-16" width="34" height="7" rx="3.5" fill="#ffc83d"/><rect x="-4" y="-10" width="8" height="18" rx="3" fill="#8a5a2c"/><circle cy="10" r="5" fill="#ffc83d"/></g>`;
  a.worn=`<g transform="translate(${sx} ${sy}) scale(${m*1.05})"><path d="M-23-26Q0-36 23-26V4Q20 26 0 38-20 26-23 4Z" fill="#ffc83d"/><path d="M-18-22Q0-30 18-22V3Q15 21 0 31-15 21-18 3Z" fill="#2f7bff"/><path d="M0-26V31M-18-2H18" stroke="#fff" stroke-width="5.5"/></g>`;
  // the cut
  a.behind=t>1.56;  const c=(t-1.77)/.2;if(c>0&&c<1)a.front=`<path d="M118 -8Q206 6 196 92 186 26 118 -8Z" fill="#fff" opacity="${1-c}"/>`;a.front+=puffs(t,1.3,118,102,4,1)+puffs(t,1.32,96,102,4,-1)+puffs(t,2,170,92,5,1)+puffs(t,2.02,190,92,5,-1);
  a.wide=k(t,[2,0],[2.08,1]);a.look=t>2.1?1:-1;a.cy+=hop(t,2.1,2.26,14);if(t>2.26)flee(a,t,2.26,.4);a.sparks.push([1.31,92,58,1.8],[1.8,168,40,2.6])}}),
 racing:scene({T:3.3,off:2.55,shape:"kart",dot:[46,53,17],tint:[255,176,60],x:178,play(t,a){
  // both drive to the right; the road runs, so they race on the spot
  const m=a.m,GO=.98,go=Math.max(0,t-GO),v=300*go*Math.min(1,go*3)+260*Math.max(0,Math.min(t,2.1)-1.42),spin=v*3.4;
  const wheel=(x: number,y: number,r: number,p: number)=>{const j=Math.min(1,Math.max(0,(m-p)/(1-p)));return`<g transform="translate(${x*j+(92-p*60)*(1-j)} ${y*j+(20+p*110)*(1-j)}) rotate(${spin}) scale(${r/16*Math.min(1,m*2.5)})"><circle r="16" fill="#f3f1ff"/><circle r="9.5" fill="#141826"/><path d="M0-9V9M-9 0H9" stroke="#f3f1ff" stroke-width="3"/><circle r="3.4" fill="#ffb03c"/></g>`};
  a.under=m>.02?`<g opacity=".72">${wheel(38,87,12,.1)+wheel(100,87,12,.35)}</g>`+(t>1.42&&t<2.12?`<g transform="translate(-2 74) scale(${1+.3*Math.sin(t*90)} 1)"><path d="M0-8Q-34-6-44 0-34 6 0 8Z" fill="#ff8a3d"/><path d="M0-4Q-18-3-24 0-18 3 0 4Z" fill="#ffe08a"/></g>`:""):"";a.worn=m>.02?wheel(14,91,14,.2)+wheel(76,91,14,.45):"";
  a.hold=`<path d="M-4 104q0-28 30-28h178q50 2 66 28v14H-4Z" fill="#3a8dff"/><rect x="-4" y="104" width="274" height="9" fill="#fff" opacity=".85"/>${[52,212].map(x=>`<g transform="translate(${x} 128) rotate(${spin})"><circle r="24" fill="#10131f" stroke="#aeb9d6" stroke-width="7"/><path d="M0-17V17M-17 0H17" stroke="#aeb9d6" stroke-width="5"/></g>`).join("")}`;
  a.run=false;a.sit=true;a.behind=t>.3;const lane=k(t,[.4,0],[.6,1],[2.5,1],[2.7,0]);a.cy=-9*lane+(go?Math.sin(t*70)*.8:0);a.ey+=go&&t<2.5?Math.sin(t*64)*.9:0;
  a.look=t>1.1&&t<1.5?-1:t<GO?-1:1;a.shut=t>1.14&&t<1.42?1:0;a.wide=k(t,[1.56,0],[1.64,1]);
  a.ex=k(t,[.98,0],[1.12,-6],[1.42,2],[1.5,-6],[1.98,104],[2.2,104],[2.55,0]);a.er+=k(t,[GO,0],[1.05,-7],[1.25,0],[1.42,0],[1.5,-9],[1.75,0]);
  a.cx+=k(t,[GO,0],[1.14,12],[1.42,14],[1.56,6],[2.12,-268]);if(t>2.3)a.cx=330;
  let r="";for(let i=0;i<9;i++)r+=`<rect x="${((i*36-v)%324+324)%324-60}" y="98" width="20" height="3.4" rx="1.7" fill="#fff" opacity=".5"/>`;
  if(go)for(let i=0;i<6;i++)r+=`<rect x="${((i*71-v*1.7)%330+330)%330-70}" y="${8+(i*29)%72}" width="${26+i*4}" height="1.8" rx=".9" fill="#cfe0ff" opacity="${.32*k(t,[1.1,0],[1.4,1],[2.2,1],[2.45,0])}"/>`;
  const f=238-(t-1.98)*620;if(t>1.98&&f>-60)for(let i=0;i<8;i++)for(let j=0;j<2;j++)r+=`<rect x="${f+j*8}" y="${92+i*3.4}" width="8" height="3.4" fill="${(i+j)%2?"#fff":"#1b2033"}"/>`;
  a.back=`<g opacity="${lane}"><rect x="-90" y="88" width="420" height="34" fill="#2a3047" opacity=".75"/>${r}</g>`+[0,1,2].map(i=>`<circle cx="${118+i*13}" cy="2" r="5" fill="${t>GO?"#5dff9b":t>.6+i*.12?"#ff5d5d":"#39415c"}" opacity="${k(t,[.5,0],[.56,1],[1.2,1],[1.35,0])}"/>`).join("");
  a.sparks.push([1.44,0,78,1.2])}}),
 sports:scene({T:3,off:2.3,on:1.72,shape:"cup",dot:[50,17,17],tint:[255,205,80],x:186,play(t,a){
  const g=k(t,[.36,0],[.54,1],[1.75,1],[1.95,0]);let n="";for(let i=0;i<5;i++)n+=`M${200+i*9} 40V102M200 ${52+i*12}H238`;a.back=`<g opacity="${g}"><path d="${n}" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/><path d="M200 102V40H238" stroke="#fff" stroke-width="4" fill="none"/></g>`;
  a.claw=k(t,[.5,0],[.6,1]);a.cx+=t>.54?Math.sin((t-.54)*16)*7:0;a.run=a.run||t>.54&&t<1.1;a.ey=hop(t,.34,.54,14)+hop(t,2.02,2.22,15)+hop(t,2.24,2.4,8);a.er=0;
  a.sw=k(t,[.6,0],[.78,24],[.88,-34],[1.05,0]);const go=lin(t,.86,1.08),bk=lin(t,1.08,1.6),x=t<1.08?go*138:138*(1-bk),y=t<1.08?go*24-Math.sin(go*Math.PI)*22:24*(1-bk)-Math.abs(Math.sin(bk*Math.PI*1.5))*34*(1-bk*.4);
  if(t<1.72)a.ball=[x,y,1-.34*k(t,[.84,0],[.9,1],[1.45,1],[1.6,0])];a.gx=t<.86?8:0;fling(a,t,1.08,.36,18,420);a.sparks=[[.86,74,50,1],[1.08,180,74,2],[2.02,50,40,3.4]]}}),
 platformer:scene({T:3.4,off:2.75,shape:"lid",dot:[50,50,25],tint:[92,214,110],x:150,play(t,a){
  // hand in hand through the wood: they walk on the spot and the trees go by
  const m=a.m,on=k(t,[.4,0],[.62,1],[2.7,1],[2.95,0]),go=Math.max(0,Math.min(t,2.5)-.72),v=135*go,walk=t>.72&&t<2.5,st=t*13;
  a.es=k(t,[.36,1],[.54,.74],[2.75,.74],[2.92,1]);a.ex=k(t,[.36,0],[.54,8],[2.75,8],[2.95,0]);a.ey-=k(t,[.36,0],[.54,2],[2.75,2],[2.9,0]);
  // the log comes to the eye first, then to the crab
  const log=238-(v-20),jumpE=.72+(238+20-56)/135,jumpC=.72+(238+20-150)/135;a.ey-=34*hop(t,jumpE-.19,jumpE+.19,-1);a.cy-=36*hop(t,jumpC-.19,jumpC+.19,-1);
  if(walk){a.ey-=Math.abs(Math.sin(st))*3;a.er+=Math.sin(st)*3;a.cr=Math.sin(st+1)*3}a.run=t<.24||t>.34&&t<.56||walk&&Math.abs(t-jumpC)>.19;a.shut=t>1.15&&t<1.4||t>2.05&&t<2.55?1:0;a.look=walk?(t<1.15||t>1.7?1:-1):-1;a.gx=t>1.5&&t<2.1?8:a.gx;
  const leg=(x: number,p: number)=>{const w=walk?Math.sin(st+p):0;return`<path d="M${x} 84L${x+w*9} ${112-Math.max(0,Math.cos(st+p))*(walk?7:0)}h7" stroke="#d9d2ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`};a.under=`<g opacity="${m}">${leg(40,0)}${leg(60,Math.PI)}</g>`;
  // hands
  const ax=50+a.ex+36*a.es,ay=60+a.ey+14*a.es,bx=a.cx-34,by=82+a.cy,hold=k(t,[.56,0],[.72,1],[2.5,1],[2.6,0]),sw=walk?Math.sin(st)*4:0,hx=ax+(bx-ax)*hold,hy=ay+(by-ay)*hold;
  if(hold>0)a.front=`<path d="M${ax} ${ay}Q${(ax+hx)/2} ${Math.max(ay,hy)+10*hold+sw} ${hx} ${hy}" stroke="#eef3ff" stroke-width="6.5" stroke-linecap="round" fill="none"/><circle cx="${hx}" cy="${hy}" r="5.6" fill="#fff"/>`;
  a.claw=k(t,[2.52,0],[2.6,1],[2.8,1]);if(t>2.52&&t<2.72)a.cr=Math.sin(t*50)*6;
  const span=360,at=(x: number,s: number)=>((x-v*s)%span+span)%span-70,tree=(x: number,h: number,w: number,c: string,d: string)=>`<g transform="translate(${x} 102)"><rect x="${-w*.09}" y="${-h*.3}" width="${w*.18}" height="${h*.3}" fill="#6b4a35"/><path d="M0 ${-h}L${w*.34} ${-h*.62}H${w*.2}L${w*.43} ${-h*.38}H${w*.26}L${w*.5} ${-h*.16}H${-w*.5}L${-w*.26} ${-h*.38}H${-w*.43}L${-w*.2} ${-h*.62}H${-w*.34}Z" fill="${c}"/><path d="M0 ${-h}L${w*.34} ${-h*.62}H${w*.2}L${w*.43} ${-h*.38}H${w*.26}L${w*.5} ${-h*.16}H0Z" fill="${d}"/></g>`;
  let s="";for(let i=0;i<9;i++)s+=tree(at(i*40+10,.35),78+(i*37)%26,44,"#1c4a42","#173d38");for(let i=0;i<6;i++)s+=tree(at(i*60+34,.7),100+(i*53)%22,58,"#2f8f5b","#26764c");
  s+=`<rect x="-90" y="101" width="420" height="20" fill="#2c6b3f"/><rect x="-90" y="101" width="420" height="4.5" fill="#6fd66f"/>`;
  for(let i=0;i<5;i++){const x=at(i*72+20,1);s+=`<g transform="translate(${x} 102)"><path d="M-4 0V-7H4V0Z" fill="#fff3da"/><path d="M-10-6Q0-22 10-6Z" fill="#ff5a4d"/><circle cx="-3" cy="-10" r="1.7" fill="#fff"/><circle cx="4" cy="-9" r="1.5" fill="#fff"/></g>`}
  s+=`<g transform="translate(${log} 102)"><rect x="-15" y="-16" width="30" height="17" rx="8" fill="#8a5a2c"/><circle cx="-8" cy="-7.5" r="8" fill="#d9a45c"/><circle cx="-8" cy="-7.5" r="4" fill="none" stroke="#8a5a2c" stroke-width="1.6"/></g>`;
  for(let i=0;i<7;i++)s+=`<circle cx="${at(i*51+8,.5)}" cy="${20+(i*23)%56+Math.sin(t*4+i)*5}" r="1.9" fill="#ffe98a" opacity="${.5+.5*Math.sin(t*7+i*2)}"/>`;
  a.back=`<g opacity="${on}">${s}</g>`;if(t>2.7)flee(a,t,2.7,.34)}}),
 puzzle:scene({T:2.7,off:1.95,shape:"puzzle",dot:[47,57,13],tint:[80,200,170],x:176,play(t,a){
  const q=lin(t,.66,.86),e=q*q*(3-2*q),out=k(t,[1.95,1],[2.1,0]),px=(a.cx-30)*(1-e)+78*e,py=-10*(1-e)+22*e-Math.sin(q*Math.PI)*16,seen=k(t,[.02,0],[.06,1]);
  a.back=`<g transform="translate(${px+a.ex} ${py+a.ey}) rotate(${(1-e)*Math.sin(t*20)*3} 30 34)" opacity="${seen*out}"><path d="M0 0H62V68H0V45A12 12 0 1 0 0 21Z" fill="#7fe0ff"/></g>`;
  a.claw=t<.7?1:k(t,[.7,1],[.8,0],[.98,0],[1.04,1],[1.42,1],[1.5,0]);a.cy+=hop(t,1,1.18,18)+hop(t,1.2,1.38,14);a.shut=t>1&&t<1.45?1:0;a.ey+=hop(t,.88,1.04,9);flee(a,t,1.5,.42);a.sparks.push([.86,92,54,2.2])}}),
 cooking:scene({T:3.4,off:2.65,shape:"cooking",dot:[50,60,14],tint:[255,140,90],x:192,play(t,a){
  const B=1.36,z=k(t,[.46,0],[.58,1.12],[.64,1]),h=k(t,[.7,0],[B,1]),boom=t-B,sh=t<B?Math.sin(t*(60+60*h))*3.2*h:0,lid=t<B&&t>.66?-Math.abs(Math.sin(t*(20+22*h)))*(3+9*h):0;
  let st="";for(let i=0;i<4;i++){const q=(t*(1.5+h)+i/4)%1;st+=`<path transform="translate(${-18+i*12} ${-46-q*(22+16*h)})" d="M0 8q-5-5 0-9t0-9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="${.6*Math.sin(q*Math.PI)}"/>`}
  // it boils over, swells and glows
  if(t<B)a.back=`<g transform="translate(${130+sh} 103) scale(${z*(1+.16*h*h)} ${z*(1+.1*h*h)})"><path d="M-22 0q4-${12+8*h} 10-4 4-${14+8*h} 11-3 5-${12+8*h} 11 0 6-8 10 7Z" fill="#ff8a3d"/><rect x="-29" y="-36" width="58" height="31" rx="7" fill="#7d8bb0"/><rect x="-29" y="-36" width="58" height="31" rx="7" fill="#ff4a2a" opacity="${.85*h*h}"/><rect x="-38" y="-30" width="76" height="6" rx="3" fill="#5c688c"/><g transform="translate(0 ${lid}) rotate(${lid?Math.sin(t*50)*5*h:0})"><rect x="-32" y="-41" width="64" height="7" rx="3.5" fill="#a5b2d4"/><circle cy="-44" r="4.5" fill="#5c688c"/></g>${z>.9?st:""}</g>`;
  // the crab leans in to look, then is hurled behind the bar
  a.cx+=k(t,[.72,0],[.95,-9],[1.2,-9],[1.3,-4]);a.cr=t<B?k(t,[.72,0],[.95,-9],[1.2,-9],[1.3,3]):0;a.look=-1;a.wide=k(t,[1.16,0],[1.24,1]);a.mark=k(t,[1.14,0],[1.2,1],[B,1],[B+.02,0]);a.mx=a.cx;a.my=44;fling(a,t,B,.5,58,1080);
  if(boom>0){
   const u=Math.min(1,boom/.42),g=1-(1-u)**3,cool=lin(t,B+.3,B+1),fade=1-lin(t,B+.85,B+1.25),mixc=(p: number[],q: number[])=>"rgb("+p.map((v,i)=>Math.round(v+(q[i]-v)*cool)).join()+")",hot=mixc([255,226,120],[196,204,226]),mid=mixc([255,150,50],[132,142,172]),low=mixc([226,66,34],[84,92,122]);
   const cy=84-78*g-6*lin(t,B+.4,B+1.2),r=.35+.75*g,cap=[[-34,8,17],[-17,-4,21],[4,-10,24],[23,-3,21],[38,8,16],[-24,13,13],[27,13,13],[2,8,20]],roll=Math.sin(boom*9)*1.4;
   a.front=`<g opacity="${fade}"><path d="M${130-13*r} ${cy+12}Q${130-6} ${(cy+104)/2+6} ${130-20*r} 104H${130+20*r}Q${136} ${(cy+104)/2+6} ${130+13*r} ${cy+12}Z" fill="${mid}"/><path d="M${130-5*r} ${cy+12}Q129 80 ${130-8*r} 104H${130+8*r}Q131 80 ${130+5*r} ${cy+12}Z" fill="${hot}"/>${[-34,-18,18,34].map((x,i)=>`<circle cx="${130+x*g*1.3}" cy="${102-(i%2)*4}" r="${11*g}" fill="${low}"/>`).join("")}<g transform="translate(130 ${cy}) scale(${r})">${cap.map(c=>`<circle cx="${c[0]}" cy="${c[1]+roll}" r="${c[2]}" fill="${low}"/>`).join("")}${cap.slice(0,5).map(c=>`<circle cx="${c[0]*.86}" cy="${c[1]-3-roll}" r="${c[2]*.76}" fill="${mid}"/>`).join("")}${cap.slice(1,4).map(c=>`<circle cx="${c[0]*.7}" cy="${c[1]-6}" r="${c[2]*.48}" fill="${hot}"/>`).join("")}</g></g>`;
   for(let i=0;i<10;i++){const p=boom/(.5+(i%3)*.12);if(p<1){const an=-Math.PI*(.06+.88*i/9),d=26+100*Math.sqrt(p);a.front+=`<path transform="translate(${130+Math.cos(an)*d} ${70+Math.sin(an)*d*.75+46*p*p}) rotate(${an*57})" d="M-13 0L0-3.4 7 0 0 3.4Z" fill="${i%2?"#ffd45c":"#ff7a35"}" opacity="${1-p}"/>`}}
   if(boom<.1)a.front+=`<circle cx="130" cy="74" r="${40+500*boom}" fill="#fff6da" opacity="${1-boom*10}"/>`;
   // the lid of the pot goes up and comes down; the cook is blown back, sooty and blinking
   const q=boom/.95;if(q<1)a.over=`<g transform="translate(${130-40*q} ${66-250*q+262*q*q}) rotate(${900*q})"><rect x="-32" y="-3.5" width="64" height="7" rx="3.5" fill="#a5b2d4"/><circle cy="-7" r="4.5" fill="#5c688c"/></g>`;
   a.ex=k(t,[B,0],[B+.1,-24],[B+.5,-18],[2.65,0]);a.er+=k(t,[B,0],[B+.1,-20],[B+.4,-6],[B+.95,0]);a.blink=t>1.92&&t<1.99||t>2.1&&t<2.17;const soot=k(t,[B+.08,0],[B+.14,1],[2.45,1],[2.62,0]);a.worn=`<g fill="#262b3d" opacity="${.82*soot}"><ellipse cx="27" cy="42" rx="11" ry="7" transform="rotate(-20 27 42)"/><ellipse cx="68" cy="34" rx="9" ry="6"/><ellipse cx="63" cy="82" rx="10" ry="5"/><circle cx="40" cy="26" r="4"/><circle cx="34" cy="76" r="4.5"/></g>`}
  a.sparks.push([B,130,70,2.7])}}),
 scifi:scene({T:2.7,off:1.95,shape:"scifi",dot:[50,38,12],tint:[90,170,255],x:158,play(t,a){
  a.hat=`<rect x="22" y="-34" width="226" height="164" rx="74" fill="#9fdcff" opacity=".2"/><rect x="22" y="-34" width="226" height="164" rx="74" fill="none" stroke="#d8f1ff" stroke-width="8"/><path d="M58 14q12-24 40-26" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  a.claw=t>.56&&t<.9?.5+.5*Math.sin(t*26):0;a.gx=0;const up=t<1.32?-190*lin(t,.92,1.26)**1.8:-190*(1-lin(t,1.36,1.86))**2;a.ey=(t<.54?a.ey:0)+up+(t>2?hop(t,2.11,2.31,15)+hop(t,2.33,2.49,8):0);a.ex=t>.58&&t<.95?Math.sin(t*90)*1.8:0;
  const f=k(t,[.56,0],[.66,.6],[.9,1],[1.7,.7],[1.86,0])*(1+.14*Math.sin(t*95));a.under=`<g transform="translate(50 96) scale(${f})"><path d="M-15 0Q-19 22 0 48 19 22 15 0Z" fill="#ff8a3d"/><path d="M-8 0Q-10 14 0 29 10 14 8 0Z" fill="#ffe08a"/></g>`;
  a.back=puffs(t,.7,40,102,6,1)+puffs(t,.72,62,102,6,-1)+puffs(t,1.72,50,102,3,1);fling(a,t,.98,.5,46,-640)}}),
 fishing:scene({T:2.9,off:2.15,shape:"fishingR",dot:[74,44,9],tint:[70,190,255],x:192,play(t,a){
  const w=k(t,[.42,0],[.56,1],[2.1,1],[2.25,0]);let d="M-90 0";for(let i=0;i<=36;i++)d+=`L${-90+i*10} ${Math.sin(i*.95+t*9)*3}`;a.over=`<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3aa4ff" stop-opacity=".75"/><stop offset="1" stop-color="#3aa4ff" stop-opacity="0"/></linearGradient><path transform="translate(0 91)" d="${d}V34H-90Z" fill="url(#sea)" opacity="${w}"/>`;
  a.ex=k(t,[.6,0],[.76,-16],[.9,0],[1.06,-20],[1.18,-8],[1.36,-26],[1.44,-10],[1.8,0]);a.ey+=t>.56&&t<2.1?Math.sin(t*9)*4:0;a.er+=t>.6&&t<1.45?Math.sin(t*26)*7:0;a.cx+=k(t,[.66,0],[.76,-12],[.96,-12],[1.06,-24],[1.26,-24],[1.36,-34]);a.cr=k(t,[.66,0],[.76,-9],[.9,2],[1.06,-12],[1.18,0],[1.36,-15]);a.wide=k(t,[1,0],[1.1,.7]);
  const hx=a.cx-33,hy=76,tx=hx-30,ty=26,mx=100+a.ex,my=48+a.ey;if(t<1.42){a.front=`<path d="M${hx+6} ${hy+8}Q${hx-10} ${hy-30} ${tx} ${ty}" stroke="#d9a45c" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${tx} ${ty}L${t>.46?mx:tx} ${t>.46?my:ty+20}" stroke="#fff" stroke-width="1.6" fill="none"/>`}
  fling(a,t,1.42,.44,34,600);a.sparks.push([1.41,122,44,1.3])}}),
 music:scene({T:2.7,off:1.95,shape:"music",dot:[38,80,19],tint:[255,110,200],x:156,play(t,a){
  const b=t>.56&&t<1.42,q=((t-.56)/.215)%1,i=Math.floor((t-.56)/.215);if(b){a.cy-=Math.sin(q*Math.PI)*13;a.cr=(i%2?1:-1)*11*Math.sin(q*Math.PI);a.claw=.5+.5*Math.sin(q*Math.PI);a.shut=1;a.ey-=Math.sin(q*Math.PI)*8;a.er=(i%2?-1:1)*7*Math.sin(q*Math.PI)}
  for(let j=0;j<4;j++){const p=(t-.62-j*.2)/.6;if(p>0&&p<1)a.front+=`<g transform="translate(${92+j*12+Math.sin(p*7)*6} ${36-p*42}) scale(.8)" opacity="${1-p}" fill="${["#ff9de0","#8fd8ff","#ffe08a","#a8ffb8"][j]}"><circle r="5"/><path d="M3 0V-18l9 4v5l-6-3V0Z"/></g>`}
  a.es=k(t,[1.4,1],[1.48,.9],[1.54,1.16],[1.75,1]);for(let j=0;j<3;j++){const p=(t-1.5-j*.07)/.4;if(p>0&&p<1)a.back+=`<circle cx="50" cy="56" r="${40+p*150}" fill="none" stroke="#ff9de0" stroke-width="${7*(1-p)}" opacity="${.8*(1-p)}"/>`}fling(a,t,1.54,.42,38,560)}}),
 adventure:scene({T:3.1,off:2.35,shape:"needle",dot:[50,50,14],tint:[255,190,70],x:196,play(t,a){
  // the compass finds a chest, and the chest bites
  a.sw=t<1.0?k(t,[.5,0],[.8,520],[.92,430],[1,450]):450;a.swm=1;a.pivot=[50,50];if(t>2.3)a.sw=450*(1-lin(t,2.35,2.5));
  a.hat=`<path d="M58-4Q64-52 104-50 135-38 166-50 206-52 212-4Z" fill="#b98237"/><path d="M58-16H212V-2H58Z" fill="#6b4420"/><path d="M8-2Q135-24 262-2 236 14 135 10 34 14 8-2Z" fill="#cf9a4c"/>`;
  const z=pop(t,.95,9),bite=t>1.72,open=k(t,[1.3,0],[1.44,1],[1.62,1],[1.74,0],[1.84,.25],[1.94,0],[2.04,.25],[2.14,0]),x=138+k(t,[1.74,0],[2,0],[2.4,150])+(bite?Math.sin(t*60)*1.5:0),y=102-(bite?Math.abs(Math.sin(t*14))*7:0);
  a.cx+=k(t,[1.02,0],[1.2,-22]);a.cy-=hop(t,1.02,1.2,-18);a.wide=k(t,[1.4,0],[1.46,1]);a.claw=t>1.08&&t<1.4?1:0;
  if(t>1.48){const q=lin(t,1.48,1.7);a.cs=1-.75*q;a.cx=174-36*q;a.cy=-34*Math.sin(q*Math.PI)-12*q;a.cr=-200*q}if(t>1.71)a.cx=400;
  a.front=`<g transform="translate(${x} ${y}) scale(${z})"><rect x="-24" y="-22" width="48" height="22" rx="3" fill="#8a5a2c"/><path d="M-24-22H24V-17H-24Z" fill="#ffc83d"/><path d="M-20-22l5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7Z" fill="#fff" opacity="${open}"/><g transform="translate(-24 -22) rotate(${-62*open})"><path d="M0 0V-6Q2-18 24-18T48-6V0Z" fill="#a56d36"/><path d="M0-4H48V1H0Z" fill="#ffc83d"/>${open>.05?`<circle cx="16" cy="-10" r="3.4" fill="#fff"/><circle cx="32" cy="-10" r="3.4" fill="#fff"/>`:""}</g><rect x="-4" y="-22" width="8" height="8" rx="2" fill="#ffe08a"/></g>`;
  if(t>1.3&&t<1.7)a.back=[0,1,2,3,4].map(i=>`<path d="M138 78L${100+i*19} ${14+Math.abs(i-2)*8}" stroke="#ffe08a" stroke-width="5" opacity=".28"/>`).join("");a.sparks.push([1.73,140,74,1.6])}}),
 strategy:scene({T:3,off:2.3,shape:"pawn",dot:[50,34,17],tint:[120,150,255],x:186,play(t,a){
  const on=k(t,[.4,0],[.56,1],[2.4,1],[2.6,0]);a.back=`<g opacity="${on}">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${-20+i*32} 98H${12+i*32}L${8+i*33} 112H${-28+i*33}Z" fill="${i%2?"#eef1ff":"#4a5688"}" opacity=".85"/>`).join("")}</g>`;
  const crown=(x: number,y: number,s: number,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-20 0L-24-24-10-13 0-30 10-13 24-24 20 0Z" fill="#ffc83d"/><circle cx="0" cy="-30" r="4" fill="#ff6b6b"/><circle cx="-24" cy="-24" r="3.2" fill="#ff6b6b"/><circle cx="24" cy="-24" r="3.2" fill="#ff6b6b"/></g>`;
  a.es=k(t,[.4,1],[.56,.85],[2.3,.85],[2.5,1]);a.ex=k(t,[.8,0],[.96,32],[1.16,32],[1.32,64],[1.52,64],[1.7,110],[1.9,96],[2.3,0]);a.ey-=22*hop(t,.8,.96,-1)+22*hop(t,1.16,1.32,-1)+34*hop(t,1.52,1.72,-1);
  a.wide=k(t,[1.3,0],[1.4,1]);a.cr=t>1.32&&t<1.66?Math.sin(t*70)*3:0;a.claw=k(t,[.6,0],[.7,.5],[.9,0]);a.mark=k(t,[1.3,0],[1.36,1],[1.66,1],[1.7,0]);a.mx=a.cx+4;a.my=26;fling(a,t,1.68,.46,44,700);
  const q=lin(t,1.7,1.98),sx=186+(146-186)*q,sy=60-60*Math.sin(q*Math.PI)-32*q;if(t<1.7)a.hat=`<g transform="translate(135 4) scale(3)">${crown(0,0,1)}</g>`;else a.front=t<1.98?crown(sx,sy,.8,q*360):crown(50+a.ex,16+a.ey+2,.8*k(t,[2.2,1],[2.42,0]));a.sparks.push([1.69,178,72,2],[1.98,146,10,1.2])}}),
 simulation:scene({T:3,off:2.3,shape:"gear",dot:[50,50,18],tint:[110,220,200],x:166,play(t,a){
  // a second cog and the crab running on it, until it runs away with the crab
  const go=Math.max(0,t-.7),v=90*go+230*go*go,z=pop(t,.5,2.25),teeth=[0,1,2,3,4,5,6,7].map(i=>`<rect x="-7" y="-33" width="14" height="14" rx="2" transform="rotate(${i*45})"/>`).join("");
  a.sw=t<2.3?-v*.62:0;a.es=1+(t>1.5&&t<1.95?Math.sin(t*90)*.02:0);
  a.over=`<g transform="translate(140 74) scale(${z*.92}) rotate(${v})"><g fill="#8fa3d8">${teeth}<circle r="27"/></g><circle r="13" fill="#141826"/><path d="M0-13V13M-13 0H13" stroke="#8fa3d8" stroke-width="5"/></g>`;
  a.cx+=k(t,[.56,0],[.74,-26]);a.cs=k(t,[.56,1],[.74,.72]);a.cy-=k(t,[.56,0],[.65,74],[.76,57]);a.run=t<1.9;a.look=1;if(t>.76){a.cy+=Math.sin(t*50)*1.4;a.wide=k(t,[1.3,0],[1.4,1]);a.cx+=k(t,[1.3,0],[1.55,7],[1.9,-4]);a.cr=k(t,[1.3,0],[1.6,14],[1.9,-10])}
  if(t>1.92){const q=lin(t,1.92,2.34);a.cr=1100*q;a.cx=136+q*170;a.cy=-57-60*Math.sin(q*Math.PI)+30*q;a.claw=1;a.wide=1}a.front=t>1.3&&t<2?puffs(t,1.3,112,62,4,1)+puffs(t,1.6,112,62,4,1):"";a.sparks.push([1.6,104,60,1],[1.92,140,44,2])}}),
 indie:scene({T:2.9,off:2.2,shape:"bulb",dot:[50,44,27],tint:[255,214,90],x:168,play(t,a){
  // the crab pulls the cord: on, off, on, and too much
  const lit=t>.86&&t<1.04?1:t>1.2&&t<1.36?1:t>1.5&&t<1.96?1.5+.5*Math.sin(t*80):0,pull=hop(t,.78,.9,-1)+hop(t,1.12,1.24,-1)+hop(t,1.42,1.56,-1)*1.5;a.tint=lit?[255,214,90]:[70,84,130];
  a.under=lit?`<circle cx="50" cy="44" r="${58+lit*24}" fill="#ffe27a" opacity=".16"/><circle cx="50" cy="44" r="${42+lit*12}" fill="#ffe27a" opacity=".28"/>`+[0,1,2,3,4,5,6,7].map(i=>`<path d="M50 ${-2-lit*6}V${-13-lit*8}" transform="rotate(${i*45} 50 44)" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/>`).join(""):"";
  const c=k(t,[.5,0],[.62,1],[2,1],[2.1,0]);a.front=`<path d="M${50+a.ex} ${92+a.ey}Q92 ${116-pull*14} ${a.cx-36} ${82+pull*7}" stroke="#cfd8ee" stroke-width="3" fill="none" opacity="${c}"/>`;a.cx+=t>.6?pull*7:0;a.cr=pull*9;a.cy=0;a.shut=t>1.2&&t<1.4?1:0;
  if(t>1.56&&t<1.86){a.cx+=Math.sin(t*120)*3;a.wide=1;a.claw=1;a.front+=`<path d="M${a.cx-46} 60l12-14-3 12 13-8M${a.cx+34} 50l10-14-2 12 12-7" stroke="#fff27a" stroke-width="3.4" fill="none" stroke-linejoin="round"/>`}fling(a,t,1.86,.44,46,760);a.sparks.push([1.86,164,74,2.2])}}),
 survival:scene({T:3.1,off:2.45,shape:"survival",dot:[50,83,11],tint:[255,150,60],x:164,play(t,a){
  const on=k(t,[.42,0],[.6,1],[2.4,1],[2.62,0]),f=1+.14*Math.sin(t*31);let s="";for(let i=0;i<14;i++)s+=`<circle cx="${(i*47)%250-14}" cy="${(i*31)%46-14}" r="${1+(i%3)*.5}" fill="#fff" opacity="${.3+.4*Math.abs(Math.sin(t*3+i))}"/>`;
  a.back=`<g opacity="${on}">${s}<path d="M196-14a15 15 0 1 0 14 22 12 12 0 1 1-14-22Z" fill="#ffeeb8"/><rect x="-90" y="101" width="420" height="4" fill="#3c4a6e"/><circle cx="114" cy="88" r="${40*f}" fill="#ff9a3d" opacity=".14"/></g>`;
  a.over=`<g transform="translate(114 102) scale(${on})"><path transform="scale(${f} ${2-f})" d="M-13 0Q-17-14-4-22-3-14 1-32 15-18 12 0Z" fill="#ff8a3d"/><path transform="scale(${2-f} ${f})" d="M-6 0Q-8-9 0-17 8-8 6 0Z" fill="#ffe08a"/><path d="M-16 0L16-5M16 0L-16-5" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/></g>`;
  // a marshmallow, then eyes in the dark
  a.hold=t<1.96?`<path d="M34 72L-86 8" stroke="#a87440" stroke-width="8" stroke-linecap="round"/><rect x="-108" y="-14" width="38" height="30" rx="10" fill="${t>1.2?"#e8c08a":"#fff"}" transform="rotate(28 -89 1)"/>`:"";a.shut=t>.8&&t<1.24?1:0;a.cy-=t>.7&&t<1.24?Math.abs(Math.sin(t*11))*4:0;
  const w=(x: number,y: number,at: number)=>{const o=k(t,[at,0],[at+.08,1],[2.1,1],[2.25,0])*(t>at+.24&&t<at+.3?0:1);return`<g transform="translate(${x} ${y})" opacity="${o}" fill="#ffe14d"><path d="M-10-3L-2 1-9 4ZM10-3L2 1 9 4Z"/></g>`};a.front=w(206,40,1.24)+w(140,26,1.42)+w(178,12,1.56)+w(222,18,1.66);
  a.look=t>1.3?1:-1;a.wide=k(t,[1.3,0],[1.38,1]);a.cr=t>1.44&&t<1.9?Math.sin(t*80)*3:0;a.mark=k(t,[1.5,0],[1.56,1],[1.86,1],[1.92,0]);a.mx=a.cx;a.my=36;if(t>1.9){const q=lin(t,1.9,2.2);a.behind=true;a.cx=164-q*112;a.cs=1-.55*q;a.run=true;if(q>=1)a.cx=400}a.ex=t>2.14&&t<2.4?Math.sin(t*70)*2:0;a.blink=t>2.2&&t<2.27}}),
 stealth:scene({T:3.1,off:2.4,shape:"lid",dot:[50,50,25],tint:[120,230,150],x:172,play(t,a){
  // the old cardboard box
  const d=k(t,[.46,-120],[.6,0],[2.0,0],[2.16,-70],[2.36,-150]),creep=k(t,[.86,0],[1.08,26],[1.4,26],[1.64,50]),mv=t>.86&&t<1.08||t>1.4&&t<1.64;a.es=k(t,[.4,1],[.54,.72],[2.36,.72],[2.5,1]);a.ex=creep+k(t,[2.2,0],[2.4,-50]);a.ey+=k(t,[.4,0],[.54,2],[2.02,2],[2.12,-20],[2.3,0]);
  a.over=`<g transform="translate(${50+creep} ${103+d-(mv?Math.abs(Math.sin(t*28))*3:0)}) rotate(${t>2?(t-2)*160:mv?Math.sin(t*28)*2:0})" opacity="${t>.46&&t<2.38?1:0}"><rect x="-44" y="-68" width="88" height="68" rx="2" fill="#c89358"/><path d="M-44-68H44V-56H-44Z" fill="#a87440"/><rect x="-7" y="-68" width="14" height="26" fill="#e6c79a"/><rect x="-20" y="-34" width="40" height="8" rx="4" fill="#5e3d1c"/>${t<2?`<circle cx="${-9+k(t,[1.1,0],[1.3,18])}" cy="-30" r="3.4" fill="#9affc0"/>`:""}</g>`;
  a.prop="lamp";a.look=t>.84&&t<1.1||t>1.38&&t<1.66?1:-1;a.cr=0;a.pr=0;a.mark=k(t,[1.1,0],[1.14,.6],[1.3,.6],[1.36,0],[2.02,0],[2.08,1.2],[2.3,1.2],[2.36,0]);a.mx=a.cx+2;a.my=38;a.wide=k(t,[2.02,0],[2.08,1]);
  if(t>2.04&&t<2.24){a.cy=hop(t,2.04,2.24,24);a.claw=1}if(t>2){a.drop=lin(t,2.04,2.4)}flee(a,t,2.24,.36);a.sparks.push([2.04,110,40,1.8])}}),
 mystery:scene({T:3,off:2.3,shape:"mystery",dot:[44,44,12],tint:[150,190,255],x:196,play(t,a){
  const at=[[92,98],[108,104],[124,98],[140,104],[156,98]],n=k(t,[.5,0],[1.3,5]);a.back=at.map(([x,y],i)=>`<g opacity="${.75*Math.max(0,Math.min(1,n-i))*k(t,[2.2,1],[2.4,0])}" fill="#ffd45c"><ellipse cx="${x}" cy="${y}" rx="4.6" ry="2.6"/><circle cx="${x-5}" cy="${y-3.6}" r="1.4"/><circle cx="${x}" cy="${y-5}" r="1.4"/><circle cx="${x+5}" cy="${y-3.6}" r="1.4"/></g>`).join("");
  a.ex=k(t,[.6,0],[.9,46],[1.05,40],[1.34,96],[1.42,138],[2,138],[2.3,0]);a.ey+=k(t,[.6,0],[.9,40],[1.05,44],[1.3,40],[1.44,16],[2,16],[2.3,0]);a.es=k(t,[.56,1],[.7,.8],[1.4,.8],[1.5,1.05],[2,1.05],[2.3,1]);
  // the cookie it took
  a.hold=t<1.96?`<g transform="translate(14 58)"><circle r="36" fill="#d9a45c"/><circle cx="-10" cy="-10" r="6" fill="#5e3416"/><circle cx="12" cy="4" r="6" fill="#5e3416"/><circle cx="-8" cy="16" r="5" fill="#5e3416"/><circle cx="34" cy="-22" r="14" fill="#d97757"/></g>`:"";a.look=t>.6&&t<1.36?1:-1;a.cy-=t>.6&&t<1.3?Math.abs(Math.sin(t*16))*2:0;a.shut=t>.7&&t<1.3?1:0;
  a.behind=t>.5;const L=t>1.44&&t<2;if(L){a.ball=[(-6)*a.m,-6*a.m,0];a.under=`<circle cx="44" cy="44" r="33" fill="#d97757"/><rect x="${30+Math.sin(t*22)*3}" y="26" width="17" height="38" rx="3" fill="#14100f"/><rect x="${33+Math.sin(t*22)*3}" y="30" width="6" height="9" fill="#fff"/>`}a.wide=k(t,[1.4,0],[1.46,1]);a.cr=L?Math.sin(t*60)*2:0;
  if(t>1.96){const q=lin(t,1.96,2.3);a.front=`<g transform="translate(${162-q*20} ${84+20*q-30*Math.sin(q*Math.PI)}) rotate(${q*200})" opacity="${1-lin(t,2.3,2.5)}"><circle r="10" fill="#d9a45c"/><circle cx="-3" cy="-3" r="1.8" fill="#5e3416"/><circle cx="3" cy="2" r="1.8" fill="#5e3416"/></g>`}flee(a,t,1.96,.3);a.sparks.push([1.44,178,56,1.6])}}),
 cards:scene({T:2.9,off:2.2,shape:"cards",dot:[61,50,15],tint:[255,96,96],x:180,play(t,a){
  const card=(x: number,y: number,r: number,s: number,c: string,g: boolean)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-14" y="-20" width="28" height="40" rx="4" fill="#fff" stroke="#b9c3e6"/><path d="${g?"M0-10C10 0 12 8 5 9 2 9 1 7 0 5-1 7-2 9-5 9-12 8-10 0 0-10ZM-3 13H3L0 4Z":"M0 11C-14 0-10-10-4-10-1-10 0-7 0-6 0-7 1-10 4-10 10-10 14 0 0 11Z"}" fill="${c}"/></g>`;
  if(t<1.86)a.hold=[-28,0,28].map((r,i)=>t>.78+i*.16?"":`<g transform="translate(20 66) rotate(${r-12}) scale(2.7) translate(0 -20)">${card(0,0,0,1,i%2?"#ff4a5a":"#1d2440",!(i%2))}</g>`).join("");
  // three small ones are nothing against the ace
  for(let i=0;i<3;i++){const q=lin(t,.78+i*.16,1.02+i*.16);if(q>0&&t<1.5){const b=lin(t,1.02+i*.16,1.4+i*.05);a.front+=card(146-60*q+b*(i-1)*26,66-20*Math.sin(q*Math.PI)-b*50+b*b*110,q*540+b*300,.8,i%2?"#ff4a5a":"#1d2440",!(i%2))}a.sparks.push([1.02+i*.16,92,60,.8])}
  a.claw=hop(t,.74,.84,-1)+hop(t,.9,1,-1)+hop(t,1.06,1.16,-1);a.ex=-3*(hop(t,1.02,1.1,-1)+hop(t,1.18,1.26,-1)+hop(t,1.34,1.42,-1));
  if(t>1.36){const u=k(t,[1.36,0],[1.56,1],[1.68,1]),sl=lin(t,1.68,1.8)**2;a.front+=t<2.16?card(100+u*76,60-u*66+sl*92,-20+u*20+sl*88,1+u*1.5,"#ff4a5a",false):""}a.look=t>1.4?-1:a.look;a.wide=k(t,[1.4,0],[1.5,1]);a.sq=k(t,[1.79,0],[1.83,.85],[2.1,.85],[2.2,.2]);a.front+=puffs(t,1.8,150,102,4,1)+puffs(t,1.8,206,102,4,-1);if(t>2.12)flee(a,t,2.12,.3);a.sparks.push([1.8,178,94,2.4])}}),
 board:scene({T:2.8,off:2.1,shape:"board",dot:[50,50,12],tint:[255,84,84],x:182,play(t,a){
  const on=k(t,[.4,0],[.56,1],[2.1,1],[2.3,0]);a.back=`<g opacity="${on}">${[0,1,2,3,4,5,6].map(i=>`<rect x="${-26+i*38}" y="101" width="34" height="9" rx="2" fill="${["#ff6b6b","#ffc83d","#5dd39e","#5aa9ff"][i%4]}"/>`).join("")}</g>`;
  // thrown up, comes down on a six, and rolls right over it
  const r=k(t,[.62,0],[1,450],[1.24,450],[1.62,810],[1.9,810],[2.1,720]);a.sw=r;a.swm=1;a.pivot=[50,50];a.es=k(t,[.4,1],[.56,.86],[2.1,.86],[2.3,1]);a.ey-=72*hop(t,.62,.96,-1)+10*hop(t,.96,1.1,-1);a.ex=k(t,[1.24,0],[1.34,-12],[1.62,150],[1.8,150],[2.1,0]);if(t>1.34&&t<1.62)a.ey-=Math.abs(Math.sin((t-1.34)*22))*8;
  const six=t>.96&&t<1.34;a.worn=six?[[30,28],[30,50],[30,72],[70,28],[70,50],[70,72]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.5" fill="#ff5454"/>`).join(""):"";if(six)a.ball[2]=0;
  a.cy-=t>1&&t<1.28?Math.abs(Math.sin((t-1)*22))*16:0;a.claw=t>1&&t<1.28?1:0;a.shut=t>1&&t<1.26?1:0;a.wide=k(t,[1.34,0],[1.4,1]);a.sq=k(t,[1.52,0],[1.56,.86],[1.94,.86],[2.02,.2]);a.front=word(104,20,"6",34,"#ffd45c",pop(t,1,1.3));if(t>1.96)flee(a,t,1.96,.3);a.sparks.push([.96,50,100,1.2],[1.54,180,90,2.2])}}),
 balloon:scene({T:2.9,off:2.25,shape:"balloon",dot:[50,38,16],tint:[255,110,200],x:176,play(t,a){
  // pump, pump, pump... pop
  const p=[.72,.9,1.08,1.24,1.38],n=p.reduce((s,x)=>s+lin(t,x,x+.1),0),up=p.reduce((s,x)=>s+hop(t,x-.06,x+.08,-1),0),B=1.62,gone=t>B&&t<2.02;a.es=k(t,[.4,1],[.56,.62],[.6,.62])+(t>.6&&t<B?n*.16+(t>1.46?Math.sin(t*110)*.03:0):0);if(t>=B)a.es=k(t,[2.02,.2],[2.16,1.1],[2.24,1]);a.eo=gone?0:1;
  a.over=t<B+.1?`<g opacity="${k(t,[.46,0],[.6,1])}"><path d="M54 96Q90 116 128 99" stroke="#8fa3d8" stroke-width="4" fill="none"/><rect x="124" y="70" width="14" height="32" rx="3" fill="#5a6fb8"/><path d="M131 ${70-14*(1-up)}V72M120 ${70-14*(1-up)}H142" stroke="#dfe6ff" stroke-width="5" stroke-linecap="round"/></g>`:"";a.cx+=k(t,[.5,0],[.6,-6]);a.cy-=hop(t,.6,.7,-4);a.claw=t>.6&&t<1.5?1-up:0;a.sq=up*.16;a.wide=k(t,[1.42,0],[1.5,1]);a.look=-1;
  if(t>B)for(let i=0;i<26;i++){const q=(t-B)/(.75+(i%4)*.07),g=i*2.4;if(q<1)a.front+=`<rect x="-3.5" y="-2" width="7" height="4.4" rx="1" fill="${["#ff6b9f","#ffd45c","#5dd39e","#5aa9ff","#c58bff"][i%5]}" transform="translate(${54+Math.cos(g)*(34+i*3.6)*Math.sqrt(q)} ${44+Math.sin(g)*56*Math.sqrt(q)+62*q*q}) rotate(${q*700+i*30})" opacity="${1-q**3}"/>`}
  if(t>B&&t<B+.12)a.front+=`<circle cx="50" cy="40" r="${40+(t-B)*500}" fill="#fff" opacity="${.8-(t-B)*6.6}"/>`;fling(a,t,B,.46,46,720);a.sparks.push([B,50,44,2.8])}}),
 roguelike:scene({T:3.4,off:2.75,shape:"roguelike",dot:[50,46,16],tint:[190,120,255],x:270,play(t,a){
  // it dies, starts again, dies faster
  const R=[[.5,.86],[1.16,1.42],[1.68,1.88]];a.cx=t<.34?a.cx:300;a.prop="stick";a.run=true;a.es=1;for(const[i,[s,e]]of R.entries()){
   if(t>=s-(i?0:.16)&&t<e){a.cx=(i?226:166)-(i?226-126:40)*lin(t,s,e);a.pr=-20+20*Math.sin(t*20);a.run=true}
   a.ex+=k(t,[e-.1,0],[e,26],[e+.2,0]);a.er+=k(t,[e-.12,0],[e-.05,-14],[e+.02,12],[e+.2,0]);const q=(t-e)/.62;if(q>0&&q<1)a.front+=`<g transform="translate(${126+Math.sin(q*9)*6} ${64-q*62})" opacity="${.85*(1-q)}"><path d="M-17 14V-6Q-17-22 0-22T17-6V14L11 8 6 14 0 8-6 14-11 8Z" fill="#dfe6ff"/><path d="M-8-10h5v9h-5ZM4-10h5v9h-5Z" fill="#1b2033"/></g>`;a.sparks.push([e,118,76,1.4+i*.3]);
   a.front+=word(176,30,"×"+(i+1),26,"#ff7a8a",i<2?pop(t,e+.02,R[i+1][0]):pop(t,e+.02,2.6))}
  if(t>.34&&t<.5)a.cx=k(t,[.34,166],[.5,150]);
  // the last one only looks in
  if(t>2.2){a.prop="none";a.cx=k(t,[2.2,262],[2.32,222],[2.5,222],[2.62,300]);a.wide=1;a.run=false;a.pr=0}}}),
 soulslike:scene({T:3.3,off:2.65,shape:"soulslike",dot:[50,68,16],tint:[255,120,40],x:176,play(t,a){
  const fl=1+.05*a.m*Math.sin(t*24);a.es=k(t,[.4,1],[.56,.95],[1.36,.95],[1.6,1.3],[1.8,1.2],[2.4,1])*fl;a.ex=k(t,[1.5,0],[1.68,28],[2,10],[2.6,0]);let e="";for(let i=0;i<8;i++){const q=(t*.9+i/8)%1;e+=`<circle cx="${10+i*13+Math.sin(t*4+i)*5}" cy="${92-q*112}" r="${1.8*(1-q)+.5}" fill="#ffb35c" opacity="${a.m*(1-q)}"/>`}a.back=e;
  a.prop="stick";a.pr=k(t,[.6,0],[.7,-30]);
  // it rolls, it rolls, and it still gets hit
  if(t>.7&&t<1.02){const q=lin(t,.7,1);a.cx=176-36*q;a.cr=-360*q;a.cy=-hop(t,.7,1.02,-8);a.prop="none"}else if(t>=1.02&&t<1.34){const q=lin(t,1.04,1.32);a.cx=140+50*q;a.cr=360*q;a.cy=-hop(t,1.04,1.34,-8);a.prop="none"}else if(t>=1.34){a.cx=190;a.pr=-30}
  a.wide=k(t,[1.42,0],[1.5,1]);const s=(t-1.58)/.24;if(s>0&&s<1.6)a.front=`<path d="M70 -14Q${150+s*90} ${10+s*20} ${120+s*70} 108 ${150+s*20} 40 70 -14Z" fill="#ff8a3d" opacity="${Math.max(0,1-s*.6)}"/><path d="M84 2Q${140+s*80} ${24+s*16} ${118+s*66} 98 ${136+s*20} 44 84 2Z" fill="#ffe08a" opacity="${Math.max(0,1-s*.7)}"/>`;
  fling(a,t,1.68,.4,30,-540);if(t>1.68)a.prop="none";const o=k(t,[1.92,0],[2.12,1],[2.5,1],[2.7,0]);if(o)a.front+=`<rect x="-40" y="24" width="290" height="46" fill="#05060a" opacity="${.72*o}"/><text x="118" y="${57}" text-anchor="middle" font-family="Georgia,serif" font-size="${29+3*lin(t,1.92,2.7)}" letter-spacing="4" fill="#c8202a" opacity="${o}">YOU DIED</text>`;a.sparks.push([1.67,186,74,2.4])}}),
 world:scene({T:3.2,off:2.55,shape:"world",dot:[18,16,13],tint:[255,196,80],x:150,play(t,a){
  const on=k(t,[.4,0],[.6,1],[2.5,1],[2.7,0]),v=t*8;a.under=`<g opacity="${a.m}">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M18 -6V-13" transform="rotate(${i*45+t*50} 18 16)" stroke="#ffd45c" stroke-width="4" stroke-linecap="round"/>`).join("")}</g>`;
  a.back=`<g opacity="${on}"><path d="M-60 104L-14 60 14 84 64 40 122 92 160 66 210 104Z" fill="#33406b"/><rect x="-90" y="101" width="420" height="6" fill="#4fae6a"/>${[0,1].map(i=>`<g transform="translate(${130+i*70-v} ${18+i*16})" fill="#8fa6d8" opacity=".4"><circle r="9"/><circle cx="11" cy="-5" r="11"/><circle cx="24" r="9"/></g>`).join("")}</g>`;
  a.worn=`<path d="M70 20L58 41 65 46 71 40 77 47 83 43Z" fill="#8fb4ff" opacity="${a.m}"/>`;
  // up the slope to the top, and off it under a kite
  const c=lin(t,.56,1.06),g=lin(t,1.24,2.4);a.cs=k(t,[.5,1],[.7,.62]);if(t>.56){a.cx=150-82*c;a.cy=-78*c-Math.abs(Math.sin(t*30))*3*(c<1&&c>0?1:0);a.cr=c<1?18:0;a.run=c<1}if(t>1.06&&t<1.24){a.claw=1;a.shut=1;a.cr=0}
  if(g>0){a.cx=68+g*220;a.cy=-78-30*Math.sin(g*Math.PI*.8)+58*g*g;a.cr=-8+14*Math.sin(t*7);a.claw=1;a.run=false;a.shut=1;a.look=1;a.hold=`<path d="M30 40L-30-96M240 40L300-96" stroke="#cfd8ee" stroke-width="6"/><path d="M-70-84Q135-250 340-84 270-122 205-90 135-124 65-90 0-122-70-84Z" fill="#ff5a4d"/><path d="M65-90Q80-170 135-176 190-170 205-90 135-124 65-90Z" fill="#fff"/>`}a.sparks.push([1.08,66,2,1.3])}}),
 flight:scene({T:2.9,off:2.25,shape:"flight",dot:[62,42,11],tint:[90,200,255],x:178,play(t,a){
  // round and round the crab, until the wind takes it
  a.es=k(t,[.4,1],[.56,.62],[2.1,.62],[2.3,1]);const q=t<1.12?lin(t,.6,1.12):1+lin(t,1.12,1.5)+lin(t,1.5,1.8),pos=(q: number)=>{const g=Math.PI+q*TAU;return[170+Math.cos(g)*70,52+Math.sin(g)*58]},w=k(t,[.52,0],[.72,1],[1.84,1],[2.2,0]);
  if(t>.52){const[x,y]=pos(q);a.ex=(x-50)*w;a.ey+=(y-60)*w;a.er=(t>1.84?0:q*360-45)*Math.min(1,w*1.2)}a.behind=t>.6&&t<1.86&&Math.sin(Math.PI+q*TAU)>0;
  let p="";if(q>0&&t<1.95)for(let i=1;i<14;i++){const b=q-i*.03;if(b>0){const[x,y]=pos(b);p+=`<circle cx="${x}" cy="${y}" r="${2.6-i*.13}" fill="#dff2ff" opacity="${.7-i*.05}"/>`}}a.back=p;
  a.look=Math.cos(Math.PI+q*TAU)>0?1:-1;a.wide=k(t,[1.1,0],[1.2,.7],[1.6,1]);if(t>1.12&&t<1.82){const s=lin(t,1.12,1.82);a.cr=900*s*s;a.cy=-34*s;a.claw=1}if(t>1.82){a.cr=900;fling(a,t,1.82,.4,40,600);a.cy-=34}a.sparks.push([1.82,178,58,2])}}),
 romance:scene({T:3,off:2.35,shape:"romance",dot:[50,56,15],tint:[255,120,160],x:154,play(t,a){
  const b=t>.56&&t<2.3?Math.pow(Math.abs(Math.sin((t-.56)*7.4)),6)*.13:0;a.es=1+b;
  a.hold=t<1.36?`<path d="M22 70L-18-14" stroke="#4fae6a" stroke-width="8" stroke-linecap="round"/><path d="M-2 26Q-34 26-34 6-8 4-2 26Z" fill="#5dd39e"/><g transform="translate(-22 -28)">${[0,1,2,3,4].map(i=>`<circle cx="0" cy="-17" r="14" fill="#ff6b9f" transform="rotate(${i*72})"/>`).join("")}<circle r="11" fill="#ffd45c"/></g>`:"";
  a.cx+=k(t,[.7,0],[.9,-6],[1.18,-6],[1.3,-12],[1.44,0]);if(t>=1.36)a.worn=`<g transform="translate(74 18) scale(.34) rotate(20)"><path d="M0 0L6 60" stroke="#4fae6a" stroke-width="8"/>${[0,1,2,3,4].map(i=>`<circle cx="0" cy="-17" r="14" fill="#ff6b9f" transform="rotate(${i*72})"/>`).join("")}<circle r="11" fill="#ffd45c"/></g>`;if(t>2.35)a.worn="";
  const h=(x: number,y: number,s: number,o: number)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 12C-16 0-12-11-5-11-1-11 0-8 0-6 0-8 1-11 5-11 12-11 16 0 0 12Z" fill="#ff6b9f" opacity="${o}"/>`;for(let i=0;i<8;i++){const p=(t-1.36-i*.09)/.8;if(p>0&&p<1)a.front+=h(40+i*13+Math.sin(p*8+i)*6,40-p*56+(i%3)*12,.5+.4*((i*7)%5)/5,1-p)}
  // shy: it goes red and has to run
  const r=k(t,[1.46,0],[1.6,1]);a.hat=`<g fill="#ff5d7a" opacity="${.9*r}"><ellipse cx="74" cy="78" rx="17" ry="10"/><ellipse cx="196" cy="78" rx="17" ry="10"/></g>`;a.shut=t>1.5&&t<2?1:0;a.cr=t>1.5&&t<2?Math.sin(t*22)*7:0;if(t>2)flee(a,t,2,.36);a.sparks.push([1.36,96,46,1.4])}}),
 story:scene({T:3.1,off:2.45,shape:"story",dot:[24,34,9],tint:[120,190,255],x:160,play(t,a){
  const ln=k(t,[.62,0],[1.1,1],[2.3,1],[2.45,0]);a.worn=[0,1,2,3].map(i=>`<path d="M${i<1?40:12} ${34+i*12}h${(i<1?10:32)*ln}M58 ${26+i*12}h${34*ln}" stroke="#8f9cc8" stroke-width="3.4" stroke-linecap="round" opacity="${ln}"/>`).join("");a.gx=8;
  // the words come out, and the reader goes in
  const L=["A","g","&","?","S","m","!","R"];for(let i=0;i<8;i++){const p=(t-.8-i*.08)/.75;if(p>0&&p<1)a.front+=word(60+Math.sin(p*5+i*1.7)*22+p*(i*13-20),34-p*50,L[i],15,["#ffd45c","#8fd8ff","#ff9de0","#a8ffb8"][i%4],.6+p*.7,Math.sin(p*6+i)*30,1-p*p)}
  a.cx+=k(t,[.7,0],[.95,-12]);a.cr=k(t,[.7,0],[.95,-7],[1.4,-7],[1.5,0]);a.wide=k(t,[1,0],[1.1,.8]);const q=lin(t,1.5,1.92);if(q>0){const e=q*q*(3-2*q);a.cr=-720*e;a.cs=1-.93*e;a.cx=148-84*e;a.cy=-54*e-44*Math.sin(q*Math.PI);a.run=false;a.claw=1}if(q>=1)a.cx=400;
  if(t>1.92&&t<2.45){const c=k(t,[1.92,0],[2,1],[2.3,1],[2.42,0]);a.sw=0;a.er+=Math.sin(t*50)*5*(1-lin(t,1.95,2.3));a.worn+=`<g opacity="${c}">${mini(76,72,.12)}</g>`}a.sparks.push([1.92,66,40,1.8])}}),
 farming:scene({T:3.1,off:2.45,shape:"farming",dot:[50,88,14],tint:[140,215,90],x:176,play(t,a){
  const on=k(t,[.4,0],[.56,1],[2.4,1],[2.6,0]);a.over=`<g opacity="${on}"><path d="M-90 101H330V114H-90Z" fill="#6b4a2c"/><path d="M-90 101H330V104H-90Z" fill="#8fce5a"/></g>`;a.ey-=k(t,[.4,0],[.56,4],[2.45,4],[2.6,0]);
  const pour=t>.72&&t<1.34;a.hold=t<1.7?`<g transform="translate(-6 34) rotate(${k(t,[.6,0],[.72,-30],[1.34,-30],[1.44,0])})"><path d="M-34-26H28L22 30H-28Z" fill="#5aa9ff"/><path d="M-32-4L-70-36" stroke="#5aa9ff" stroke-width="13"/><path d="M-84-28L-60-50" stroke="#8fc6ff" stroke-width="11" stroke-linecap="round"/><path d="M-20-26Q-4-62 20-26" stroke="#8fc6ff" stroke-width="8" fill="none"/></g>`:"";a.cx+=k(t,[.56,0],[.7,-18]);
  if(pour)for(let i=0;i<9;i++){const p=(t*2.6+i/9)%1;a.front+=`<circle cx="${112-(i%3)*7-p*12}" cy="${66+p*34}" r="2.2" fill="#8fd8ff"/>`}
  // it grows a little, and then a lot
  a.es=k(t,[.72,1],[1.3,1.12],[1.44,1.02],[1.6,1.5],[1.7,1.36],[2.2,1.36],[2.45,1]);a.ey-=k(t,[.72,0],[1.44,2],[1.6,13],[2.2,10],[2.45,0]);a.er+=t>1.44&&t<1.6?Math.sin(t*60)*3:0;a.wide=k(t,[1.42,0],[1.5,1]);if(t>1.5){const q=lin(t,1.5,2.2);a.cx=158+q*130;a.cy=-150*q*(1-q)*2.1+20*q;a.cr=620*q;a.claw=1;a.run=false}
  a.sparks.push([1.5,132,72,2])}}),
 city:scene({T:3.2,off:2.5,shape:"city",dot:[50,74,12],tint:[255,196,90],x:176,play(t,a){
  // block after block comes up, and the last one under the crab
  const out=k(t,[2.36,1],[2.54,0]),B: [number,number,number,number,string][]=[[104,24,46,.62,"#6d7fc0"],[130,24,70,.8,"#8594d0"],[176,44,88,1.12,"#5a6cb0"],[210,24,40,.96,"#7787c8"]];
  a.back=B.map(([x,w,h,at,c],i)=>{const g=k(t,[at,0],[at+.16,1.1],[at+.24,1])*out,H=h*g;let s="";for(let r=0;r<Math.floor(h/13);r++)for(let j=0;j<(w>30?3:2);j++)if(12+r*13<H)s+=`<rect x="${x-w/2+5+j*(w>30?13:10)}" y="${102-H+6+r*13}" width="6" height="7" fill="${(i+r*3+j*2)%4&&t>at+.2?"#ffe08a":"#39446f"}"/>`;return`<rect x="${x-w/2}" y="${102-H}" width="${w}" height="${H}" fill="${c}"/>${s}`}).join("");
  a.worn=[[28,58],[28,72],[50,44],[50,56],[74,48],[74,60],[74,72],[28,86],[74,86]].map(([x,y],i)=>`<rect x="${x-3}" y="${y}" width="6.5" height="7.5" fill="${t>.7+i*.05?"#ffc83d":"#8f9cc8"}" opacity="${a.m}"/>`).join("");
  const up=88*k(t,[1.12,0],[1.28,1.1],[1.36,1]);a.cs=k(t,[.9,1],[1.1,.8]);a.cy=-up;a.wide=k(t,[1.14,0],[1.2,1],[2.1,1]);a.look=t>1.36?(Math.sin(t*12)>0?1:-1):-1;if(t>1.36&&t<1.86){a.cr=Math.sin(t*26)*12*lin(t,1.36,1.8);a.claw=.5+.5*Math.sin(t*26)}if(t>1.86){const q=lin(t,1.86,2.24);a.cx=176+q*110;a.cy=-88-34*Math.sin(q*Math.PI)+80*q*q;a.cr=540*q;a.claw=1}a.front=puffs(t,1.14,150,102,4,1)+puffs(t,1.14,202,102,4,-1)}}),
 tower:scene({T:3.3,off:2.65,shape:"tower",dot:[50,58,14],tint:[255,90,90],x:270,play(t,a){
  // the crab leads its troop in; the tower counts
  const on=k(t,[.4,0],[.56,1],[2.6,1],[2.8,0]);a.back=`<g opacity="${on}"><rect x="-90" y="100" width="420" height="8" fill="#8a7a5a"/><rect x="-90" y="100" width="420" height="3" fill="#c9b58a"/></g>`;if(t>.34)a.cx=k(t,[.34,166],[.6,178],[1.9,150],[2.05,146]);a.hat=`<path d="M52 4Q60-56 135-58 210-56 218 4Z" fill="#8f9cc8"/><path d="M135-58V-92" stroke="#ff5a4d" stroke-width="16" stroke-linecap="round"/><rect x="42" y="-6" width="186" height="16" rx="8" fill="#6d7aa8"/>`;a.run=t<1.9;
  const S=[[.92,130],[1.24,128],[1.56,126]];S.forEach(([at,x],i)=>{const born=.44+i*.12,px=k(t,[born,250],[at,x]);if(t>born&&t<at)a.front+=mini(px,102-Math.abs(Math.sin(t*24+i))*3,.13);const q=lin(t,at-.18,at);if(q>0&&q<1)a.front+=`<circle cx="${50+(x-50)*q}" cy="${18+(94-18)*q-34*Math.sin(q*Math.PI)}" r="6" fill="#1b2033" stroke="#aeb9d6" stroke-width="2"/>`;const p=lin(t,at,at+.42);if(p>0&&p<1)a.front+=mini(x+p*40,90-60*Math.sin(p*Math.PI),.13,p*600,1-p);a.sparks.push([at,x,92,1.3]);a.er+=-3*hop(t,at-.2,at-.08,-1)});
  const q=lin(t,1.8,2.08);if(q>0&&q<1)a.front+=`<circle cx="${50+96*q}" cy="${14+66*q-52*Math.sin(q*Math.PI)}" r="12" fill="#1b2033" stroke="#aeb9d6" stroke-width="2.6"/>`;a.wide=k(t,[1.8,0],[1.88,1]);a.er-=6*hop(t,1.76,1.9,-1);fling(a,t,2.08,.44,46,800);a.sparks.push([2.07,146,74,2.5])}}),
 hero:scene({T:3.1,off:2.45,shape:"hero",dot:[50,56,14],tint:[255,84,84],x:176,play(t,a){
  // a rock from the sky, and somebody in a cape
  const w=Math.sin(t*20)*5;a.under=`<path d="M34 34Q-10 ${60+w} -22 ${96+w} 6 ${88-w} 22 ${100+w} 40 80 62 40Z" fill="#e8353f" opacity="${a.m}"/>`;const f=lin(t,.8,1.5),rx=214-34*f,ry=-60+58*f*f,hit=1.5;
  if(t>.7&&t<hit)a.front=`<g transform="translate(${rx} ${ry}) rotate(${t*200})"><path d="M-24-6L-14-22 6-25 23-12 25 8 10 24-12 22-25 10Z" fill="#8a7568"/><circle cx="-6" cy="-6" r="5" fill="#6b594e"/><circle cx="9" cy="6" r="4" fill="#6b594e"/></g><path d="M${rx+10} ${ry-26}l14-24M${rx+24} ${ry-12}l16-22M${rx-6} ${ry-30}l8-20" stroke="#ff9a3d" stroke-width="4" stroke-linecap="round"/>`;
  a.wide=k(t,[.9,0],[1,1],[1.7,1],[1.8,0]);a.cr=t>1&&t<1.5?Math.sin(t*80)*2.5:0;a.claw=t>1&&t<1.5?1:0;a.mark=k(t,[.92,0],[.98,1],[1.4,1],[1.46,0]);a.mx=140;a.my=36;
  a.ex=k(t,[1.1,0],[1.24,-14],[1.5,122],[1.7,112],[2,30],[2.45,0]);a.ey+=k(t,[1.1,0],[1.24,16],[1.5,-48],[1.7,-52],[2.1,-24],[2.45,0]);a.er+=k(t,[1.1,0],[1.24,-10],[1.5,28],[1.8,10],[2.1,0]);a.es=k(t,[1.1,1],[1.24,.86],[2.1,.86],[2.4,1]);
  if(t>hit)for(let i=0;i<9;i++){const q=(t-hit)/.6,g=i*.7;if(q<1)a.front+=`<path d="M-7-3L2-8 8 2-2 8Z" fill="${i%2?"#8a7568":"#a5907f"}" transform="translate(${180+Math.cos(g)*76*q} ${0+Math.sin(g)*56*q+58*q*q}) rotate(${q*500+i*40})" opacity="${1-q*q}"/>`}
  if(t>1.74&&t<2.14){a.shut=1;a.claw=1;a.cy=-Math.abs(Math.sin((t-1.74)*15.7))*13}if(t>2.14)flee(a,t,2.14,.34);a.sparks.push([hit,180,0,2.8])}}),
 turns:scene({T:3.5,off:2.85,shape:"turns",dot:[50,22,11],tint:[120,170,255],x:184,play(t,a){
  const on=k(t,[.46,0],[.6,1],[2.7,1],[2.86,0]),hp=(x: number,v: number,c: string)=>`<rect x="${x}" y="-12" width="62" height="9" rx="4.5" fill="#1b2033" stroke="#dfe6ff" stroke-width="1.6"/><rect x="${x+2}" y="-10" width="${58*v}" height="5" rx="2.5" fill="${c}"/>`,mine=t<1.12?1:.98,its=k(t,[2.02,1],[2.2,0]);a.es=k(t,[.4,1],[.56,.86],[2.85,.86],[3,1]);
  // your turn; my turn
  const pick=t>1.42&&t<1.74,row=t>1.58?0:1;a.back=`<g opacity="${on}">${hp(20,mine,"#5dd39e")}${hp(154,its,its<.3?"#ff5a4d":"#5dd39e")}</g>`;a.front=pick?`<g transform="translate(84 6)"><rect width="66" height="40" rx="5" fill="#16204a" stroke="#dfe6ff" stroke-width="2"/><path d="M8 ${12+row*16}l6 3.6-6 3.6Z" transform="translate(0 -3.6)" fill="#ffd45c"/><g fill="#fff" font-family="system-ui,sans-serif" font-size="11" font-weight="800"><text x="19" y="16">HIT</text><text x="19" y="32">RUN</text></g></g>`:"";
  a.cx+=k(t,[.86,0],[.94,8],[1.08,-76],[1.18,-76],[1.34,0]);a.cy-=hop(t,.94,1.08,-14)+hop(t,1.18,1.34,-14);a.run=t<.24||t>.34&&t<.56;a.er+=k(t,[1.08,0],[1.12,-4],[1.24,0]);a.front+=word(48,18-24*lin(t,1.1,1.4),"1",20,"#fff",pop(t,1.1,1.36));
  a.sw=k(t,[1.74,0],[1.94,360]);a.pivot=[50,50];a.ex=k(t,[1.76,0],[1.86,-12],[2.02,106],[2.12,106],[2.32,0]);a.ey-=hop(t,1.86,2.02,-26)+hop(t,2.12,2.32,-26);a.front+=word(176,10-14*lin(t,2.02,2.5),"9999",32,"#ffd45c",pop(t,2.02,2.56),-6);a.wide=k(t,[1.8,0],[1.9,1]);a.look=-1;fling(a,t,2.04,.44,44,760);a.sparks.push([1.08,98,64,.7],[2.03,176,72,2.6])}}),
 arcade:scene({T:3.2,off:2.55,shape:"arcade",dot:[50,20,20],tint:[255,80,110],x:176,play(t,a){
  // the stick steers, the crab marches as in 1978
  const on=k(t,[.46,0],[.6,1],[2.5,1],[2.7,0]),st=Math.floor((t-.6)/.13),seq=[0,-1,-2,-1,0,1,2,1,0,-1,-2,-1,0],i=Math.max(0,Math.min(12,st));let s="";for(let r=0;r<2;r++)for(let j=0;j<4;j++){const dead=r===0&&j===1&&t>1.06||r===1&&j===2&&t>1.4;if(!dead&&t<1.98)s+=mini(136+j*26+seq[i]*4,8+r*22+Math.floor(Math.max(0,i)/4)*3,.08,0,on)}
  a.back=`<g opacity="${on}"><rect x="112" y="-22" width="124" height="126" rx="6" fill="#0a0d1c" stroke="#5a6cb0" stroke-width="3"/></g>`+s;a.cs=k(t,[.4,1],[.6,.6]);a.cy-=k(t,[.4,0],[.6,34],[1.7,34],[1.98,26]);if(t>.6&&t<1.98){a.cx=176+seq[i]*7;a.run=false;a.claw=st%2?1:0}
  const x=t>.6?seq[i]*8:0;a.lean=-x*.92*a.m;a.ball[0]+=x*a.m*1.25;a.worn=a.m>.9?`<rect x="70" y="84" width="${12}" height="${t%.3<.1?4:8}" rx="2" fill="#ff5a4d"/>`:"";
  const ship=174-x*1.2;a.front=on>0?`<path d="M${ship-9} 98V92H${ship-3}V86H${ship+3}V92H${ship+9}V98Z" fill="#5dff9b" opacity="${on}"/>`:"";for(const[f,h,tx,ty]of[[.88,1.06,162,2],[1.22,1.4,188,24],[1.72,1.98,176,64]]){const q=lin(t,f,h);if(q>0&&q<1)a.front+=`<rect x="${tx-1.5}" y="${86+(ty-86)*q}" width="3" height="9" fill="#fff"/>`;const p=lin(t,h,h+.3);if(p>0&&p<1)for(let j=0;j<8;j++)a.front+=`<rect x="${tx+Math.round(Math.cos(j*.785)*18*p/3)*3}" y="${ty+Math.round(Math.sin(j*.785)*18*p/3)*3}" width="4" height="4" fill="${j%2?"#ffd45c":"#ff7a35"}" opacity="${1-p}"/>`}
  a.front+=word(174,34,"+100",22,"#5dff9b",pop(t,2.02,2.46));a.wide=k(t,[1.8,0],[1.9,1]);if(t>1.98)fling(a,t,1.98,.4,30,500);a.sparks.push([1.98,176,62,1.8])}}),
 pet:scene({T:3.1,off:2.45,shape:"pet",dot:[50,56,15],tint:[120,230,170],x:186,play(t,a){
  // a feather on a string: left, right, and the cat has had enough
  const sw=t<1.4?Math.sin((t-.6)*11):0,fx=t>.56?118+sw*20:130,fy=44+Math.abs(sw)*12,play=t>.5&&t<1.62;a.gx=k(t,[.5,0],[.6,1])*(play?8+sw*5:4);a.gy=play?-2+Math.abs(sw)*5:0;a.er+=play?sw*8:0;
  a.worn=`<g opacity="${a.m}"><path d="M26 74L2 68M26 80L2 84M74 74L98 68M74 80L98 84" stroke="#aeb9d6" stroke-width="3" stroke-linecap="round"/><path d="M45 78H55L50 84Z" fill="#ff8fa8"/></g>`;const tail=Math.sin(t*(play?16:7))*14;a.under=`<path d="M22 92Q-14 100 -18 ${62+tail}" stroke="#d9d2ff" stroke-width="10" stroke-linecap="round" fill="none" opacity="${a.m}"/>`;
  if(t<1.66)a.front=`<path d="M${a.cx-34} 82L${a.cx-52} 34" stroke="#a87440" stroke-width="4" stroke-linecap="round"/><path d="M${a.cx-52} 34Q${(fx+a.cx-52)/2} 22 ${fx} ${fy}" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M${fx} ${fy}Q${fx-9} ${fy+10} ${fx} ${fy+24} ${fx+9} ${fy+10} ${fx} ${fy}Z" fill="#ff6b9f"/>`;a.cr=play?sw*4:0;a.shut=t>.7&&t<1.36?1:0;
  a.ey+=k(t,[1.3,0],[1.44,8],[1.5,8],[1.6,0]);a.ey-=hop(t,1.5,1.74,-46);a.ex=k(t,[1.3,0],[1.46,-10],[1.5,-10],[1.74,104],[2.0,96],[2.45,0]);a.es=k(t,[1.34,1],[1.46,.9],[1.62,1.04],[2.4,1]);a.wide=k(t,[1.46,0],[1.54,1]);a.sq=k(t,[1.72,0],[1.76,.5],[1.92,.3],[2,0]);if(t>1.94)flee(a,t,1.94,.34);a.front+=puffs(t,1.74,150,102,4,1);
  const d=lin(t,1.72,2.3);if(t>1.72&&d<1)for(let i=0;i<4;i++)a.front+=`<path d="M0-8Q-5 0 0 9 5 0 0-8Z" fill="#ff8fb8" transform="translate(${150+(i-1.5)*24*d+Math.sin(d*9+i)*6} ${30+d*56}) rotate(${i*60+d*200})" opacity="${1-d}"/>`;a.sparks.push([1.74,168,80,2.2])}}),
};

const OPEN: Record<string, Opening>={
 // `beats`: when each moment of the act falls, in seconds on the screen; the opening before them is its own.
 action:{T:4.9,back:[.8,1],start:.66,up:16,leap:24,until:1.08,run:t=>t<.38||t>.86,look:()=>-1,
  cx:t=>k(t,[.08,215],[.38,163],[.84,163],[1.08,137]),pr:t=>k(t,[.08,-30],[.36,-12],[.48,16],[.6,-14],[.72,12],[1,10]),
  beats:[[.8,1.05],[.98,1.4],[1.14,1.7],[1.24,1.87],[1.46,2.4],[2,3.42],[2.4,4.07],[2.82,4.72],[2.9,4.95],[3.22,5.5],[3.5,5.85],[3.66,6.05],[3.84,6.45],[4.46,7.2],[4.9,8]]},
 horror:{T:5.2,back:[.72,.95],start:.6,up:0,leap:5,sly:true,until:1.12,run:t=>t<.42||t>.95,
  cx:t=>k(t,[.08,225],[.42,163],[.92,163],[1.12,176]),look:t=>k(t,[.62,-1],[.7,1],[.98,1],[1.08,-1]),
  beats:[[.7,.4],[.95,1.05],[1.12,1.55],[1.36,2],[1.42,2.2],[1.9,2.95],[2.3,3.88],[2.42,4.12],[2.66,4.45],[2.74,4.6],[3,5.05],[3.2,5.4],[3.36,5.62],[3.5,5.85],[3.66,6.1],[3.78,6.3],[4.02,6.72],[4.2,7.2],[4.72,7.95],[5.2,8.7]]}};
const beat=(b: Beat[],t: number)=>{if(t<=b[0][0])return Math.max(0,b[0][1]-(b[0][0]-t)*3);for(let i=1;i<b.length;i++)if(t<b[i][0])return b[i-1][1]+(b[i][1]-b[i-1][1])*(t-b[i-1][0])/(b[i][0]-b[i-1][0]);return b[b.length-1][1]};
const opened=(name: string,t: number): Pose=>{const o=OPEN[name],u=beat(o.beats,t),a=ACTS[name](u),q=(t-o.start)/.18,[b,e]=o.back;
 a.u=u;a.T=o.T;a.near=k(t,[b,0],[e,1],[a.T-.42,1],[a.T,0]);
 a.jolt=q>0&&q<1?Math.sin(q*Math.PI):0;a.mark=o.sly?0:k(t,[o.start,0],[o.start+.06,1],[o.start+.34,1],[o.start+.44,0]);
 a.ey+=-o.up*a.jolt+hop(t,b,e,o.leap);if(!o.sly&&t>o.start&&t<b+.1)a.ex+=Math.sin(t*70)*1.3;
 if(!o.sly)a.ball[2]*=1-.3*k(t,[o.start,0],[o.start+.08,1],[b,1],[e,0]);a.es*=1+(o.sly?0:.09)*a.jolt;
 if(t<o.start)a.gx=k(t,[o.start-.22,0],[o.start-.08,8]);else if(t<b)a.gx=8;
 if(t<o.until){a.cx=o.cx(t);a.run=o.run(t);a.look=o.look(t);a.cr=0;if(o.pr)a.pr=o.pr(t)}
 return a};

/** The two oldest were made at leisure. */
const SPEED: Record<string, number>={action:1.27,horror:1.25};
/** The pose of a genre's act after so many seconds. */
export const pose=(name: string,t: number): Pose=>{if(!OPEN[name])return ACTS[name](t);const a=opened(name,t*SPEED[name]);a.T/=SPEED[name];return a};
/** `MoodName`s with an act for two. */
export const DUETS: string[]=Object.keys(ACTS);
