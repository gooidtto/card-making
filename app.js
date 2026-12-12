const $=id=>document.getElementById(id),canvas=$("preview"),ctx=canvas.getContext("2d");
let backgroundImage=null,backgroundFiles=[],backgroundObjectUrl=null,dragState=null;
const defaults={title:"把复杂的知识，讲得简单而清晰",body:"好的知识卡片，不是堆砌信息，而是提炼重点。通过清晰的层级、舒适的留白和恰当的视觉节奏，让读者快速理解核心观点，并留下深刻印象。\n\n每个段落首行缩进两个汉字，后续行保持左对齐，让版面更规整易读。",quote:"—— 知识卡片设计笔记",theme:"paper",themeBg:true,overlay:30,blur:8,frostEnabled:true,frost:65,bgZoom:100,bgX:50,bgY:50,fontFamily:"Microsoft YaHei",glowEnabled:false,glowColor:"#fff0bd",glowBlur:18,frameEnabled:true,frameStyle:"baroque",frameSize:26,cornerEnabled:true,cornerStyle:"acanthus",flowerEnabled:false,flowerStyle:"rose",titleColor:"#202724",titleSize:76,titleX:140,titleY:115,titleW:1640,titleH:220,titleAlign:"center",bodyColor:"#505a54",bodySize:46,bodyX:170,bodyY:360,bodyW:1580,bodyH:470,lineGap:17,quoteColor:"#87918a",quoteSize:32,quoteX:140,quoteY:900,quoteW:1640,quoteH:100,quoteAlign:"right"};
const themes={
paper:{bg:"#f5f6f2",surface:"#fffdf8",a:"#c8ad78",b:"#e5d8bc"},
warm:{bg:"#eee3d1",surface:"#fff8eb",a:"#b77c51",b:"#e7c89c"},
dark:{bg:"#18251f",surface:"#26382e",a:"#d5b66f",b:"#8eaa94"},
sage:{bg:"#e3ebe2",surface:"#f6faf3",a:"#718c75",b:"#c4d1bc"},
ocean:{bg:"#dce9ee",surface:"#f4fafb",a:"#668fa4",b:"#b5d1dc"},
lavender:{bg:"#e8e3f0",surface:"#faf7ff",a:"#9583b5",b:"#d0c4e2"},
rose:{bg:"#f1e1df",surface:"#fff8f5",a:"#b77e83",b:"#e2bfc0"},
midnight:{bg:"#171d31",surface:"#242d49",a:"#d8bd83",b:"#7e8db5"},
emerald:{bg:"#dce9e1",surface:"#f4faf5",a:"#4f826c",b:"#a9cbb8"},
sand:{bg:"#e9dfcc",surface:"#fbf5e9",a:"#a17b48",b:"#d9c49e"},
};
const ids=Object.keys(defaults);
function val(id){const e=$(id);return e.type==="checkbox"?e.checked:e.value}
function num(id){return Math.max(0,Number($(id).value)||0)}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.closePath()}
function pathStroke(points,color,width){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.restore()}
function drawTheme(theme){
 const g=ctx.createLinearGradient(0,0,1920,1080);g.addColorStop(0,theme.bg);g.addColorStop(1,theme.b);ctx.fillStyle=g;ctx.fillRect(0,0,1920,1080);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=theme.a;ctx.lineWidth=2;
 for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(1600,150,90+i*42,0,Math.PI*2);ctx.stroke()}
 for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(i*330,0);ctx.lineTo(i*330+520,1080);ctx.stroke()}
 ctx.restore();
 const glow=ctx.createRadialGradient(260,220,20,260,220,650);glow.addColorStop(0,theme.surface+"88");glow.addColorStop(1,theme.surface+"00");ctx.fillStyle=glow;ctx.fillRect(0,0,900,850);
}
function fitLines(text,font,maxWidth,indent=0){ctx.font=font;const result=[];String(text||"").split("\n").forEach((para,index)=>{if(index>0)result.push({blank:true});let line="",first=true;for(const ch of para){const limit=maxWidth-(first?indent:0);if(!line||ctx.measureText(line+ch).width<=limit)line+=ch;else{result.push({text:line,first});line=ch;first=false}}if(line||!para)result.push({text:line,first})});return result}
function drawTextBlock(text,box,font,color,align,lineHeight,indent=0){
 ctx.save();ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();ctx.font=font;ctx.fillStyle=color;ctx.textBaseline="top";
 if(val("glowEnabled")){ctx.shadowColor=val("glowColor");ctx.shadowBlur=num("glowBlur");}
 let y=box.y;for(const item of fitLines(text,font,box.w,indent)){if(item.blank){y+=lineHeight*.55;continue}if(y+lineHeight>box.y+box.h)break;let x=box.x;if(align==="center")x=box.x+box.w/2;else if(align==="right")x=box.x+box.w;else if(item.first)x+=indent;ctx.textAlign=align;ctx.fillText(item.text,x,y);y+=lineHeight}
 ctx.restore();
}
function drawFrame(theme){
 const s=num("frameSize"),m=38+s/2,style=val("frameStyle"),gold=theme.a,light=style==="minimal"?"#fff2c8":"#f4dfaa",dark=style==="classic"?"#765b36":"#80603a";
 ctx.save();ctx.shadowColor="#35251455";ctx.shadowBlur=12;
 ctx.strokeStyle=dark;ctx.lineWidth=s;rr(ctx,m,m,1920-2*m,1080-2*m,style==="rococo"?22:8);ctx.stroke();
 ctx.shadowBlur=0;ctx.strokeStyle=light;ctx.lineWidth=Math.max(2,s*.28);rr(ctx,m+s*.28,m+s*.28,1920-2*(m+s*.28),1080-2*(m+s*.28),8);ctx.stroke();
 ctx.strokeStyle=gold;ctx.lineWidth=Math.max(1,s*.12);rr(ctx,m+s*.55,m+s*.55,1920-2*(m+s*.55),1080-2*(m+s*.55),5);ctx.stroke();
 if(style!=="minimal"){
   for(const x of [m+s*.7,1920-m-s*.7])for(const y of [m+s*.7,1080-m-s*.7]){ctx.fillStyle=light;ctx.beginPath();ctx.arc(x,y,s*.22,0,Math.PI*2);ctx.fill()}
   if(style==="baroque"||style==="rococo"||style==="ornate"){ctx.globalAlpha=.75;ctx.strokeStyle=light;ctx.lineWidth=Math.max(2,s*.1);for(const y of [m+s*.55,1080-m-s*.55]){ctx.beginPath();ctx.moveTo(650,y);ctx.bezierCurveTo(780,y-20,820,y+20,960,y);ctx.bezierCurveTo(1100,y-20,1140,y+20,1270,y);ctx.stroke()}ctx.globalAlpha=1}
 }
 ctx.restore();
}
function drawCorner(theme){
 const s=num("frameSize"),inset=48+s*.95,style=val("cornerStyle"),c=theme.a,light=theme.b;
 for(const sx of [1,-1])for(const sy of [1,-1]){
  const x=sx===1?inset:1920-inset,y=sy===1?inset:1080-inset;
  ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);ctx.strokeStyle=c;ctx.fillStyle=light;ctx.lineWidth=Math.max(3,s*.11);ctx.lineCap="round";
  if(style==="diamond"){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,88);ctx.lineTo(88,88);ctx.lineTo(0,0);ctx.stroke();ctx.beginPath();ctx.moveTo(24,24);ctx.lineTo(48,48);ctx.lineTo(24,72);ctx.lineTo(0,48);ctx.closePath();ctx.stroke()}
  else if(style==="rosette"){for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.beginPath();ctx.ellipse(0,42,14,42,0,0,Math.PI*2);ctx.stroke();ctx.restore()}ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.stroke()}
  else {ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(8,45,60,8,78,58);ctx.bezierCurveTo(92,94,40,98,38,70);ctx.bezierCurveTo(38,49,66,49,65,68);ctx.stroke();ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(42,8,8,60,58,80);ctx.stroke();ctx.beginPath();ctx.ellipse(21,22,9,20,-.7,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(50,18,8,17,.8,0,Math.PI*2);ctx.stroke();if(style==="acanthus"){ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(10,15,38,12,42,38);ctx.bezierCurveTo(22,29,14,45,23,58);ctx.stroke()}}
  ctx.restore();
 }
}
function flower(x,y,scale,style,theme){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle=theme.a;ctx.lineWidth=5;ctx.lineCap="round";
 ctx.beginPath();ctx.moveTo(0,95);ctx.bezierCurveTo(-10,55,8,20,0,-5);ctx.stroke();
 for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*17,57,22,9,side*.5,0,Math.PI*2);ctx.fillStyle="#8fae88";ctx.fill();ctx.stroke()}
 const petals=style==="wild"?6:style==="lily"?6:12,colors=style==="rose"?["#b96d78","#e6a5a3"]:style==="peony"?["#d98c9b","#f0bdc5"]:style==="lily"?["#f5eee0","#e8d7aa"]:["#d78a9b","#f2c5c9"];
 for(let i=0;i<petals;i++){ctx.save();ctx.rotate(i*Math.PI*2/petals);ctx.beginPath();ctx.ellipse(0,-25,style==="peony"?13:10,27,0,0,Math.PI*2);ctx.fillStyle=colors[i%2];ctx.fill();ctx.strokeStyle="#ffffff88";ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
 ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fillStyle="#d9b76c";ctx.fill();ctx.restore();
}
function drawFlowers(theme){
 const scale=Math.max(.65,num("frameSize")/28);
 flower(112,145,scale,val("flowerStyle"),theme);flower(1808,145,scale,val("flowerStyle"),theme);
 flower(112,935,scale,val("flowerStyle"),theme);flower(1808,935,scale,val("flowerStyle"),theme);
}
function render(){
 const theme=themes[val("theme")]||themes.paper;
 ctx.clearRect(0,0,1920,1080);
 if(val("themeBg"))drawTheme(theme);else{ctx.fillStyle=theme.bg;ctx.fillRect(0,0,1920,1080)}
 if(backgroundImage){const im=backgroundImage,scale=Math.max(1920/im.width,1080/im.height)*(num("bgZoom")/100),w=im.width*scale,h=im.height*scale,x=(1920-w)*(num("bgX")/100),y=(1080-h)*(num("bgY")/100);ctx.save();const blur=num("blur");ctx.filter=blur?"blur("+blur+"px)":"none";ctx.drawImage(im,x,y,w,h);ctx.restore()}
 ctx.save();ctx.fillStyle=theme.bg;ctx.globalAlpha=num("overlay")/100;ctx.fillRect(0,0,1920,1080);ctx.restore();
 if(val("frostEnabled")){const frost=num("frost")/100;ctx.save();rr(ctx,70,55,1780,970,34);ctx.fillStyle=theme.surface;ctx.globalAlpha=.10+frost*.64;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle="rgba(255,255,255,"+(.2+frost*.55)+")";ctx.lineWidth=3;ctx.stroke();ctx.restore()}
 if(val("frameEnabled"))drawFrame(theme);
 if(val("cornerEnabled"))drawCorner(theme);
 if(val("flowerEnabled"))drawFlowers(theme);
 const family=val("fontFamily"),titleFont='700 '+num("titleSize")+'px "'+family+'",sans-serif',bodyFont='400 '+num("bodySize")+'px "'+family+'",sans-serif',quoteFont='400 '+num("quoteSize")+'px "'+family+'",sans-serif';
 drawTextBlock(val("title"),{x:num("titleX"),y:num("titleY"),w:num("titleW"),h:num("titleH")},titleFont,val("titleColor"),val("titleAlign"),Math.round(num("titleSize")*1.3));
 drawTextBlock(val("body"),{x:num("bodyX"),y:num("bodyY"),w:num("bodyW"),h:num("bodyH")},bodyFont,val("bodyColor"),"left",Math.round(num("bodySize")*num("lineGap")/10),num("bodySize")*2);
 drawTextBlock(val("quote"),{x:num("quoteX"),y:num("quoteY"),w:num("quoteW"),h:num("quoteH")},quoteFont,val("quoteColor"),val("quoteAlign"),Math.round(num("quoteSize")*1.5));
 ["titleSize","bodySize","quoteSize","overlay","blur","frost","lineGap","glowBlur","frameSize","bgZoom","bgX","bgY"].forEach(id=>{const o=$(id+"Out");if(o)o.value=id==="overlay"||id==="frost"?val(id)+"%":id==="lineGap"?(num(id)/10).toFixed(1):id==="bgZoom"?val(id)+"%":id==="bgX"||id==="bgY"?val(id)+"%":val(id)});
}
function update(){render()}
ids.forEach(id=>{const el=$(id);if(el){el.addEventListener("input",update);el.addEventListener("change",update)}});
function showGallery(){
 const box=$("backgroundGallery");box.innerHTML="";
 $("backgroundCount").textContent=backgroundFiles.length?backgroundFiles.length+" 张图片":"尚未选择图片";
 if(!backgroundFiles.length){box.innerHTML='<div class="gallery-empty">选择单张图片或整个文件夹，图片缩略图将在这里显示。</div>';return}
 backgroundFiles.forEach((entry,index)=>{const b=document.createElement("button");b.type="button";b.className="gallery-thumb"+(entry===activeBackgroundFile?" active":"");b.title=entry.file.name;b.setAttribute("aria-label","选择背景 "+entry.file.name);const img=document.createElement("img");img.src=entry.url;img.alt="";const name=document.createElement("span");name.textContent=entry.file.name;b.append(img,name);b.addEventListener("click",()=>selectBackground(index));box.appendChild(b)});
}
let activeBackgroundFile=null;
function selectBackground(index){
 const entry=backgroundFiles[index];if(!entry)return;activeBackgroundFile=entry;
 const img=new Image();img.onload=()=>{backgroundImage=img;$("bgZoom").value=100;$("bgX").value=50;$("bgY").value=50;render();showGallery()};img.onerror=()=>alert("无法读取图片："+entry.file.name);img.src=entry.url;
}
function setBackgroundFiles(files){
 backgroundFiles.forEach(x=>URL.revokeObjectURL(x.url));backgroundFiles=[];
 [...files].filter(f=>f.type.startsWith("image/")).forEach(file=>backgroundFiles.push({file,url:URL.createObjectURL(file)}));
 activeBackgroundFile=null;showGallery();if(backgroundFiles.length)selectBackground(0);else{backgroundImage=null;render()}
}
$("background").addEventListener("change",e=>{if(e.target.files.length)setBackgroundFiles(e.target.files)});
$("backgroundFolder").addEventListener("change",e=>{if(e.target.files.length)setBackgroundFiles(e.target.files)});
canvas.addEventListener("pointerdown",e=>{if(!backgroundImage||num("bgZoom")<=100)return;dragState={x:e.clientX,y:e.clientY,bx:num("bgX"),by:num("bgY")};canvas.setPointerCapture(e.pointerId);canvas.style.cursor="grabbing"});
canvas.addEventListener("pointermove",e=>{if(!dragState||!backgroundImage)return;const rect=canvas.getBoundingClientRect(),im=backgroundImage,scale=Math.max(1920/im.width,1080/im.height)*(num("bgZoom")/100),w=im.width*scale,h=im.height*scale;const dx=(e.clientX-dragState.x)*1920/rect.width,dy=(e.clientY-dragState.y)*1080/rect.height;$("bgX").value=Math.max(0,Math.min(100,dragState.bx-dx/Math.max(1,w-1920)*100));$("bgY").value=Math.max(0,Math.min(100,dragState.by-dy/Math.max(1,h-1080)*100));render()});
function endDrag(){dragState=null;canvas.style.cursor=backgroundImage&&num("bgZoom")>100?"grab":"default"}
canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",endDrag);
$("clearBg").addEventListener("click",()=>{$("background").value="";$("backgroundFolder").value="";backgroundFiles.forEach(x=>URL.revokeObjectURL(x.url));backgroundFiles=[];activeBackgroundFile=null;backgroundImage=null;showGallery();render()});
$("reset").addEventListener("click",()=>{Object.entries(defaults).forEach(([k,v])=>{if($(k)){if($(k).type==="checkbox")$(k).checked=!!v;else $(k).value=v}});$("background").value="";$("backgroundFolder").value="";backgroundFiles.forEach(x=>URL.revokeObjectURL(x.url));backgroundFiles=[];activeBackgroundFile=null;backgroundImage=null;showGallery();render()});
$("export").addEventListener("click",()=>canvas.toBlob(blob=>{if(!blob){alert("导出失败");return}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="课件卡片-1920x1080.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},"image/png"));
function download(text,name,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$("saveJson").addEventListener("click",()=>{const data={};ids.forEach(id=>data[id]=val(id));download(JSON.stringify(data,null,2),"card-project.json","application/json")});
$("loadJson").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());ids.forEach(k=>{if(d[k]!==undefined&&$(k)){if($(k).type==="checkbox")$(k).checked=!!d[k];else $(k).value=d[k]}});render()}catch(err){alert("项目 JSON 格式无效")}e.target.value=""});
const fontCandidates=["Microsoft YaHei","SimHei","SimSun","KaiTi","FangSong","Noto Sans CJK SC","Source Han Serif SC","PingFang SC","Arial","Georgia","system-ui","WenQuanYi Micro Hei","Noto Serif CJK SC","Yu Gothic","Meiryo"];
function detectFonts(){
 const test="mmmmmmmmmmlli汉字测试",canvas=document.createElement("canvas"),c=canvas.getContext("2d"),base=["monospace","sans-serif","serif"].map(f=>{c.font="72px "+f;return c.measureText(test).width});
 const found=fontCandidates.filter(f=>{if(f==="system-ui")return true;let detected=false;for(let i=0;i<3;i++){c.font='72px "'+f+'",'+["monospace","sans-serif","serif"][i];if(Math.abs(c.measureText(test).width-base[i])>.15){detected=true;break}}return detected});
 const select=$("fontFamily"),current=select.value;[...select.options].forEach(o=>{if(o.dataset.detected==="true")o.remove()});
 found.forEach(f=>{if(![...select.options].some(o=>o.value===f)){const o=document.createElement("option");o.value=f;o.textContent=f+"（检测到）";o.dataset.detected="true";select.appendChild(o)}});
 $("fontStatus").textContent=found.length?"检测到 "+found.length+" 种候选字体："+found.join("、"):"未识别到常见字体，将使用浏览器默认字体";
 if(found.includes(current))select.value=current;render();
}
$("detectFonts").addEventListener("click",detectFonts);
render();