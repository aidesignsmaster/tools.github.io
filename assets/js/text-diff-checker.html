(() => {
"use strict";
const $=(i)=>document.getElementById(i), a=$("old"), b=$("new"), out=$("result"), sum=$("summary");
const esc=(s)=>s.replace(/[&<>]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
function diff(x,y,key){
  const n=x.length,m=y.length,t=Array.from({length:n+1},()=>new Uint32Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i][j]=key(x[i])===key(y[j])?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
  const r=[];let i=0,j=0;
  while(i<n||j<m){
    if(i<n&&j<m&&key(x[i])===key(y[j])){r.push([" ",y[j]]);i++;j++;}
    else if(i<n&&(j>=m||t[i+1][j]>=t[i][j+1]))r.push(["-",x[i++]]);
    else r.push(["+",y[j++]]);
  }
  return r;
}
function run(){
  if(!a.value&&!b.value){sum.textContent="Paste text in both boxes first.";out.innerHTML="";return;}
  const x=a.value.split("\n"),y=b.value.split("\n");
  if(x.length>3000||y.length>3000){sum.textContent="Please compare up to 3000 lines at a time.";return;}
  const key=(s)=>{if($("space").checked)s=s.replace(/\s+/g," ").trim();return $("case").checked?s.toLowerCase():s;};
  const r=diff(x,y,key);let add=0,del=0;
  out.innerHTML=r.map(([k,s])=>{if(k==="+")add++;if(k==="-")del++;return `<div class="d${k==="+"?" add":k==="-"?" del":""}">${k} ${esc(s)}</div>`;}).join("");
  sum.textContent=add||del?`${add} lines added, ${del} lines removed.`:"No differences found.";
}
$("compare").addEventListener("click",run);
$("swap").addEventListener("click",()=>{[a.value,b.value]=[b.value,a.value];run();});
$("clear").addEventListener("click",()=>{a.value=b.value="";out.innerHTML=sum.textContent="";});
})();
