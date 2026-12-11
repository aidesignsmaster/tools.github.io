/* WToolsBox Image Cropper. Runs fully in the browser; no file is uploaded. */
(()=>{"use strict";
const MAX=50,$=id=>document.getElementById(id),MIN=16;
const fileInput=$("fileInput"),selectBtn=$("selectBtn"),statusEl=$("status"),queue=$("queue"),thumbs=$("thumbs"),editor=$("editor"),canvas=$("canvas"),ctx=canvas.getContext("2d");
const ratioSel=$("ratio"),customBox=$("customBox"),rw=$("rw"),rh=$("rh"),cwI=$("cw"),chI=$("ch"),fmt=$("format"),quality=$("quality"),qv=$("qualityValue"),bg=$("bg");
const info=$("imageInfo"),results=$("results"),grid=$("resultGrid"),upload=$("upload");
let items=[],active=-1,crop=null,drag=null,customRatio=null,outs=[],scale=1;
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
const live=$("live"),exact=$("exact"),outW=$("outW"),outH=$("outH"),preset=$("preset");
const say=m=>{statusEl.textContent=m;live.textContent=m};
const HANDLES=[[0,0],[1,0],[0,1],[1,1]];
function load(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>res({file,url,img,w:img.naturalWidth,h:img.naturalHeight,thumb:null});img.onerror=()=>{URL.revokeObjectURL(url);rej()};img.src=url})}
async function addFiles(list){
 const ok=[...list].filter(f=>/^image\/(jpeg|png|webp|gif|bmp)$/.test(f.type)||/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name));
 if(!ok.length){say("Please choose JPG, PNG, WebP, GIF or BMP images.");return}
 const room=MAX-items.length,take=ok.slice(0,Math.max(room,0));let bad=0;
 say("Loading images...");
 for(const f of take){try{items.push(await load(f))}catch(e){bad++}}
 let msg=items.length?"Images loaded. Select an image to crop.":"No image could be read.";
 if(ok.length>take.length)msg+=" Only "+MAX+" images are allowed, the rest were skipped.";
 if(bad)msg+=" "+bad+" file(s) could not be read.";
 say(msg);fileInput.value="";
 if(items.length&&active<0)selectItem(0);else renderThumbs();
}
function thumbOf(it){
 if(it.thumb)return it.thumb;
 const c=document.createElement("canvas");c.width=172;c.height=140;const x=c.getContext("2d");
 const s=Math.max(172/it.w,140/it.h),w=it.w*s,h=it.h*s;x.drawImage(it.img,(172-w)/2,(140-h)/2,w,h);
 return it.thumb=c.toDataURL("image/jpeg",.7);
}
function renderThumbs(){
 thumbs.innerHTML="";
 items.forEach((it,i)=>{
  const b=document.createElement("button");b.className="thumb"+(i===active?" active":"");b.type="button";b.title=it.file.name;
  const im=document.createElement("img");im.src=thumbOf(it);im.alt="Image "+(i+1)+": "+it.file.name;b.appendChild(im);
  const s=document.createElement("span");s.textContent=i+1;b.appendChild(s);b.onclick=()=>selectItem(i);thumbs.appendChild(b);
 });
 queue.classList.toggle("hidden",items.length<2);editor.classList.toggle("hidden",!items.length);
 upload.classList.toggle("compact",items.length>0);selectBtn.textContent=items.length?"Add More Images":"Select Images";
}
function exactOn(){return exact.checked&&Number(outW.value)>=1&&Number(outH.value)>=1}
function ratioValue(){
 if(exactOn())return Number(outW.value)/Number(outH.value);
 const v=ratioSel.value;
 if(v==="free")return null;
 if(v==="circle")return 1;
 if(v==="original")return active>=0?items[active].w/items[active].h:null;
 if(v==="custom")return customRatio;
 const [a,b]=v.split(":").map(Number);return b?a/b:null;
}
function initialCrop(){
 const it=items[active],ar=ratioValue();let w=it.w*.9,h=it.h*.9;
 if(ar){if(w/h>ar)w=h*ar;else h=w/ar}
 return{x:(it.w-w)/2,y:(it.h-h)/2,w,h};
}
function selectItem(i){
 if(!items[i])return;active=i;crop=initialCrop();renderThumbs();draw();sync();
 info.textContent=items[i].file.name+" • "+items[i].w+" × "+items[i].h+" px";
}
function clampCrop(){
 const it=items[active];if(!it||!crop)return;
 crop.w=clamp(crop.w,Math.min(MIN,it.w),it.w);crop.h=clamp(crop.h,Math.min(MIN,it.h),it.h);
 crop.x=clamp(crop.x,0,it.w-crop.w);crop.y=clamp(crop.y,0,it.h-crop.h);
}
function sync(){if(crop){cwI.value=Math.round(crop.w);chI.value=Math.round(crop.h)}
 $("qField").classList.toggle("hidden",fmt.value==="image/png");$("bgField").classList.toggle("hidden",fmt.value!=="image/jpeg");}
