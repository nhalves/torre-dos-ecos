// O pé da torre na noite em que o som sumiu (1400×1100). A porta fica no meio, para o celular em pé. Usado por gerar-arte.cjs.
module.exports=({grad,rad,rr,fog,grain})=>{
const W=1400,H=1100,CX=700,FIO='#a9c4ea';
let pedras='';for(let y=-20;y<830;y+=58)for(let x=((y/58|0)%2)*-60-40;x<W;x+=rr(108,150)){const w=rr(92,118);pedras+=`<rect x="${x}" y="${y+rr(-3,3)}" width="${w}" height="50" rx="9" fill="#24355c" opacity="${rr(.12,.62)}"/>`}
const arco=(l,t,b)=>`M${CX-l} ${b}V${t+l}A${l} ${l} 0 0 1 ${CX+l} ${t+l}V${b}Z`;
let aduela='';for(let i=0;i<=12;i++){const a=Math.PI*i/12,c=Math.cos(a),s=Math.sin(a);aduela+=`<path d="M${CX-c*196} ${496-s*196}L${CX-c*252} ${496-s*252}" stroke="#0b1430" stroke-width="6"/>`}
const degrau=(i)=>{const y=838-i*42,l=150-i*13;return `<path d="M${CX-l} ${y}H${CX+l}V${y-26}H${CX-l}Z" fill="#0f2a3a" opacity="${1-i*.09}"/><path d="M${CX-l} ${y-26}H${CX+l}" stroke="#9ff0cf" stroke-width="4" opacity="${.18+i*.09}"/>`};
const tocha=(x)=>`<path d="M${x-9} 560H${x+9}L${x+5} 650H${x-5}Z" fill="#0a1026"/><path d="M${x-20} 548H${x+20}V564H${x-20}Z" fill="#0a1026"/><path d="M${x} 540C${x-14} 520 ${x+10} 506 ${x-4} 484C${x+20} 500 ${x+16} 524 ${x} 540Z" fill="#5a6f9d" opacity=".55"/>`;
const lampiao=(x,y,s)=>`<g transform="translate(${x} ${y}) rotate(${s*64})"><ellipse rx="20" ry="24" fill="#33456f"/><path d="M-10-24H10M-10 24H10" stroke="#0a1026" stroke-width="7"/><path d="M-12-16C-18-4-18 6-12 16" stroke="${FIO}" stroke-width="3" fill="none" opacity=".6"/></g>`;
return `<defs>${grad('tw',[[0,'#0b1430'],[.55,'#182850'],[1,'#22365f']])}${grad('tc',[[0,'#1e305a'],[1,'#080d20']])}${rad('tl',[[0,'#c9ffe6',.95],[.3,'#6fe0bd',.6],[1,'#1b5a5a',0]],'cx=".5" cy=".38" r=".62"')}</defs>
<rect width="${W}" height="${H}" fill="url(#tw)"/>${pedras}
<path d="M120 0C90 300 70 600 30 860M1280 0C1310 300 1330 600 1370 860" stroke="#060b1c" stroke-width="60" opacity=".35" fill="none" filter="url(#b30)"/>
<ellipse cx="${CX}" cy="560" rx="430" ry="420" fill="#6fe0bd" opacity=".2" filter="url(#b70)"/>
<g filter="url(#rough)"><path d="${arco(256,240,850)}" fill="#33477a"/>${aduela}<path d="${arco(196,300,850)}" fill="#071020"/></g>
<path d="M${CX-256} 850V496A256 256 0 0 1 ${CX+256} 496V850" fill="none" stroke="${FIO}" stroke-width="5" opacity=".6"/>
<path d="${arco(188,308,850)}" fill="url(#tl)"/>${[0,1,2,3,4,5,6,7].map(degrau).join('')}
<g filter="url(#rough)"><path d="M${CX-190} 470L${CX-318} 400V900L${CX-190} 846Z" fill="#101a38"/><path d="M${CX+190} 470L${CX+318} 400V900L${CX+190} 846Z" fill="#101a38"/></g>
${[-1,1].map(l=>`<path d="M${CX+l*192} 472V844M${CX+l*200} 560L${CX+l*312} 520M${CX+l*200} 740L${CX+l*312} 768" stroke="#8fe6c6" stroke-width="5" opacity=".6" fill="none"/>`).join('')}
<g transform="translate(${CX} 176)" filter="url(#rough)"><path d="M-9-52H9V-38C44-32 46 10 56 40L74 60H-74L-56 40C-46 10-44-32-9-38Z" fill="#40568c"/><circle cy="70" r="13" fill="#40568c"/><path d="M6-36L-10-8L12 10L-6 36L8 60" stroke="#080d20" stroke-width="7" fill="none"/></g>
${tocha(330)}${tocha(1070)}
<path d="M-10 ${H}V880C260 838 460 830 ${CX} 838C940 830 1140 838 1410 880V${H}Z" fill="url(#tc)" filter="url(#rough)"/><path d="M-10 880C260 838 460 830 ${CX} 838C940 830 1140 838 1410 880" stroke="${FIO}" stroke-width="4" opacity=".45" fill="none"/>
<path d="M${CX-150} 846L${CX-330} ${H}H${CX+330}L${CX+150} 846Z" fill="#6fe0bd" opacity=".2" filter="url(#b10)"/>
<g stroke="#060b1a" stroke-opacity=".5" stroke-width="4" fill="none"><path d="M60 930Q${CX} 880 1340 930M-10 1010Q${CX} 950 1410 1010"/>${[-4,-3,-2,-1,1,2,3,4].map(i=>`<path d="M${CX+i*62} 850L${CX+i*170} ${H}"/>`).join('')}</g>
${lampiao(430,934,1)}${lampiao(1010,962,-1)}${lampiao(250,1010,1.3)}
${[[380,1000,20],[560,1050,-30],[900,1030,50],[1090,1040,12],[480,890,70],[1180,930,-20]].map(([x,y,a],i)=>`<path d="M-13-9H13L0 17Z" transform="translate(${x} ${y}) rotate(${a})" fill="${['#4a4a78','#7088b8','#33588a'][i%3]}"/>`).join('')}
${Array.from({length:46},()=>`<circle cx="${CX+rr(-330,330)}" cy="${rr(260,900)}" r="${rr(1,3.6)}" fill="#c9ffe6" opacity="${rr(.2,.9)}"/>`).join('')}${fog(W,H,'#8fb0e6',.13)}${grain(W,H)}`;
};
