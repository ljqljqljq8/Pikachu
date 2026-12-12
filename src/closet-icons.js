import {formalIcon} from './formal-icons.js'
import {irises} from './bulba.js'
import {fabrics} from './tailoring.js'

const drawing=content=>'<svg viewBox="0 0 80 72" aria-hidden="true" fill="none" stroke="#744837" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>'
const symbols={
 shuffle:'<path d="M21 19H59Q67 19 67 27V58Q67 66 59 66H21Q13 66 13 58V27Q13 19 21 19Z" fill="#fff6d8" stroke-width="5"/><g stroke-width="9"><path d="M27 32h.1M53 32h.1M40 43h.1M27 54h.1M53 54h.1"/></g>',
 spin:'<path d="M50 16C81 20 88 53 43 54S2 22 28 17M21 6L31 17 21 29" stroke-width="7" stroke="currentColor"/>',
 walk:'<g fill="currentColor" stroke="none" transform="rotate(-25 40 36)"><ellipse cx="40" cy="47" rx="20" ry="16"/><ellipse cx="15" cy="29" rx="8" ry="11"/><ellipse cx="40" cy="17" rx="9" ry="12"/><ellipse cx="65" cy="29" rx="8" ry="11"/></g>',
 hop:'<path d="M15 36 40 10 65 36M40 13V51M14 64H66" stroke-width="7" stroke="currentColor"/>',
 ok:'<path d="M12 37 32 55 67 16" stroke="currentColor" stroke-width="10"/>',
 reset:'<path d="M11 11V32H32M12 31C25 -3 70 5 67 39C65 64 36 70 20 56" stroke="currentColor" stroke-width="7"/>'
}
export const symbol=k=>drawing(symbols[k])
const none='<circle cx="40" cy="36" r="23" stroke="#baa485" stroke-width="5"/><path d="M24 52L56 20" stroke="#baa485" stroke-width="5"/>'
const bow='<path d="M40 35Q8 4 9 35T40 37Q71 65 71 35T40 35" fill="#ca8fea"/><path d="M38 37L24 59L34 57L40 63L45 38" fill="#b271dc"/><circle cx="40" cy="36" r="8" fill="#ffc34b"/>'
function hat(i){
 return ['', '<path d="M18 48V57Q40 63 62 57V45" fill="#b43147"/><ellipse cx="40" cy="36" rx="33" ry="18" fill="#fa5967"/><path d="M40 20Q21 21 24 11Q35 7 40 19Q46 4 56 10Q59 22 40 20Z" fill="#5aac65"/><path d="M22 31V34M35 37V40M47 27V30M58 35V38" stroke-width="4" stroke="#fff1a7"/>',
 '<path d="M16 36V56Q40 61 64 56V36" fill="#284884"/><path d="M14 45L8 21Q40 9 72 21L66 45Q40 38 14 45" fill="#fffdf2"/><path d="M12 27Q40 16 68 27" stroke="#355891"/><circle cx="40" cy="38" r="13" fill="#24406b"/><path d="M40 30V45M35 36H45M33 40Q40 50 47 40" stroke="#ffe6a0"/>',
 '<path d="M16 41Q15 13 40 13Q65 13 64 41Q85 60 40 59Q-5 60 16 41Z" fill="#ffcf47"/><path d="M16 41Q40 48 64 41M40 13L37 7M40 13L45 6" stroke="#ef942e"/><path d="M30 28v1M50 28v1" stroke-width="5"/><ellipse cx="40" cy="34" rx="6" ry="3" fill="#ff8033"/>',
 bow,'<path d="M12 45Q8 14 36 13Q67 12 64 48Z" fill="#2ea07f"/><path d="M12 45Q48 38 72 50Q76 60 52 58L12 49Z" fill="#47bc92"/><path d="M32 13H40M46 34L40 26M46 34L51 25" stroke-width="5" stroke="#ffe49a"/>'][i]
}
function shirt(i,c){
 const trim=['','<path d="M24 45H56M24 51H56" stroke="#ffe6ba"/>',
 '<path d="M24 34H56M24 44H56M24 54H56" stroke="#fffef0" stroke-width="5"/><path d="M25 15L40 38L55 15" fill="#254078"/><path d="M40 34V43" stroke="#ed4958" stroke-width="5"/>',
 '<path d="M34 23V35M46 23V35M27 43h.1M47 47h.1M35 54h.1M54 37h.1" stroke="#fff4cb" stroke-width="4"/>',
 '<path d="M30 25V58M48 25V58M24 36H56M24 50H56" stroke="white" opacity=".53" stroke-width="7"/>',
 '<path d="M40 26V60M22 25L22 36M58 25V36M27 49L32 45M53 49L48 45" stroke="#fff6d6" stroke-width="4"/>'][i]
 return '<path d="M27 11L12 18 4 34 17 40 22 31V59Q40 64 58 59V31L63 40 76 34 68 18 53 11Z" fill="'+c+'"/><path d="M27 11Q40 15 53 11C52 29 28 29 27 11Z" fill="ivory"/>'+trim
}
export function swatch(tab,i){
 if(i>=6)return drawing(formalIcon(tab,i))
 const color='#'+fabrics[i][0].toString(16)
 if(!i&&tab!==4)return drawing(!tab?'<path d="M12 35L16 13L31 23Q40 21 49 23L64 13L68 35Q83 65 40 63Q-3 65 12 35" fill="#76e0c1" stroke="#288d82"/><path d="M21 42Q26 32 31 42M49 42Q54 32 59 42M31 50Q40 57 49 50" stroke="#1f5352" stroke-width="4"/><path d="M39 28L43 26" stroke="#278571" stroke-width="7"/>':none)
 if(tab===0)return drawing('<g transform="translate(8 21) scale(.79)">'+shirt(i,color)+'</g><g transform="translate(12 -5) scale(.7)">'+hat(i)+'</g>')
 if(tab===1)return drawing(shirt(i,color))
 if(tab===2)return drawing(hat(i))
 if(tab===3){
  const frame=['','#c98423','#33313f','#eb5580','#148493','#924632'][i]
  const lens=i===3?'<path d="M23 55Q-7 30 11 22Q18 18 23 26Q34 14 39 30Q40 41 23 55Z"/>':'<rect x="6" y="21" width="30" height="31" rx="'+(i<3?15:7)+'"/>'
  return drawing('<g stroke="'+frame+'" stroke-width="'+(i===1?3:4.5)+'" fill="#daf7f9"><path d="M3 29H12M68 29H77M35 33Q40 30 45 33" fill="none"/>'+lens+'<g transform="translate(80)scale(-1 1)">'+lens+'</g></g><path d="M14 35L19 29M54 35L59 29" stroke="white" stroke-width="4"/>')
 }
 if(tab===4)return drawing('<path d="M10 46Q24 9 55 17L70 46Q41 66 10 46" fill="#fff"/><ellipse cx="43" cy="35" rx="17" ry="19" fill="'+irises[i][1]+'"/><ellipse cx="43" cy="45" rx="10" ry="6" fill="'+irises[i][2]+'" stroke="none"/><ellipse cx="38" cy="28" rx="5" ry="8" fill="white" stroke="none"/>')
 return drawing('<path d="M13 49V'+(i===3?12:23)+'H42Q48 35 60 37Q73 39 70 53L15 56Z" fill="'+color+'"/><path d="M12 49Q50 53 70 49V58Q50 63 12 58Z" fill="ivory"/>'+(i===4?'<g transform="translate(6 18)scale(.46)">'+bow+'</g>':i===1?'<circle cx="28" cy="35" r="8" fill="ivory"/><circle cx="28" cy="35" r="3" fill="orange"/>':i===3?'<path d="M12 17H42" stroke="ivory" stroke-width="6"/>':'<path d="M38 36L44 30M47 41L53 35" stroke="#fff5e1" stroke-width="4"/>'))
}
