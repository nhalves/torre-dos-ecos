// Traços comuns aos desenhos de monstros: borda rasgada, preenchimento, linha, elipse e luz.
const G=s=>`<g filter="url(#rough)">${s}</g>`;
const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const l=(d,c,w,x='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const e=(x,y,rx,ry,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const BD='url(#bd)';
const brilho=(x,y,r,c,o=.6)=>e(x,y,r,r,c,`opacity="${o}" filter="url(#b30)"`);
const olhinho=(x,y,rx,ry,c,g)=>e(x,y,rx*2,ry*2,g,'opacity=".65" filter="url(#b10)"')+e(x,y,rx,ry,c);
module.exports={G,p,l,e,BD,brilho,olhinho};
