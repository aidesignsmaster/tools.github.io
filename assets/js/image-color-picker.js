(() => {
"use strict";
const $=(i)=>document.getElementById(i), cv=$("canvas"), ctx=cv.getContext("2d",{willReadFrequently:true}), msg=$("msg");
function load(f){
  if(!f||!f.type.startsWith("image/")){msg.textContent="Choose an image file.";return;}
  const img=new Image(),u=URL.createObjectURL(f);
  img.onload=()=>{const s=Math.min(1,2000/Math.max(img.width,img.height));cv.width=Math.max(1,img.width*s);cv.height=Math.max(1,img.height*s);ctx.drawImage(img,0,0,cv.width,cv.height);cv.hidden=false;$("upload").classList.add("compact");$("select-btn").textContent="Choose a Different Picture";msg.textContent="Tap the picture to pick a color.";URL.revokeObjectURL(u);};
  img.onerror=()=>{msg.textContent="This image could not be opened.";};
  img.src=u;
}
const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360;}return `hsl(${Math.round(h)}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`;};
cv.addEventListener("click",(e)=>{
  const q=cv.getBoundingClientRect();
  const x=Math.min(cv.width-1,Math.max(0,Math.floor((e.clientX-q.left)*cv.width/q.width)));
  const y=Math.min(cv.height-1,Math.max(0,Math.floor((e.clientY-q.top)*cv.height/q.height)));
  const [r,g,b]=ctx.getImageData(x,y,1,1).data;
  const hex="#"+[r,g,b].map((v)=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
  $("picked").hidden=false;$("swatch").style.background=hex;
  $("codes").innerHTML=[hex,`rgb(${r}, ${g}, ${b})`,hsl(r,g,b)].map((c)=>`<button type="button" class="button secondary small" data-c="${c}">Copy ${c}</button>`).join(" ");
  const h=document.createElement("button");h.type="button";h.className="sw";h.style.background=hex;h.dataset.c=hex;h.title=hex;h.setAttribute("aria-label","Copy "+hex);
  $("history").prepend(h);while($("history").children.length>12)$("history").lastChild.remove();
});
document.addEventListener("click",(e)=>{const t=e.target.closest("[data-c]");if(!t)return;const c=t.dataset.c;
  (navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>{msg.textContent="Copied "+c;},()=>{msg.textContent="Copy this code: "+c;});});
$("select-btn").addEventListener("click",()=>$("file").click());
$("file").addEventListener("change",(e)=>{load(e.target.files[0]);e.target.value="";});
["dragover","drop"].forEach((v)=>$("upload").addEventListener(v,(e)=>e.preventDefault()));
$("upload").addEventListener("drop",(e)=>load(e.dataTransfer.files[0]));
document.addEventListener("paste",(e)=>{const f=[...e.clipboardData.files][0];if(f)load(f);});
})();
