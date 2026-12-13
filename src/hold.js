// Pointer events drive these controls. Cancel WebKit's native selection
// gesture at touch start, without blocking ordinary buttons or touch moves.
function preventNativeHold(event){
 if(event.cancelable)event.preventDefault()
}
export function protectHold(surface){
 surface.classList.add('hold-surface')
 surface.addEventListener('touchstart',preventNativeHold,{passive:false,capture:true})
 for(const type of ['selectstart','contextmenu','dragstart']){
  surface.addEventListener(type,preventNativeHold,true)
 }
}