function draw(){
 const it=items[active];if(!it||!crop)return;
 const s=Math.min(900/it.w,620/it.h,1);scale=s;
 canvas.width=Math.max(1,Math.round(it.w*s));canvas.height=Math.max(1,Math.round(it.h*s));
 ctx.drawImage(it.img,0,0,canvas.width,canvas.height);
 const x=crop.x*s,y=crop.y*s,w=crop.w*s,h=crop.h*s;
 ctx.fillStyle="rgba(0,0,0,.58)";ctx.fillRect(0,0,canvas.width,canvas.height);
 const circ=ratioSel.value==="circle";
 if(circ){ctx.save();ctx.beginPath();ctx.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2);ctx.closePath();ctx.clip()}
 ctx.drawImage(it.img,crop.x,crop.y,crop.w,crop.h,x,y,w,h);
 if(circ)ctx.restore();
 if(circ){
  ctx.strokeStyle="rgba(255,255,255,.5)";ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
  ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2);ctx.stroke();
 }else{
  ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  ctx.lineWidth=1;ctx.strokeStyle="rgba(255,255,255,.45)";ctx.beginPath();
  for(let k=1;k<3;k++){ctx.moveTo(x+w*k/3,y);ctx.lineTo(x+w*k/3,y+h);ctx.moveTo(x,y+h*k/3);ctx.lineTo(x+w,y+h*k/3)}
  ctx.stroke();
 }
 const rc=canvas.getBoundingClientRect(),kk=rc.width?canvas.width/rc.width:1,hs=15*kk;
 ctx.fillStyle="#fff";ctx.strokeStyle="#1b73ee";ctx.lineWidth=2*kk;
 HANDLES.forEach(([a,b])=>{ctx.fillRect(x+w*a-hs/2,y+h*b-hs/2,hs,hs);ctx.strokeRect(x+w*a-hs/2,y+h*b-hs/2,hs,hs)});
}
function point(e){const r=canvas.getBoundingClientRect(),f=canvas.width/r.width/scale;return{x:(e.clientX-r.left)*f,y:(e.clientY-r.top)*f,f}}
function hit(p){
 const rad=26*p.f;
 for(const [a,b] of HANDLES){if(Math.hypot(p.x-(crop.x+crop.w*a),p.y-(crop.y+crop.h*b))<=rad)return{t:"h",a,b}}
 if(p.x>=crop.x&&p.x<=crop.x+crop.w&&p.y>=crop.y&&p.y<=crop.y+crop.h)return{t:"m"};
 return null;
}
canvas.addEventListener("pointerdown",e=>{
 if(active<0)return;const p=point(e),h=hit(p);if(!h)return;e.preventDefault();canvas.focus({preventScroll:true});
 if(h.t==="h")drag={t:"h",hx:h.a?1:-1,hy:h.b?1:-1,ax:h.a?crop.x:crop.x+crop.w,ay:h.b?crop.y:crop.y+crop.h};
 else drag={t:"m",sx:p.x,sy:p.y,ox:crop.x,oy:crop.y};
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove",e=>{
 if(active<0||!crop)return;const p=point(e);
 if(!drag){const h=hit(p);canvas.style.cursor=!h?"default":h.t==="m"?"move":(h.a===h.b?"nwse-resize":"nesw-resize");return}
 const it=items[active],ar=ratioValue();
 if(drag.t==="m"){crop.x=drag.ox+(p.x-drag.sx);crop.y=drag.oy+(p.y-drag.sy);clampCrop()}
 else{
  let w=Math.max(0,(p.x-drag.ax)*drag.hx),h=Math.max(0,(p.y-drag.ay)*drag.hy);
  const mw=drag.hx>0?it.w-drag.ax:drag.ax,mh=drag.hy>0?it.h-drag.ay:drag.ay;
  if(ar){w=Math.max(w,h*ar);w=Math.min(Math.max(w,MIN),mw,mh*ar);h=w/ar}
  else{w=Math.min(Math.max(w,MIN),mw);h=Math.min(Math.max(h,MIN),mh)}
  crop.w=w;crop.h=h;crop.x=drag.hx>0?drag.ax:drag.ax-w;crop.y=drag.hy>0?drag.ay:drag.ay-h;
 }
 draw();sync();
});
const endDrag=()=>{drag=null};
canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",endDrag);
canvas.addEventListener("keydown",e=>{
 if(!crop)return;const d=e.shiftKey?10:1,m={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];
 if(!m)return;e.preventDefault();crop.x+=m[0];crop.y+=m[1];clampCrop();draw();sync();
});
function sizeInput(which){
 if(active<0)return;const it=items[active],ar=ratioValue();let w=crop.w,h=crop.h;
 if(which==="w"){w=clamp(Number(cwI.value)||1,1,it.w);if(ar){h=w/ar;if(h>it.h){h=it.h;w=h*ar}}}
 else{h=clamp(Number(chI.value)||1,1,it.h);if(ar){w=h*ar;if(w>it.w){w=it.w;h=w/ar}}}
 crop.w=w;crop.h=h;clampCrop();draw();sync();
}
cwI.onchange=()=>sizeInput("w");chI.onchange=()=>sizeInput("h");
ratioSel.onchange=()=>{exact.checked=false;preset.value="";customBox.classList.toggle("hidden",ratioSel.value!=="custom");
 const isCircle=ratioSel.value==="circle";$("circleHint").classList.toggle("hidden",!isCircle);
 if(isCircle&&fmt.value==="image/jpeg"){fmt.value="image/png";say("Circle crop is saved as PNG so the corners stay see-through.")}
 sync();if(active>=0){crop=initialCrop();draw();sync()}};
