// A praça no fim da história (1400×1100). O miolo de 500 px conta a cena inteira, para o celular em pé. Usado por gerar-arte.cjs.
module.exports=({grad,rad,rr,fog,grain})=>{
const W=1400,H=1100,CX=700;
const FIO='#ffeec2';
const morro=(d,f,q=.4)=>`<path d="${d}V${H}H-10Z" fill="${f}" filter="url(#rough)"/><path d="${d}" fill="none" stroke="${FIO}" stroke-opacity="${q}" stroke-width="3"/>`;
const janela=(x,y,w,h,q=.6)=>`<rect x="${x-w/2-7}" y="${y-h/2-7}" width="${w+14}" height="${h+14}" rx="10" fill="#ffb75e" opacity="${q}" filter="url(#b10)"/><path d="M${x-w/2} ${y+h/2}V${y-h/4}A${w/2} ${w/2} 0 0 1 ${x+w/2} ${y-h/4}V${y+h/2}Z" fill="#ffe6ad"/><path d="M${x} ${y-h/2}V${y+h/2}M${x-w/2} ${y}H${x+w/2}" stroke="#6b3f1e" stroke-width="2.5"/>`;
// `lado`: 1 = a luz vem da direita
const casa=(x,y,w,h,t,c,lado,j)=>{const a=x-w/2,b=x+w/2,l=lado>0?b:a;return `<g filter="url(#rough)"><path d="M${a} ${y}V${y-h}H${b}V${y}Z" fill="${c}"/><path d="M${a-16} ${y-h+4}L${x} ${y-h-t}L${b+16} ${y-h+4}Z" fill="#132227"/><path d="M${x+(lado>0?-1:1)*w*.24-11} ${y-h-t*.3}V${y-h-t*1.02}h22V${y-h-t*.3}Z" fill="#132227"/></g><path d="M${x} ${y-h-t-2}L${l+lado*16} ${y-h+3}M${l} ${y-h+8}V${y}" stroke="${FIO}" stroke-opacity=".75" stroke-width="3.5" fill="none"/>${j.map(([q,r,ww,hh])=>janela(x+w*q,y-h*r,ww,hh)).join('')}`};
const gente=(x,y,s,lado,o={})=>{const c='#101d22';return `<g transform="translate(${x} ${y}) scale(${s*lado} ${s})"><ellipse cy="2" rx="26" ry="5" fill="#0a1416" opacity=".5"/><path d="M-17 0C-20-34-16-62 0-66C16-62 20-34 17 0Z" fill="${c}"/><circle cy="-78" r="12.5" fill="${c}"/>${o.chapeu?`<path d="M-20-84H20L10-90L6-104H-6L-10-90Z" fill="${c}"/>`:''}${o.braco?`<path d="M10-52C26-62 30-80 31-98" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/>`:''}${o.crianca?`<path d="M12-40C22-46 26-54 28-62" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`:''}<path d="M13-79A13 13 0 0 0 4-90M16-4C18-34 14-56 3-64" stroke="${FIO}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/></g>`};
let estrelas='';for(let i=0;i<60;i++)estrelas+=`<circle cx="${rr(0,W)}" cy="${rr(0,260)}" r="${rr(.8,2.2)}" fill="#eafff0" opacity="${rr(.15,.7)}"/>`;
const onda=(r,q)=>`<ellipse cx="${CX}" cy="196" rx="${r}" ry="${r*.62}" fill="none" stroke="#ffeec2" stroke-width="4" opacity="${q}"/>`;
const multidao=[];
for(const l of [-1,1]){
 [[250,806,.86],[300,816,.9],[214,832,.98],[352,800,.82],[424,808,.84],[500,814,.88],[575,824,.9],[270,872,1.12],[390,884,1.14],[470,872,1.1],[560,888,1.16],[640,870,1.1]].forEach(([d,y,s],i)=>multidao.push([y,gente(CX+l*d,y,s,-l,{chapeu:(i+(l>0?1:0))%4===0,braco:(i*3+(l>0?1:0))%4===1})]));
 multidao.push([858,gente(CX+l*196,858,.66,-l,{crianca:true})]);
}
const janelasTorre=[[0,300],[-26,370],[26,370],[0,440],[-30,510],[30,510]];
const varal=(x1,y1,x2,y2,c)=>{let s=`<path d="M${x1} ${y1}Q${(x1+x2)/2} ${Math.max(y1,y2)+66} ${x2} ${y2}" stroke="#132227" stroke-width="3" fill="none"/>`;for(let i=1;i<9;i++){const t=i/9,x=(1-t)*(1-t)*x1+2*t*(1-t)*(x1+x2)/2+t*t*x2,y=(1-t)*(1-t)*y1+2*t*(1-t)*(Math.max(y1,y2)+66)+t*t*y2;s+=`<path d="M${x-11} ${y}H${x+11}L${x} ${y+25}Z" fill="${c[i%c.length]}"/>`}return s};
const cores=['#e2694a','#ffe0a0','#5fae9c','#c96a96'];
return `<defs>${grad('pc',[[0,'#123a48'],[.2,'#2f7a7c'],[.38,'#a6cfae'],[.5,'#ffdca0'],[.6,'#f6a76a'],[1,'#5a3a3a']])}${grad('pt',[[0,'#24494c'],[.7,'#1d3b40'],[1,'#3a5a52']])}${grad('pp',[[0,'#f2c98a'],[.35,'#a9825c'],[1,'#3a3431']])}${rad('ps',[[0,'#fff6d2',.95],[.3,'#ffe6a4',.6],[1,'#ffe6a4',0]],'cx=".5" cy=".5" r=".5"')}</defs>
<rect width="${W}" height="${H}" fill="url(#pc)"/>${estrelas}<ellipse cx="${CX}" cy="560" rx="620" ry="330" fill="url(#ps)"/>
<ellipse cx="${CX}" cy="196" rx="300" ry="220" fill="url(#ps)" opacity=".8"/>${onda(120,.8)}${onda(210,.55)}${onda(320,.36)}${onda(450,.22)}${onda(600,.13)}
${morro(`M-10 600C200 520 420 590 620 560C820 540 1050 500 1410 580`,'#5f8f80')}
<g filter="url(#rough)"><path d="M638 660L652 262H748L762 660Z" fill="url(#pt)"/><path d="M640 250H760V272H640ZM634 400H766V418H634Z" fill="#17323a"/><path d="M652 252V160H668V252ZM732 252V160H748V252Z" fill="#17323a"/><path d="M632 164L700 84L768 164Z" fill="#17323a"/></g><path d="M700 82L770 164M749 262L764 660" stroke="${FIO}" stroke-width="4" stroke-opacity=".8" fill="none"/>
<circle cx="${CX}" cy="206" r="46" fill="#ffd77e" opacity=".8" filter="url(#b10)"/><path d="M696 166H704V176C722 180 723 204 728 220L736 230H664L672 220C677 204 678 180 696 176Z" fill="#ffe9a8"/><circle cx="${CX}" cy="236" r="6" fill="#ffe9a8"/>
${janelasTorre.map(([x,y])=>janela(CX+x,y,15,26,.7)).join('')}
${morro(`M-10 664C240 600 470 660 700 636C930 660 1160 606 1410 660`,'#3d6a60')}${fog(W,700,'#ffe9c0',.3)}
${casa(392,742,120,104,62,'#35474a',1,[[-.2,.5,20,30],[.2,.5,20,30]])}${casa(1008,742,120,104,62,'#35474a',-1,[[-.2,.5,20,30],[.2,.5,20,30]])}${casa(505,722,92,80,50,'#456062',1,[[0,.5,20,28]])}${casa(895,722,92,80,50,'#456062',-1,[[0,.5,20,28]])}
${casa(258,790,170,176,92,'#243a3f',1,[[-.22,.7,26,38],[.2,.7,26,38],[.2,.27,26,38]])}${casa(1142,790,170,176,92,'#243a3f',-1,[[-.2,.7,26,38],[.22,.7,26,38],[-.2,.27,26,38]])}
<path d="M-10 ${H}V812C180 770 340 748 520 734H880C1060 748 1220 770 1410 812V${H}Z" fill="url(#pp)" filter="url(#rough)"/>
<path d="M640 734C600 850 560 970 520 ${H}H880C840 970 800 850 760 734Z" fill="#ffe3a6" opacity=".5" filter="url(#b10)"/>
<g stroke="#4a3a30" stroke-opacity=".28" stroke-width="3" fill="none">${[770,812,866,934,1016].map(y=>`<path d="M${CX-(y-600)*2.6} ${y+18}Q${CX} ${y-14} ${CX+(y-600)*2.6} ${y+18}"/>`).join('')}${[-5,-4,-3,-2,-1,1,2,3,4,5].map(i=>`<path d="M${CX+i*34} 734L${CX+i*150} ${H}"/>`).join('')}</g>
${casa(76,880,240,300,130,'#182b30',1,[[-.2,.76,34,50],[.22,.76,34,50],[.22,.4,34,50]])}${casa(1324,880,240,300,130,'#182b30',-1,[[-.22,.76,34,50],[.2,.76,34,50],[-.22,.4,34,50]])}
${varal(196,590,640,560,cores)}${varal(1204,590,760,560,cores)}
${multidao.sort((a,b)=>a[0]-b[0]).map((m)=>m[1]).join('')}
${Array.from({length:44},()=>`<circle cx="${rr(200,1200)}" cy="${rr(300,960)}" r="${rr(1,3.4)}" fill="#fff3c8" opacity="${rr(.25,.9)}"/>`).join('')}${grain(W,H)}`;
};
