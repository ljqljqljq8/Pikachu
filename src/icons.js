// Hand-drawn glyphs and toy-like controls. All artwork is local.
export const logo=`<svg width="320" height="86" viewBox="-9 -22 335 93" aria-label="妙蛙种子乐园" role="img">
<defs>
 <linearGradient id="mint" x2="0" y2="1"><stop stop-color="#faffc6"/><stop offset="1" stop-color="#a6ef78"/></linearGradient>
 <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fffba2"/><stop offset="1" stop-color="#ffbd37"/></linearGradient>
 <g id="chars" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <path transform="rotate(-7 25 32)" d="M14 9L7 36 22 47 M4 21L23 20Q21 44 5 55 M29 21L26 33M37 10V36 M45 19L50 31M48 38Q42 51 25 56"/>
 <path transform="translate(55 5)rotate(-3 23 26)" d="M3 15H20V32H3Z M12 5V47M3 49L20 45 18 40 M28 14H47 M37 5V24 M26 25H49 M28 37H47 M37 31V49 M25 49H51"/>
 <path transform="translate(112 1)rotate(4 23 26)" d="M3 13L19 8 M12 12V54 M2 25H20M11 25L1 43M14 30L20 37M26 17H49V39H26Z M37 6V55"/>
 <path transform="translate(171 5)rotate(-6 22 26)" d="M5 10H40L25 23Q31 52 22 52L14 51 M2 31H46"/>
 <path transform="translate(223 1)rotate(4 22 26)" d="M39 7L9 13 6 28H45 M26 19V49Q26 55 16 52 M12 37L3 48 M36 37L45 47"/>
 <path transform="translate(276 4) rotate(6 18 27)" d="M1 8H41V52H1Z M14 18H28 M10 28H32 M17 29L11 41 M25 29V40L32 39"/>
 </g>
 <clipPath id="end"><rect x="218" y="-10" width="112" height="90"/></clipPath>
</defs>
<use href="#chars" stroke="white" stroke-width="21"/>
<use href="#chars" stroke="#1e5946" stroke-width="15"/>
<use href="#chars" stroke="url(#mint)" stroke-width="8.1"/>
<use href="#chars" stroke="url(#gold)" stroke-width="8.1" clip-path="url(#end)"/>
<g stroke="white" stroke-width="7" stroke-linejoin="round"><path d="M148 6Q126 6 125 -11Q144 -14 148 6Q153 -16 174 -16Q170 4 148 6"/></g>
<path d="M148 6Q126 6 125 -11Q144 -14 148 6Q153 -16 174 -16Q170 4 148 6" fill="#abeb4c" stroke="#236345" stroke-width="4.7" stroke-linejoin="round"/>
<g transform="translate(313 5) rotate(15)"><path fill="#fff5cf" stroke="#fff" stroke-width="4" d="M0 -6C5 -18 15 -8 8 -2C22 0 14 11 6 7C9 21 -6 20 -5 8C-17 14 -20 0 -9 -1C-17 -10 -4 -16 0 -6Z"/><circle r="5.8" cy="1" fill="#ffbf31"/></g>
</svg>`
const shapes={
 bed:'<path d="M7 36V15Q7 10 13 10H48Q55 10 55 16V37" fill="#ffbf5a" stroke="#924b29"/><rect x="13" y="18" width="24" height="13" rx="6" fill="#fffcee" stroke="#a87049"/><path d="M9 28H53L61 48H3Z" fill="#ff917d" stroke="#ab4c44"/><path d="M20 29L17 46M43 29L46 46M8 36H55" stroke="#ffdc8f" stroke-width="4"/><path fill="#ffbf5a" stroke="#924b29" d="M3 58V43Q3 39 8 39H56Q61 39 61 43V58H53V52H11V58Z"/><path d="M45 4L49 12L58 14L51 21L52 30L44 25L36 30L37 21L30 14L40 12Z" fill="#ffe977" stroke="#a66918"/><path d="M42 16V17M48 16V17" stroke-width="2.5"/>',
 ear:'<path fill="#52cbbd" d="M7 36V26a25 24 0 0150 0v10h-8V26a17 16 0 00-34 0v10Z"/><path fill="#fff8dd" d="M11 31Q5 30 5 40q0 11 11 11h3V31Z M53 31Q59 30 59 40q0 11-11 11h-3V31Z"/><rect x="11" y="28" width="11" height="26" rx="5.5" fill="#ffc052"/><rect x="42" y="28" width="11" height="26" rx="5.5" fill="#ffc052"/><path d="M22 55Q22 49 32 48Q41 47 41 53Q41 59 32 60T22 55" fill="#fffaf2"/><path d="M41 54q9 1 10-6"/><path d="M29 21h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#ff8273" stroke="#bb4f49" stroke-width="2"/>',
 ice:'<path d="M17 26L31 60Q33 64 35 59L49 26Z" fill="#ffc568" stroke="#a96431"/><path d="M23 37L36 50 M26 44L41 34 M31 51L39 43" stroke="#d58c3e" stroke-width="2"/><path fill="#93e3cd" stroke="#368677" d="M15 27C8 10 32 1 40 19C47 36 20 42 15 27Z"/><path fill="#ff92ac" stroke="#bd445f" d="M22 25C19 6 44 -2 51 17Q60 24 55 31Q51 35 46 32Q42 38 37 33Q31 37 27 33Q19 36 17 31Z"/><path stroke="#ffd9dd" stroke-width="5" d="M30 18Q31 14 36 13"/><path d="M42 21L46 23M37 27L34 25M46 16L44 13" stroke="#b94a58"/>',
 love:'<path fill="#ff6576" stroke="#c14352" d="M32 55C24 49 6 38 6 22C6 8 23 4 32 17C42 4 58 9 58 23C58 37 40 51 32 55Z"/><path stroke="#ffbfb7" stroke-width="5" d="M14 24Q14 17 21 17"/>',
 fruit:'<path fill="#f45849" stroke="#b64332" d="M32 21C13 9 2 30 13 48C21 61 29 55 33 55C40 55 47 60 53 46C63 21 45 13 32 21Z"/><path fill="#92cf42" stroke="#428341" d="M31 17Q12 19 13 5Q29 3 31 17Z"/><path stroke="#6a422b" stroke-width="4" d="M32 23Q31 14 39 7"/><path stroke="#ffccc0" stroke-width="5" d="M17 32Q18 28 21 27"/><path stroke="#ce4039" d="M39 50Q46 50 49 41"/>',
 ball:'<circle cx="32" cy="33" r="25" fill="#fff9dd" stroke="none"/><path fill="#ff6568" stroke="none" d="M21 20Q40 7 55 25Q49 6 30 8L20 12Z M20 19Q2 27 12 48Q15 33 20 19"/><path fill="#50b7ee" stroke="none" d="M21 21Q49 28 41 56Q55 51 57 35Q44 18 21 21Z"/><path fill="#ffcf42" stroke="none" d="M21 21Q19 57 36 58Q18 59 12 48Q12 29 21 21"/><circle cx="32" cy="33" r="25" stroke="#645947"/><ellipse cx="21" cy="21" rx="6.6" ry="5.7" fill="#ffefe4" stroke="#b75649" transform="rotate(-35 21 21)"/>',
 pet:'<g transform="rotate(-19 32 36)" fill="#ffcc91" stroke="#b66e40"><path d="M18 49Q14 45 11 36Q7 26 14 25Q17 25 20 33L17 16Q16 8 22 9Q26 9 28 25L28 12Q28 4 34 6Q38 6 37 24L40 14Q42 8 47 11Q50 13 45 29L48 24Q53 17 56 23Q58 28 51 43Q46 53 41 54L41 58H19Z"/><path d="M21 33Q34 30 35 43" stroke="#dc965e"/></g><path stroke="#c34656" fill="#ff677d" d="M46 25C30 13 42 5 47 11C53 3 64 13 46 25Z"/>',
 bubbles:'<circle cx="26" cy="36" r="20" fill="#97def7" stroke="#3b8ccb"/><path stroke="#e4c5ff" stroke-width="6" d="M14 45Q26 61 41 40"/><path stroke="white" stroke-width="5" d="M14 32Q15 26 22 24"/><circle cx="46" cy="16" r="10" fill="#e2bcff" stroke="#906cc9"/><circle cx="43" cy="13" r="3" fill="white" stroke="none"/><path fill="#ffdc40" stroke="#dfa238" d="M50 30Q52 40 61 41Q51 43 50 52Q47 43 39 41Q47 40 50 30Z"/>',
 party:'<path fill="#ffb33d" stroke="#b07537" d="M6 55L19 17Q38 21 46 44L9 58Z"/><path stroke="#f06568" stroke-width="7" d="M16 33Q18 48 30 48M11 45L15 53"/><ellipse transform="rotate(-44 33 31)" cx="33" cy="31" rx="8" ry="18" fill="#a9505d" stroke="#ba653a"/><path stroke="#58c674" stroke-width="4" d="M34 26Q46 23 41 15C38 10 48 10 48 6"/><path stroke="#e76271" stroke-width="4" d="M29 18L26 7 M40 33Q45 28 51 32T60 29"/><path fill="#ffdb57" stroke="#e6a42a" d="M52 10L54 16 61 17 55 21 55 26 50 22 44 24 46 18 43 13 49 14Z"/>',
 music:'<path d="M10 38V29C10 1 54 1 54 29V38" stroke="#574479" stroke-width="9"/><path d="M10 30C10 0 54 0 54 30" stroke="#bd95fa" stroke-width="5"/><g fill="#be98ff" stroke="#62488b"><rect x="5" y="30" width="17" height="24" rx="7"/><rect x="42" y="30" width="17" height="24" rx="7"/></g><path stroke="#f8dfff" d="M11 36V43 M48 36V43"/><path stroke="#ad7044" fill="#ffcb55" d="M33 39V21L44 24 44 30 37 28V43C32 53 20 42 33 39Z"/>',
 sun:'<g stroke="#e89724" stroke-width="4.8"><circle cx="32" cy="32" r="14" fill="#ffda4c"/><path d="M32 6V10M32 54V58M6 32H10M54 32H58M13 13L17 17M47 47L51 51M13 51L17 47M47 17L51 13"/></g>',
 moon:'<path stroke="#584d88" fill="#ffc955" d="M39 8C3 3 0 56 35 56Q52 55 57 40Q23 44 39 8Z"/><path fill="#9480da" stroke="none" d="M50 6Q50 17 61 18Q50 20 50 31Q48 20 38 18Q48 17 50 6Z"/>',
 camera:'<path d="M9 19H19L24 12H40L45 19H55Q59 19 59 26V48Q59 53 53 53H11Q5 53 5 48V25Q5 19 9 19Z" fill="#76c7ce" stroke="#245a5b" stroke-width="3.8"/><circle cx="32" cy="35" r="12" fill="white" stroke="#245a5b" stroke-width="4"/><circle cx="33" cy="36" r="7" fill="#508397" stroke="none"/><circle cx="49" cy="26" r="3" fill="white" stroke="none"/>',
 sound:'<path fill="#68c492" d="M8 24H17L31 12V52L17 41H8Z"/><path stroke-width="5" d="M40 22Q50 31 40 42M48 14Q64 32 48 50"/>',
 mute:'<path fill="#9ebeb2" d="M8 24H17L31 12V52L17 41H8Z"/><path stroke-width="5" d="M42 25L56 39 M56 25L42 39"/>',
 help:'<path stroke-width="6.5" d="M18 23Q18 11 32 11C47 11 51 24 39 31Q31 35 31 40"/><circle fill="#275849" stroke="none" cx="31" cy="52" r="4.5"/>',
 close:'<path stroke-width="7" d="M16 16L48 48 M16 48L48 16"/>',
 center:'<g stroke-width="4.8"><circle cx="32" cy="32" r="19"/><path d="M32 6V17M32 47V58M6 32H17M47 32H58"/></g><circle cx="32" cy="32" r="6" fill="#2c6249"/>',
 dressUp:'<g transform="rotate(-9 32 32)" stroke="#9b414b" stroke-width="3"><path d="M26 15C23 3 40 3 37 12L32 18V21" stroke="#c08a4b" fill="none"/><path d="M22 16L9 22 3 37 14 42 18 35 17 56Q31 60 47 56L46 35 50 42 61 37 55 22 42 16Z" fill="#ff8791"/><path d="M22 16Q32 19 42 16Q40 28 32 28Q24 28 22 16" fill="#fff4d9"/><path d="M32 47Q18 38 26 34Q29 32 32 36Q36 32 39 34Q46 38 32 47" fill="ivory" stroke="none"/></g>',
 book:'<g transform="rotate(-9 32 32)"><path d="M12 10H53V56H13Q6 53 10 45Z" fill="#fff3cc" stroke="#966837"/><path d="M10 49V13Q10 6 18 6H53V44H17Q13 44 10 49Z" fill="#76bd69" stroke="#356b48"/><path d="M18 8V43" stroke="#3c8858"/><path d="M32 49V61L38 58 44 61V49" fill="#ff9a59" stroke="#9d5c3c"/><path stroke="#366e41" fill="#fff6b3" d="M34 31Q24 34 23 22Q32 22 34 31Q34 15 47 15Q47 30 34 31V36Z"/></g>',
 star:'<path fill="#ffcf4a" stroke="#dc8a30" d="M32 5L41 22 59 25 46 38 49 56 32 48 15 56 18 38 5 25 23 22Z"/>'
}
export const icon=k=>'<svg viewBox="0 0 64 64" aria-hidden="true" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="#295c50">'+shapes[k]+'</svg>'