$("applyCustom").onclick=()=>{
 const a=Number(rw.value),b=Number(rh.value);
 if(!(a>0&&b>0)){say("Enter a valid custom ratio, for example 3 and 2.");return}
 exact.checked=false;preset.value="";customRatio=a/b;ratioSel.value="custom";$("circleHint").classList.add("hidden");customBox.classList.remove("hidden");if(active>=0){crop=initialCrop();draw();sync()}
};
$("resetBtn").onclick=()=>{if(active>=0){crop=initialCrop();draw();sync()}};
fmt.onchange=sync;quality.oninput=()=>{qv.textContent=quality.value+"%"};
function transform(k){
 const it=items[active];if(!it)return;const sw=it.w,sh=it.h,rot=k==="l"||k==="r";
 const c=document.createElement("canvas");c.width=rot?sh:sw;c.height=rot?sw:sh;const x=c.getContext("2d");
 if(k==="r"){x.translate(sh,0);x.rotate(Math.PI/2)}else if(k==="l"){x.translate(0,sw);x.rotate(-Math.PI/2)}
 else if(k==="h"){x.translate(sw,0);x.scale(-1,1)}else{x.translate(0,sh);x.scale(1,-1)}
 x.drawImage(it.img,0,0);it.img=c;it.w=c.width;it.h=c.height;it.thumb=null;selectItem(active);
}
$("rotL").onclick=()=>transform("l");$("rotR").onclick=()=>transform("r");$("flipH").onclick=()=>transform("h");$("flipV").onclick=()=>transform("v");

