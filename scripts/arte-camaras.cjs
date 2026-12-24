// Câmaras de equipamento: três guardiões, três portas e o cofre de cada uma. Usado por gerar-arte.cjs.
module.exports=({gd,luz,olho,sim,grad,rad,rr,fog,dust,grain})=>{
const G=s=>`<g filter="url(#rough)">${s}</g>`;
const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const l=(d,c,w,x='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const e=(x,y,rx,ry,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const brilho=(x,y,r,c,o=.6)=>e(x,y,r,r,c,`opacity="${o}" filter="url(#b30)"`);
const giro=(n,f,a0=0)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${a0+i*360/n})">${f(i)}</g>`).join('');
const BD='url(#bd)';
// ---------- cores de cada câmara ----------
const COR={
arma:{b:'#3d5560',lo:'#0e1a20',rim:'#d6f0ee',glow:'#ff9a4a',luz:'#ffd9a0',meio:'#e0773a',par:'#24353c',par2:'#0c151a',aco:'#c9d8da',aco2:'#74898f'},
armadura:{b:'#8a93a6',lo:'#23283a',rim:'#ffffff',glow:'#ff7d9c',luz:'#ffd6dc',meio:'#b8506c',par:'#3a2438',par2:'#160d18',aco:'#dfe3ec',aco2:'#737c92'},
amuleto:{b:'#3c2f63',lo:'#120d26',rim:'#c8fff0',glow:'#58e6c8',luz:'#c9fff0',meio:'#2f8f94',par:'#241d45',par2:'#0c0a1c',aco:'#b9a7ea',aco2:'#5b4c92'}};
const lamina=(L,w,c)=>p(`M${-w} 0V${-L*.78}L0 ${-L}L${w} ${-L*.78}V0Z`,c.aco)+p(`M0 0V${-L}L${w} ${-L*.78}V0Z`,c.aco2);
const espada=(L,w,c,cabo='#5a3320')=>lamina(L,w,c)+p(`M${-w*2.6} -6H${w*2.6}V14H${-w*2.6}Z`,cabo)+l('M0 14V54',cabo,w*.9)+e(0,62,w*.9,w*.9,c.glow);
// ---------- guardiões (origem no meio da base, ~520 de altura) ----------
const guardioes={
arma:()=>{const c=COR.arma;
const braco=(d,mx,my,r,esp)=>l(d,c.lo,34)+l(d,c.b,24)+`<g transform="translate(${mx} ${my}) rotate(${r})">${esp}</g>`+e(mx,my,21,20,'#5a3320');
return gd(c)+brilho(0,-260,280,c.glow,.42)+
G(braco('M84-318C170-372 214-392 226-430',226,-436,22,espada(170,17,c))+braco('M-84-318C-170-372-214-392-226-430',-226,-436,-22,espada(170,17,c))+
 // cavalete
 p('M-150 14L-104-168H-70L-104 14ZM150 14L104-168H70L104 14Z','#3b2418')+p('M-172 6H-82V22H-172ZM82 6H172V22H82Z','#24140d')+l('M-120-58H120','#24140d',16))+
 // a pedra de amolar é o corpo
 G(`<g transform="translate(0 -182)">${e(0,0,164,164,'#1b2a30')}${e(0,0,152,152,'#7b8a86')}${e(-8,-8,136,136,'#94a49d')}${e(0,0,96,96,'#6b7a77')}${giro(12,i=>l(`M0-${104+i%3*6}V-${126+i%2*8}`,'#5a6966',6),9)}${giro(5,()=>l('M20-92L34-136','#c9d6cd',5),30)}</g>`)+
 `<g transform="translate(0 -182)">${e(0,0,62,62,c.lo)}</g>`+luz(0,-182,40,40,c.glow)+
 // fagulhas saindo da pedra
 [[178,-206,-6],[190,-176,14],[176,-140,30],[196,-232,-22]].map(([x,y,r],i)=>`<g transform="translate(${x-22} ${y}) rotate(${r})">${l('M0 0H54',c.glow,9,'filter="url(#b4)"')}${l(`M0 0H${40+i*7}`,'#fff0c4',4)}</g>`).join('')+
 // avental, cabeça e capuz
 G(p('M-112-330C-70-372 70-372 112-330L96-282C40-312-40-312-96-282Z','#5a3320')+p('M0-520C76-520 112-466 104-398C98-350 58-326 0-326C-58-326-98-350-104-398C-112-466-76-520 0-520Z',BD)+p('M0-520C30-566 78-566 104-540C70-540 56-518 52-500ZM0-476C52-476 76-446 72-404C68-368 40-352 0-352C-40-352-68-368-72-404C-76-446-52-476 0-476Z',c.lo)+
 p('M-58-372L-34-336L0-322L34-336L58-372C30-354-30-354-58-372Z','#d9c8a4')+l('M-30-344L-24-330M0-350V-326M30-344L24-330','#a08d66',5)+l('M-96-420H96','#5a3320',12))+
 sim(e(34,-420,33,33,'#b98536')+e(34,-420,24,24,'#2b0f08')+e(34,-420,17,17,c.glow)+e(28,-427,6,6,'#fff'))+
 G(braco('M88-292C150-250 176-208 164-128',164,-118,164,p('M-26 4V-120C-26-140 34-144 40-116L44 4Z',c.aco)+p('M20 4V-132C32-130 40-124 40-116L44 4Z',c.aco2)+e(24,-104,8,8,c.lo)+l('M0 8V40','#5a3320',18))+
   braco('M-88-292C-150-250-176-208-164-128',-164,-118,-160,p('M-8 0L-20-128C10-150 24-110 14 0Z',c.aco)+p('M2 0L-2-138C20-132 22-90 14 0Z',c.aco2)+l('M2 8V40','#5a3320',16)))},
armadura:()=>{const c=COR.armadura;
const placa=(d,x='')=>p(d,BD,x);
return gd(c)+brilho(0,-270,290,c.glow,.45)+
 // capa rasgada
 G(p('M-120-392C-210-300-236-150-220 12L-176-14L-150 14L-116-16L-80 12L80 12L116-16L150 14L176-14L220 12C236-150 210-300 120-392Z','#6d2440')+l('M-168-250C-188-160-190-80-186-10M168-250C188-160 190-80 186-10','#40142a',7))+
 // pernas
 G(sim(placa('M18-134H92L100-64L92-18H34L22-64Z')+p('M26-22H102C120-18 128 0 126 14H22Z',c.aco2)+l('M28-66H98',c.lo,7)+p('M52-104L66-78L52-56L40-78Z',c.glow,'opacity=".8"')))+
 // peito aberto, vazio por dentro
 G(placa('M0-408C96-408 158-372 160-304C162-226 134-160 104-122H-104C-134-160-162-226-160-304C-158-372-96-408 0-408Z')+p('M-22-392C-66-330-70-220-30-128H30C70-220 66-330 22-392Z',c.lo)+l('M-22-392C-66-330-70-220-30-128M30-128C70-220 66-330 22-392',c.aco,7)+sim(l('M70-330C112-326 134-300 138-268M62-232C96-228 116-214 126-196',c.lo,6,'opacity=".6"')+l('M112-376C140-362 150-336 150-304','#fff',7,'opacity=".8"')))+
 luz(0,-258,46,84,c.glow)+[[-14,-340,5],[10,-310,7],[-6,-200,6],[14,-176,4]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')+
 // ombreiras
 G(sim(placa('M104-394C176-440 250-392 244-300C212-318 160-318 122-296Z')+l('M120-316C162-340 206-342 236-326',c.lo,6)+l('M130-392C176-420 220-396 232-352','#fff',7,'opacity=".85"')+p('M170-414L202-486L214-400Z',c.aco2)))+
 // braço da espada e escudo-torre
 G(l('M200-300C236-250 240-210 226-168',c.lo,50)+l('M200-300C236-250 240-210 226-168',c.b,38)+`<g transform="translate(228 -150) rotate(16)">${espada(330,23,c,'#6d2440')}</g>`+e(228,-140,30,28,c.aco2))+
 G(p('M-296-330C-240-352-170-352-114-330C-104-200-128-70-205-6C-282-70-306-200-296-330Z',c.lo)+p('M-282-318C-236-334-174-334-128-318C-120-206-142-96-205-34C-268-96-290-206-282-318Z',c.aco)+p('M-205-332C-176-332-150-326-128-318C-120-206-142-96-205-34Z',c.aco2)+p('M-205-270L-166-212L-205-130L-244-212Z','#6d2440'))+luz(-205,-208,20,28,c.glow)+
 // elmo flutuando, sem ninguém dentro
 brilho(0,-428,58,c.glow,.8)+
 G(placa('M0-566C62-566 90-520 86-466L78-424C50-404-50-404-78-424L-86-466C-90-520-62-566 0-566Z')+p('M-68-484H68L58-446L10-452L0-418L-10-452L-58-446Z',c.lo)+l('M0-564V-488','#fff',7,'opacity=".8"')+p('M-12-560C-30-620 20-650 78-622C54-616 44-596 50-566C34-582 18-580 12-560Z','#d8486f'))+
 sim(e(32,-468,15,7,c.glow)+e(32,-468,8,4,'#fff'))},
amuleto:()=>{const c=COR.amuleto,O='#d8c79a';
const joia=(x,y,k,cor,t)=>`<g transform="translate(${x} ${y}) scale(${k})">${l('M0-44V-14',O,4)}${t===0?p('M0-16L16 4L0 30L-16 4Z',cor)+p('M0-16L16 4H-16Z','#fff','opacity=".5"'):t===1?e(0,6,17,17,O)+e(0,6,11,11,cor)+e(-4,2,3.5,3.5,'#fff'):l('M0-10A15 15 0 1 0 12 16',O,6)+e(4,6,5,5,cor)}</g>`;
return gd(c)+brilho(0,-270,280,c.glow,.42)+
 // casaco aberto como duas asas
 G(p('M0-420C70-420 120-380 180-300C260-262 306-190 300-110C270-134 250-130 236-104C214-128 190-122 176-92C160-60 160-20 168 12C120-8 60-10 0 8C-60-10-120-8-168 12C-160-20-160-60-176-92C-190-122-214-128-236-104C-250-130-270-134-300-110C-306-190-260-262-180-300C-120-380-70-420 0-420Z',c.lo)+
  p('M0-398C60-394 104-352 160-284C228-250 272-196 280-146C254-154 236-144 228-126C206-142 180-134 164-106C146-70 144-34 148-8C100-22 50-22 0-8C-50-22-100-22-148-8C-144-34-146-70-164-106C-180-134-206-142-228-126C-236-144-254-154-280-146C-272-196-228-250-160-284C-104-352-60-394 0-398Z','#5a3f8f')+
  p('M0-398C36-380 60-250 52-10C34-16 16-14 0-8C-16-14-34-16-52-10C-60-250-36-380 0-398Z',c.b)+l('M0-380V-12',c.lo,6)+l('M160-284C190-240 196-190 176-120M-160-284C-190-240-196-190-176-120',c.lo,6,'opacity=".6"'))+
 [[-128,-226,1.05,0],[-84,-196,.95,1],[-206,-196,1,2],[-138,-128,1,1],[-92,-96,1.05,0],[-250,-172,.8,0],[128,-226,1.05,1],[84,-196,.95,0],[206,-196,1,0],[138,-128,1,2],[92,-96,1.05,1],[250,-172,.8,1]].map(([x,y,k,t],i)=>joia(x,y,k,['#58e6c8','#ff8fb0','#ffd27a','#8fb8ff'][i%4],t)).join('')+
 // braços finos: um oferece, o outro esconde
 G(l('M96-350C170-380 214-372 236-420',c.lo,32)+l('M96-350C170-380 214-372 236-420',c.b,20)+e(240,-430,19,18,'#e9dcf5')+l('M240-442L226-466M246-444L250-470M254-438L270-458','#e9dcf5',9)+l('M250-466C300-440 296-380 262-352C236-330 226-372 236-410',O,5)+
  l('M-96-350C-166-338-196-370-214-412',c.lo,32)+l('M-96-350C-166-338-196-370-214-412',c.b,20)+e(-218,-420,19,18,'#e9dcf5')+l('M-226-432L-244-452M-218-436L-222-460M-208-432L-200-454','#e9dcf5',9))+
 `<g transform="translate(262 -334)">${p('M0-26L28 4L0 48L-28 4Z','#58e6c8')}${p('M0-26L28 4H-28Z','#d8fff4')}</g>`+brilho(262,-326,44,'#58e6c8',.7)+
 // gola, máscara e cartola de três pontas
 G(p('M-78-394C-40-430 40-430 78-394L46-350L0-376L-46-350Z','#ff8fb0')+p('M0-536C50-536 72-500 68-456C64-420 34-392 0-384C-34-392-64-420-68-456C-72-500-50-536 0-536Z','#f3ecfa')+p('M0-536C50-536 72-500 68-456C64-420 34-392 0-384Z','#cbbbe6')+
  p('M-96-512C-40-538 40-538 96-512L70-494C30-508-30-508-70-494ZM-58-520L-74-610L-22-572L0-632L22-572L74-610L58-520C20-532-20-532-58-520Z',c.lo)+l('M-60-536C-20-546 20-546 60-536','#58e6c8',7)+e(-74,-612,10,10,'#ff8fb0')+e(0,-636,12,12,'#58e6c8')+e(74,-612,10,10,'#ff8fb0'))+
 e(28,-462,23,23,O)+e(28,-462,17,17,c.lo)+e(28,-462,9,9,c.glow)+e(25,-465,3,3,'#fff')+l('M50-456C66-430 60-410 54-396',O,3)+
 p('M-46-464C-38-478-18-478-10-464C-18-454-38-454-46-464Z',c.lo)+e(-28,-464,5,6,c.glow)+l('M-26-422C-6-408 18-408 34-426',c.lo,6)+luz(0,-300,22,28,c.glow)}};
// ---------- o cofre onde a luta acontece ----------
// `hz` = onde o guardião pisa; o grande disco de luz atrás dele é a porta, aberta
const cofre=(q,W,H,hz,k)=>{const c=COR[q],cx=W/2,cy=hz-300*k,R=330*k;
const parede={
arma:()=>giro(16,i=>`<g transform="translate(0 ${-R-54*k}) scale(${k*(i%2?1.05:1.4)})">${lamina(150,13,{aco:'#5d747b',aco2:'#354950'})}${p('M-34-6H34V10H-34Z','#5a3320')}</g>`),
armadura:()=>giro(12,i=>`<g transform="translate(0 ${-R-120*k}) scale(${k*1.1})">${p('M-52-46C-20-58 20-58 52-46C56 6 40 44 0 66C-40 44-56 6-52-46Z',i%2?'#6b4560':'#8d6478')}${p('M0-54C20-54 36-52 52-46C56 6 40 44 0 66Z','#000','opacity=".28"')}${p('M0-26L16 0L0 32L-16 0Z','#ff7d9c','opacity=".55"')}</g>`),
amuleto:()=>Array.from({length:Math.round(W/84)},(_,i)=>{const x=40+i*84,L=(hz*.2+((i*137)%7)*hz*.055)*(Math.abs(x-cx)<R*.7?.45:1);const g=['#58e6c8','#ff8fb0','#8fb8ff'][i%3];return l(`M${x} -20V${L}`,'#6a5aa6',4,'stroke-dasharray="9 7"')+brilho(x,L+20,26,g,.5)+(i%2?p(`M${x} ${L}L${x+17} ${L+22}L${x} ${L+54}L${x-17} ${L+22}Z`,g)+p(`M${x} ${L}L${x+17} ${L+22}H${x-17}Z`,'#fff','opacity=".5"'):e(x,L+22,20,20,'#b9a7ea')+e(x,L+22,12,12,g))}).join('')}[q]();
const col=(x,w)=>`<g filter="url(#stone)">${p(`M${x-w/2} -20H${x+w/2}V${hz+34*k}H${x-w/2}Z`,c.par2)}</g>${p(`M${x-w*.7} ${hz}H${x+w*.7}V${hz+44*k}H${x-w*.7}Z`,c.par2)}${l(`M${x+(x<cx?1:-1)*w/2} -20V${hz}`,c.luz,4,'opacity=".45"')}`;
return `<defs>${grad('cp',[[0,c.par2],[.5,c.par],[1,c.par2]])}${rad('cd',[[0,'#fffaf0'],[.32,c.luz],[.75,c.meio],[1,c.par]],'cx=".5" cy=".55" r=".55"')}${grad('ch',[[0,c.meio],[.12,c.par],[1,c.par2]])}</defs>
<rect width="${W}" height="${H}" fill="url(#cp)" filter="url(#stone)"/>${e(cx,cy,R*2,R*1.8,c.meio,'opacity=".5" filter="url(#b70)"')}
${q==='amuleto'?'':`<g transform="translate(${cx} ${cy})" filter="url(#rough)">${parede}</g>`}
<g filter="url(#rough)">${e(cx,cy,R+44*k,R+44*k,c.par2)}${e(cx,cy,R+26*k,R+26*k,c.aco2)}${e(cx,cy,R+4*k,R+4*k,c.par2)}</g>${e(cx,cy,R-6*k,R-6*k,'url(#cd)')}
<g transform="translate(${cx} ${cy})">${giro(16,()=>e(0,-R-15*k,8*k,8*k,c.par2)+e(-2*k,-R-17*k,3*k,3*k,c.luz),11.25)}</g>
<g opacity=".32">${[.78,.56,.34].map(f=>`<circle cx="${cx}" cy="${cy}" r="${R*f}" fill="none" stroke="${c.par}" stroke-width="${5*k}" stroke-dasharray="${70*k} ${18*k}"/>`).join('')}</g>
${q==='amuleto'?parede:''}
${col(W*.045,W*.07)}${col(W*.955,W*.07)}
<rect y="${hz-30*k}" width="${W}" height="${H-hz+30*k}" fill="url(#ch)"/>${l(`M0 ${hz-30*k}H${W}`,c.luz,3,'opacity=".5"')}
${e(cx,hz+30*k,R*1.25,62*k,c.par2)}${e(cx,hz+14*k,R*1.2,56*k,c.par)}<ellipse cx="${cx}" cy="${hz+12*k}" rx="${R*1.05}" ry="${44*k}" fill="${c.meio}" opacity=".55"/><ellipse cx="${cx}" cy="${hz+12*k}" rx="${R*1.05}" ry="${44*k}" fill="none" stroke="${c.luz}" stroke-width="4" opacity=".7"/>
<g stroke="${c.luz}" stroke-opacity=".14" stroke-width="3">${[-6,-5,-4,-3,-2,-1,1,2,3,4,5,6].map(i=>`<path d="M${cx+i*W*.11} ${hz+70*k}L${cx+i*W*.2} ${H}"/>`).join('')}${[110,176,262].map(y=>`<path d="M0 ${hz+y*k}H${W}"/>`).join('')}</g>
${e(cx,hz+190*k,W*.42,70*k,c.glow,'opacity=".16" filter="url(#b30)"')}${fog(W,H,c.luz,.13)}${dust(46,W*.08,W*.92,H*.1,H*.92,c.luz)}${grain(W,H)}`};
// ---------- as portas do painel (300×400) ----------
const porta=q=>{const c=COR[q],arco=(m,b=392)=>`M${m} ${b}V${150}A${150-m} ${150-m} 0 0 1 ${300-m} 150V${b}Z`;
const folha={
arma:()=>[0,1,2,3,4].map(i=>`<g transform="translate(${62+i*44} 392)">${lamina(i===2?330:i%3===1||i===3?306:266,21,c)}</g>`).join('')+p('M34 236H266V262H34ZM34 330H266V356H34Z','#5a3320')+l('M34 236H266M34 330H266','#8a5a38',4),
armadura:()=>p(arco(38),c.aco2)+p('M150 38A112 112 0 0 1 262 150V392H150Z','#59617a')+l('M150 40V392',c.lo,9)+[0,1,2,3].map(i=>l(`M42 ${176+i*58}C80 ${196+i*58} 120 ${196+i*58} 146 ${184+i*58}M154 ${184+i*58}C180 ${196+i*58} 220 ${196+i*58} 258 ${176+i*58}`,c.lo,6,'opacity=".55"')).join('')+p('M90 120C126 104 174 104 210 120C214 190 192 238 150 264C108 238 86 190 90 120Z',c.lo)+p('M102 130C132 118 168 118 198 130C202 186 182 226 150 248C118 226 98 186 102 130Z','#a03a58'),
amuleto:()=>p(arco(38),c.b)+p('M150 38A112 112 0 0 1 262 150V392H150Z','#2c2150')+[60,96,204,240].map((x,i)=>l(`M${x} ${i%3?70:104}V${300+i%2*36}`,'#b9a7ea',5,'stroke-dasharray="9 7"')+p(`M${x} ${300+i%2*36}l12 16l-12 24l-12-24Z`,['#ff8fb0','#58e6c8'][i%2])).join('')+e(150,192,66,66,c.lo)+e(150,192,56,56,'#b9a7ea')+e(150,192,44,44,c.lo)}[q]();
const luzes={arma:luz(150,249,20,20,c.glow),armadura:luz(150,182,22,30,c.glow),amuleto:p('M108 192C126 164 174 164 192 192C174 220 126 220 108 192Z','#eafff8')+e(150,192,20,20,c.glow)+e(150,192,9,18,c.lo)}[q];
return gd(c)+`${e(150,210,120,180,c.glow,'opacity=".35" filter="url(#b30)"')}${G(p(arco(6),c.par2)+p(arco(20),c.par)+p(arco(30),c.glow,'opacity=".8"'))}${G(folha)}${l('M30 392V150A120 120 0 0 1 270 150V392',c.luz,3,'opacity=".7"')}${luzes}${[[13,150],[28,90],[74,40],[150,20],[226,40],[272,90],[287,150],[13,270],[287,270]].map(([x,y])=>e(x,y,5,5,c.luz,'opacity=".75"')).join('')}`};
const S={};
for(const q of ['arma','armadura','amuleto']){
 S['guardiao-'+q]=[720,620,.88,()=>`<g transform="translate(360 556) scale(${{arma:.88,armadura:.86,amuleto:.86}[q]})">${guardioes[q]()}</g>`];
 S['camara-'+q+'-r']=[780,1240,.82,()=>cofre(q,780,1240,940,1)];
 S['camara-'+q+'-l']=[1600,1000,.82,()=>cofre(q,1600,1000,640,.86)];
 S['porta-'+q]=[300,400,.88,()=>porta(q)];
}
return S;};
