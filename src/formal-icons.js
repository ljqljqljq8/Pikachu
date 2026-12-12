const crown='<path d="M11 51L6 19 25 33 40 9 55 33 74 19 69 51Z" fill="#f1f6ff" stroke="#808198"/><path d="M11 44H69L68 56H12Z" fill="#fff" stroke="#9399b0"/><path stroke="#cb1637" stroke-width="6" stroke-dasharray="8 6" d="M16 50H66"/><path d="M40 15L49 28 40 40 31 28Z" fill="#ea0e30" stroke="#a9162b"/><g fill="#dc1842" stroke="#b81942"><circle cx="6" cy="18" r="4"/><circle cx="74" cy="18" r="4"/><circle cx="40" cy="9" r="5"/></g>'
const leather='<path d="M26 10L14 16 5 53 17 57 23 34 21 61H59L57 34 63 57 75 53 66 16 54 10Z" fill="#15161c" stroke="#07080e"/><path d="M24 12L15 19 7 49M28 14L19 21 12 50M56 12L65 19 73 49M52 14L61 21 68 50" stroke="#fff9ec" stroke-width="3"/><path d="M25 36L36 39M43 39L55 35M40 30V60" stroke="#ccd4de" stroke-width="2"/><path d="M26 10L40 29 54 10 52 22 46 24 40 31 34 24 27 22Z" fill="#343641" stroke="#11131d"/>'
const uniform='<path d="M28 7L12 16 4 41 15 46 22 30 12 61 35 65 40 46 45 65 68 61 58 30 65 46 76 41 68 16 52 7 40 21Z" fill="#293c58" stroke="#142337"/><path d="M24 10L39 23 56 10M40 24V42L35 62 16 58M40 42L46 62 64 58M9 32L18 35M7 37L16 40M71 32L62 35M73 37L64 40M32 26H48M32 32H48M32 38H48" stroke="#ffd37b"/><path d="M22 50L26 55 30 50M50 50L54 55 58 50" stroke="#f8f7ff"/>'
const robe='<path d="M25 13Q12 18 4 58Q40 72 76 58Q68 18 55 13Z" fill="#c71530" stroke="#98122c"/><path d="M37 24L27 62H53L43 24Z" fill="#fffae6" stroke="#fbc052"/><path d="M34 31L21 58M46 31L59 58M8 54L17 57M72 54L63 57" stroke="#ffe297"/><path d="M40 19Q15 -6 8 26Q13 39 40 28Q67 39 72 26Q65 -6 40 19Z" fill="#fffef4" stroke="#bba98c"/><path d="M19 24h.3M27 18h.3M53 18h.3M61 24h.3" stroke="#1e2430" stroke-width="4"/><circle cx="40" cy="24" r="6" fill="#ffdf8a"/><circle cx="40" cy="24" r="2.5" fill="#be192c"/>'
const tea='<g stroke="#45232b" stroke-width="4.5"><ellipse cx="21" cy="36" rx="16" ry="12.7" fill="#e7edfc" transform="rotate(8 21 36)"/><ellipse cx="59" cy="36" rx="16" ry="12.7" fill="#e7edfc" transform="rotate(-8 59 36)"/><path d="M36 34Q40 30 44 34M2 30H6M74 30H78"/></g><path d="M12 33Q17 28 24 30M51 33Q57 28 63 30" stroke="#9bbaf9"/>'
export function formalIcon(tab,id){
 const coat=[leather,uniform,robe][id-6]
 if(!tab){
  if(id===8)return '<g transform="translate(10 21) scale(.75)">'+robe+'</g><g transform="translate(20 -2) scale(.5)">'+crown+'</g>'
  if(id===6)return '<g transform="translate(8 18)scale(.8)">'+leather+'</g><g transform="translate(17 -11)scale(.58)">'+tea+'</g>'
  return uniform
 }
 if(tab===1)return coat
 if(tab===2)return crown
 if(tab===3)return tea
 const c=['#20212c','#1d3055','#ce1534'][id-6]
 return '<path d="M12 13H43L46 33Q72 36 71 52L69 57H13Z" fill="'+c+'"/><path d="M13 54H70V60H13Z" fill="#ffefc8"/>'+(id===6?'<path d="M21 45L30 33M30 45L39 33" stroke="#fff" stroke-width="5"/>':'<path d="M12 21H43M12 29H43" stroke="#f9cb69"/><circle cx="43" cy="36" r="7" stroke="#ffd067" fill="'+c+'"/>')
}