const PRESETS={passport:[413,531],us2:[600,600],ig45:[1080,1350],ig11:[1080,1080],story:[1080,1920],yt:[1280,720],wa:[500,500]};
function applyExact(){
 if(exactOn()){customRatio=Number(outW.value)/Number(outH.value);ratioSel.value="custom";customBox.classList.remove("hidden");rw.value=outW.value;rh.value=outH.value;$("circleHint").classList.add("hidden");
  if(fmt.value==="image/png"&&false){}}
 if(active>=0){crop=initialCrop();draw();sync()}
}
preset.onchange=()=>{const v=PRESETS[preset.value];if(!v)return;outW.value=v[0];outH.value=v[1];exact.checked=true;applyExact()};
exact.onchange=applyExact;
outW.onchange=outH.onchange=()=>{preset.value="";if(exact.checked)applyExact()};
function extOf(){return fmt.value==="image/png"?"png":fmt.value==="image/webp"?"webp":"jpg"}
function toBlob(c){return new Promise(r=>c.toBlob(r,fmt.value,fmt.value==="image/png"?undefined:Number(quality.value)/100))}
async function makeResult(it,c){
 let sw=Math.max(1,Math.min(Math.round(c.w),it.w)),sh=Math.max(1,Math.min(Math.round(c.h),it.h));
 const circ=ratioSel.value==="circle";if(circ){sw=sh=Math.min(sw,sh)}
 const sx=clamp(Math.round(c.x),0,it.w-sw),sy=clamp(Math.round(c.y),0,it.h-sh);
 const ex=(!circ&&exactOn())?{w:Math.min(8000,Math.round(Number(outW.value))),h:Math.min(8000,Math.round(Number(outH.value)))}:null;
 const o=document.createElement("canvas");o.width=ex?ex.w:sw;o.height=ex?ex.h:sh;const x=o.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
 if(fmt.value==="image/jpeg"){x.fillStyle=bg.value;x.fillRect(0,0,o.width,o.height)}
 if(circ){x.beginPath();x.arc(sw/2,sh/2,sw/2,0,Math.PI*2);x.closePath();x.clip()}
 x.drawImage(it.img,sx,sy,sw,sh,0,0,o.width,o.height);
 const blob=await toBlob(o);if(!blob)throw new Error("encode");
 const name=it.file.name.replace(/\.[^.]+$/,"").replace(/[\\/:*?"<>|]/g,"_")+(circ?"_circle.":"_cropped.")+extOf(),url=URL.createObjectURL(blob);
 outs.push({name,blob,url});
 const card=document.createElement("article");card.className="result";
 const im=document.createElement("img");im.src=url;im.alt="Cropped preview of "+it.file.name;
 const h=document.createElement("h3");h.textContent=name;h.title=name;
 const m=document.createElement("p");m.className="meta";m.textContent=o.width+" × "+o.height+" px • "+(blob.size<1048576?(blob.size/1024).toFixed(1)+" KB":(blob.size/1048576).toFixed(2)+" MB");
 const b=document.createElement("button");b.className="button primary";b.type="button";b.textContent="Download";b.onclick=()=>save(url,name);
 card.append(im,h,m,b);grid.appendChild(card);results.classList.remove("hidden");
}
function save(url,name){const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
$("cropBtn").onclick=async()=>{
 if(active<0)return;say("Cropping image...");
 try{await makeResult(items[active],{...crop});say("Image cropped. Your download is just below.");results.scrollIntoView({behavior:"smooth",block:"start"})}catch(e){say("Could not crop this image. Please try again.")}
};
function cropFor(it){
 const ar=ratioValue(),src=items[active];
 if(it===src)return{...crop};
 const fw=crop.w/src.w,fh=crop.h/src.h,cx=(crop.x+crop.w/2)/src.w,cy=(crop.y+crop.h/2)/src.h;
 let w=it.w*fw,h=it.h*fh;
 if(ar){h=w/ar;if(h>it.h){h=it.h;w=h*ar}if(w>it.w){w=it.w;h=w/ar}}
 return{x:clamp(cx*it.w-w/2,0,it.w-w),y:clamp(cy*it.h-h/2,0,it.h-h),w,h};
}
$("cropAllBtn").onclick=async()=>{
 if(active<0)return;let n=0;
 for(let i=0;i<items.length;i++){
  say("Cropping image "+(i+1)+" of "+items.length+"...");await new Promise(r=>setTimeout(r));
  try{await makeResult(items[i],cropFor(items[i]));n++}catch(e){}
 }
 say(n+" image(s) cropped. Your downloads are just below.");results.scrollIntoView({behavior:"smooth",block:"start"});
};
$("zipBtn").onclick=async()=>{
 if(!outs.length)return;if(typeof JSZip==="undefined"){say("ZIP is unavailable right now. Please download the images one by one.");return}
 const b=$("zipBtn"),label=b.textContent;b.disabled=true;b.textContent="Preparing ZIP...";
 try{
  const zip=new JSZip(),used={};
  outs.forEach(o=>{let n=o.name;if(used[n]!==undefined){used[n]++;const d=n.lastIndexOf(".");n=n.slice(0,d)+"_"+used[o.name]+n.slice(d)}else used[n]=0;zip.file(n,o.blob)});
  const z=await zip.generateAsync({type:"blob"}),u=URL.createObjectURL(z);save(u,"cropped-images.zip");setTimeout(()=>URL.revokeObjectURL(u),1500);
 }catch(e){say("Could not create the ZIP file. Please try again.")}
 finally{b.disabled=false;b.textContent=label}
};
function clearResults(){outs.forEach(o=>URL.revokeObjectURL(o.url));outs=[];grid.innerHTML="";results.classList.add("hidden")}
function clearAll(){
 items.forEach(x=>URL.revokeObjectURL(x.url));items=[];active=-1;crop=null;clearResults();thumbs.innerHTML="";
 queue.classList.add("hidden");editor.classList.add("hidden");upload.classList.remove("compact");selectBtn.textContent="Select Images";say("JPG, PNG, WebP, GIF and BMP. Up to 50 images.");
}
$("clearBtn").onclick=clearAll;
$("removeBtn").onclick=()=>{
 if(active<0)return;URL.revokeObjectURL(items[active].url);items.splice(active,1);
 if(!items.length){clearAll();return}selectItem(Math.min(active,items.length-1));
};
selectBtn.onclick=()=>fileInput.click();
fileInput.onchange=e=>addFiles(e.target.files);
["dragenter","dragover"].forEach(v=>upload.addEventListener(v,e=>{e.preventDefault();upload.classList.add("dragover")}));
["dragleave","drop"].forEach(v=>upload.addEventListener(v,e=>{e.preventDefault();upload.classList.remove("dragover")}));
upload.addEventListener("drop",e=>{if(e.dataTransfer&&e.dataTransfer.files)addFiles(e.dataTransfer.files)});
document.addEventListener("paste",e=>{const f=e.clipboardData?[...e.clipboardData.files]:[];if(f.length)addFiles(f)});
window.addEventListener("beforeunload",()=>{items.forEach(x=>URL.revokeObjectURL(x.url));outs.forEach(o=>URL.revokeObjectURL(o.url))});
})();
   
