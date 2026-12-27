const $=id=>document.getElementById(id),canvas=$("preview"),ctx=canvas.getContext("2d");
const sideCanvas=document.getElementById("sideThumbnail"),sideCtx=sideCanvas?.getContext("2d");
const editorToggle=document.getElementById("toggleEditor");
editorToggle?.addEventListener("click",()=>{
 const collapsed=document.documentElement.classList.toggle("editor-collapsed");
 editorToggle.setAttribute("aria-expanded",String(!collapsed));
 editorToggle.textContent=collapsed?"展开左侧编辑":"收起左侧编辑";
 editorToggle.title=collapsed?"展开编辑控制面板":"收起编辑控制面板";
 requestAnimationFrame(()=>render(true));
});
document.addEventListener("click",event=>{const button=event.target.closest("[data-scroll-target]");if(!button)return;const target=document.getElementById(button.dataset.scrollTarget);if(target){target.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});}});

let backgroundImage=null,backgroundPreviewImage=null,backgroundFiles=[],dragState=null,frameImage=null,flowerImages=[null,null,null,null],framePreviewImage=null,flowerPreviewImages=[null,null,null,null],backgroundLoadToken=0;
const defaults={title:"把复杂的知识，讲得简单而清晰",body:"好的知识卡片，不是堆砌信息，而是提炼重点。通过清晰的层级、舒适的留白和恰当的视觉节奏，让读者快速理解核心观点，并留下深刻印象。\n\n每个段落首行缩进两个汉字，后续行保持左对齐，让版面更规整易读。",quote:"—— 知识卡片设计笔记",theme:"paper",themeBg:true,overlay:30,blur:8,blurMode:"overall",blurW:100,blurH:100,frostEnabled:true,frost:65,frostMode:"design",frostW:1786,frostH:972,frostY:53,bgZoom:100,bgX:50,bgY:50,fontFamily:"KaiTi",boldEnabled:true,boldTitle:true,boldBody:true,boldQuote:true,glowEnabled:false,glowColor:"#fff0bd",glowBlur:18,frameEnabled:false,frameSize:100,titleColor:"#000000",titleSize:76,titleX:140,titleY:115,titleW:1640,titleH:220,titleAlign:"center",bodyColor:"#000000",bodySize:46,bodyX:170,bodyY:360,bodyW:1580,bodyH:470,lineGap:17,quoteColor:"#000000",quoteSize:32,quoteX:140,quoteY:900,quoteW:1640,quoteH:100,quoteAlign:"right",flower1Enabled:false,flower1Size:30,flower1X:85,flower1Y:864,flower1Mirror:false,flower1MirrorV:false,flower1MirrorD:false,flower2Enabled:false,flower2Size:30,flower2X:85,flower2Y:864,flower2Mirror:false,flower2MirrorV:false,flower2MirrorD:false,flower3Enabled:false,flower3Size:30,flower3X:85,flower3Y:864,flower3Mirror:false,flower3MirrorV:false,flower3MirrorD:false,flower4Enabled:false,flower4Size:30,flower4X:85,flower4Y:864,flower4Mirror:false,flower4MirrorV:false,flower4MirrorD:false};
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
let pendingRenderFrame=0,pendingRenderFast=false;
let canvasWidth=1920,canvasHeight=1080;
function logicalCanvasHeight(){return Math.max(1,canvasHeight)}
function yFromBottom(value,objectHeight=0){return logicalCanvasHeight()-Number(value||0)-Math.max(0,Number(objectHeight)||0)}
function updatePositionLimits(){const maxY=logicalCanvasHeight();const ys=["titleY","bodyY","quoteY","flower1Y","flower2Y","flower3Y","flower4Y","frostY"];ys.forEach(id=>{const e=$(id);if(e){e.min="0";e.max=String(maxY);e.step="1";const n=Number(e.value);e.value=String(Math.max(0,Math.min(maxY,Number.isFinite(n)?n:0)));const out=$(id+"Out");if(out)out.value=e.value+" px"}});["titleH","bodyH","quoteH","frostH"].forEach(id=>{const e=$(id);if(e){e.min="1";e.max=String(maxY);e.step="1";e.value=String(Math.max(1,Math.min(maxY,Number(e.value)||1)))}});["titleX","bodyX","quoteX","frostW"].forEach(id=>{const e=$(id);if(e){e.min="0";e.max="1920";e.step="1";e.value=String(Math.max(0,Math.min(1920,Number(e.value)||0)))}});["titleW","bodyW","quoteW"].forEach(id=>{const e=$(id);if(e){e.min="1";e.max="1920";e.step="1";e.value=String(Math.max(1,Math.min(1920,Number(e.value)||1)))}})}
function getPreviewScale(fastPreview=false){const maxSide=fastPreview?1100:1600,budget=fastPreview?1100000:2600000;let scale=Math.min(1,maxSide/Math.max(canvasWidth,canvasHeight));const assetPixels=[backgroundImage,frameImage,...flowerImages].filter(Boolean).reduce((sum,img)=>sum+(img.naturalWidth||img.width)*(img.naturalHeight||img.height),0);scale=Math.min(scale,Math.sqrt(budget/Math.max(1,canvasWidth*canvasHeight)));if(assetPixels>30000000)scale=Math.min(scale,fastPreview ? 0.42 : 0.62);else if(assetPixels>12000000)scale=Math.min(scale,fastPreview ? 0.58 : 0.78);return Math.max(.12,Math.min(1,scale))}
function syncCanvasSize(previewScale=null){const mode=$("canvasSize")?.value;if(mode==="background"&&backgroundImage){canvasWidth=backgroundImage.naturalWidth||backgroundImage.width;canvasHeight=backgroundImage.naturalHeight||backgroundImage.height}else{canvasWidth=1920;canvasHeight=1080}if(previewScale===null)previewScale=getPreviewScale(false);const rw=Math.max(1,Math.round(canvasWidth*previewScale)),rh=Math.max(1,Math.round(canvasHeight*previewScale));if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh}updatePositionLimits();const dims=canvasWidth.toLocaleString()+" × "+canvasHeight.toLocaleString()+" px";const out=$("previewDimensions");if(out)out.textContent=dims;const title=$("previewTitle");if(title)title.textContent=mode==="background"&&backgroundImage?"背景原始尺寸 · Y轴0为底部、"+canvasHeight+"为顶部":"默认画布 · Y轴0为底部、"+canvasHeight+"为顶部"}
let estimateTimer=0,estimateToken=0;
function formatBytes(bytes){if(!Number.isFinite(bytes))return "暂不可用";return bytes>=1048576?(bytes/1048576).toFixed(2)+" MB":(bytes/1024).toFixed(1)+" KB"}
function updateExportStats(){const px=$("pixelSize"),est=$("sizeEstimate"),target=$("targetLabel");if(px)px.textContent=canvasWidth.toLocaleString()+" × "+canvasHeight.toLocaleString()+" px";if(target)target.textContent=formatBytes(Number($("targetSize")?.value||1048576));if(est)est.textContent="正在估算…";const token=++estimateToken;canvas.toBlob(blob=>{if(token!==estimateToken||!blob)return;if(est)est.textContent=formatBytes(blob.size)+"（当前 PNG）"},"image/png")}
function scheduleExportStats(){clearTimeout(estimateTimer);estimateTimer=setTimeout(updateExportStats,350)}
function render(fastPreview=false){pendingRenderFast=pendingRenderFrame?pendingRenderFast&&fastPreview:fastPreview;if(pendingRenderFrame)return;pendingRenderFrame=requestAnimationFrame(()=>{pendingRenderFrame=0;const fast=pendingRenderFast;pendingRenderFast=false;renderNow(fast);if(!fast)scheduleExportStats()})}
function val(id){const e=$(id);return e.type==="checkbox"?e.checked:e.value}
function num(id){return Math.max(0,Number($(id).value)||0)}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.closePath()}
function pathStroke(points,color,width){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();ctx.restore()}
function drawTheme(theme){
 const H=logicalCanvasHeight();const g=ctx.createLinearGradient(0,0,1920,H);g.addColorStop(0,theme.bg);g.addColorStop(1,theme.b);ctx.fillStyle=g;ctx.fillRect(0,0,1920,H);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=theme.a;ctx.lineWidth=2;
 for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(1600,Math.min(150,H*.18),90+i*42,0,Math.PI*2);ctx.stroke()}
 for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(i*330,0);ctx.lineTo(i*330+520,H);ctx.stroke()}
 ctx.restore();
 const glow=ctx.createRadialGradient(260,220,20,260,220,650);glow.addColorStop(0,theme.surface+"88");glow.addColorStop(1,theme.surface+"00");ctx.fillStyle=glow;ctx.fillRect(0,0,900,Math.min(H,850));
}
function fitLines(text,font,maxWidth,indent=0){ctx.font=font;const result=[];String(text||"").split("\n").forEach((para,index)=>{if(index>0)result.push({blank:true});let line="",first=true;for(const ch of para){const limit=maxWidth-(first?indent:0);if(!line||ctx.measureText(line+ch).width<=limit)line+=ch;else{result.push({text:line,first});line=ch;first=false}}if(line||!para)result.push({text:line,first})});return result}
function drawTextBlock(text,box,font,color,align,lineHeight,indent=0){
 ctx.save();ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();ctx.font=font;ctx.fillStyle=color;ctx.textBaseline="top";
 if(val("glowEnabled")){ctx.shadowColor=val("glowColor");ctx.shadowBlur=num("glowBlur");}
 let y=box.y;for(const item of fitLines(text,font,box.w,indent)){if(item.blank){y+=lineHeight*.55;continue}if(y+lineHeight>box.y+box.h)break;let x=box.x;if(align==="center")x=box.x+box.w/2;else if(align==="right")x=box.x+box.w;else if(item.first)x+=indent;ctx.textAlign=align;ctx.fillText(item.text,x,y);y+=lineHeight}
 ctx.restore();
}
function makePreviewAsset(img,maxSide=1600){const scale=Math.min(1,maxSide/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height));if(scale>=1)return img;const c=document.createElement("canvas");c.width=Math.max(1,Math.round((img.naturalWidth||img.width)*scale));c.height=Math.max(1,Math.round((img.naturalHeight||img.height)*scale));const cctx=c.getContext("2d");cctx.imageSmoothingEnabled=true;cctx.imageSmoothingQuality="high";cctx.drawImage(img,0,0,c.width,c.height);return c}
function drawCustomOverlay(img,size,x,y,fullCanvas=false,mirror=false,mirrorVertical=false,mirrorDiagonal=false){
 if(!img)return;const ratio=num(size)/100;let w,h,dx,dy;
 if(fullCanvas){w=1920*ratio;h=1080*ratio;dx=(1920-w)/2;dy=(1080-h)/2}
 else{const scale=1080*ratio/Math.max(img.width,img.height);w=img.width*scale;h=img.height*scale;dx=1920*num(x)/100-w/2;dy=yFromBottom(num(y),h)}
 ctx.save();ctx.translate(dx+w/2,dy+h/2);if(mirrorDiagonal){ctx.rotate(Math.PI/2);ctx.scale(-1,1)}ctx.scale(mirror?-1:1,mirrorVertical?-1:1);ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
}
function loadDecoration(file,kind,index=0){
 if(!file)return;if(file.type!=="image/png"&&!/\.png$/i.test(file.name||"")){alert("请使用 PNG 格式图片。");return}
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{const maxPixels=80000000;if(img.naturalWidth*img.naturalHeight>maxPixels){URL.revokeObjectURL(url);alert("图片尺寸过大（超过 8000 万像素），请先缩小 PNG 素材后再导入。");return}const preview=makePreviewAsset(img,1600);if(kind==="frame"){frameImage=img;framePreviewImage=preview}else{flowerImages[index]=img;flowerPreviewImages[index]=preview}render();URL.revokeObjectURL(url)};
 img.onerror=()=>{alert("无法读取 PNG 图片");URL.revokeObjectURL(url)};img.src=url;
}
function drawBackgroundWithEffects(useFullImage=false){
 const im=useFullImage?backgroundImage:(backgroundPreviewImage||backgroundImage),scale=Math.max(canvas.width/im.width,canvas.height/im.height)*(num("bgZoom")/100),w=im.width*scale,h=im.height*scale,x=(canvas.width-w)*(num("bgX")/100),y=(canvas.height-h)*(num("bgY")/100),strength=num("blur")*Math.max(canvas.width/1920,canvas.height/1080),mode=val("blurMode");
 if(!strength||mode==="overall"){ctx.save();ctx.filter=strength?"blur("+strength+"px)":"none";ctx.drawImage(im,x,y,w,h);ctx.restore();return}
 ctx.drawImage(im,x,y,w,h);
 const blurred=document.createElement("canvas");blurred.width=canvas.width;blurred.height=canvas.height;const bc=blurred.getContext("2d");bc.filter="blur("+strength+"px)";bc.drawImage(im,x,y,w,h);bc.filter="none";
 const mask=document.createElement("canvas");mask.width=canvas.width;mask.height=canvas.height;const mc=mask.getContext("2d"),rw=canvas.width*num("blurW")/100,rh=canvas.height*num("blurH")/100;
 if(mode==="vertical"||mode==="centerVertical"||mode==="centerUp"||mode==="centerDown"){
  const left=(canvas.width-rw)/2,top=(canvas.height-rh)/2,cx=canvas.width/2,cy=canvas.height/2;
  if(mode==="vertical"){let g=mc.createLinearGradient(0,0,0,canvas.height);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.5,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(255,255,255,1)");mc.fillStyle=g;mc.fillRect(left,0,rw,canvas.height)}
  if(mode==="centerVertical"){let g=mc.createLinearGradient(0,cy-rh/2,0,cy+rh/2);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,1)");g.addColorStop(1,"rgba(255,255,255,0)");mc.fillStyle=g;mc.fillRect(left,top,rw,rh)}
  if(mode==="centerUp"||mode==="centerDown"){let g=mc.createLinearGradient(0,cy,0,mode==="centerUp"?Math.max(0,cy-rh):Math.min(canvas.height,cy+rh));g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(1,"rgba(255,255,255,0)");mc.fillStyle=g;mc.fillRect(left,Math.max(0,cy-rh),rw,Math.min(canvas.height,rh*2))}
 }else if(mode==="ellipse"){
  const rx=Math.max(1,rw/2),ry=Math.max(1,rh/2),r=Math.max(rx,ry);mc.save();mc.translate(canvas.width/2,canvas.height/2);mc.scale(rx/r,ry/r);const g=mc.createRadialGradient(0,0,Math.min(rx,ry)*.12,0,0,r);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.65,"rgba(255,255,255,.62)");g.addColorStop(1,"rgba(255,255,255,0)");mc.fillStyle=g;mc.fillRect(-r,-r,2*r,2*r);mc.restore();
 }else if(mode==="corners"){
  const radius=Math.max(1,Math.max(rw,rh)*.55),spots=[[0,0],[canvas.width,0],[0,canvas.height],[canvas.width,canvas.height]];
  spots.forEach(([sx,sy])=>{const g=mc.createRadialGradient(sx,sy,0,sx,sy,radius);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(1,"rgba(255,255,255,0)");mc.fillStyle=g;mc.fillRect(Math.max(0,sx-radius),Math.max(0,sy-radius),Math.min(canvas.width,radius),Math.min(canvas.height,radius))});
 }else if(mode==="starlight"){
  const spots=[[.16,.22],[.38,.72],[.62,.28],[.82,.58],[.9,.16],[.25,.88],[.72,.86]];
  spots.forEach(([px,py],i)=>{const sx=px*canvas.width,sy=py*canvas.height,r=Math.max(18,Math.min(rw,rh)*(.12+(i%3)*.035)),g=mc.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.35,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");mc.fillStyle=g;mc.fillRect(sx-r,sy-r,r*2,r*2)});
 }
 bc.globalCompositeOperation="destination-in";bc.drawImage(mask,0,0);bc.globalCompositeOperation="source-over";ctx.drawImage(blurred,0,0);
}
function drawTextFrost(theme){
 const frost=num("frost")/100,configs=[["title","titleX","titleY","titleW","titleH","titleSize","titleAlign",0],["body","bodyX","bodyY","bodyW","bodyH","bodySize","left",num("bodySize")*2],["quote","quoteX","quoteY","quoteW","quoteH","quoteSize","quoteAlign",0]];
 ctx.save();ctx.fillStyle=theme.surface;ctx.strokeStyle="rgba(255,255,255,"+(.22+frost*.42)+")";ctx.lineWidth=2;ctx.shadowColor="rgba(255,255,255,"+(.22+frost*.38)+")";ctx.shadowBlur=10+frost*18;
 configs.forEach(([tid,xid,yid,wid,hid,sid,aid,indent])=>{const value=val(tid),size=num(sid),align=aid==="left"?"left":val(aid),family=val("fontFamily"),bold=val("boldEnabled")&&val(tid==="title"?"boldTitle":tid==="body"?"boldBody":"boldQuote"),font=(bold?"700":"400")+" "+size+"px \""+family+"\",sans-serif",lh=tid==="body"?Math.round(size*num("lineGap")/10):Math.round(size*(tid==="title"?1.3:1.5)),box={x:num(xid),y:yFromBottom(num(yid),num(hid)),w:num(wid),h:num(hid)};ctx.font=font;let y=box.y;for(const line of fitLines(value,font,box.w,indent)){if(line.blank){y+=lh*.55;continue}if(y+lh>box.y+box.h)break;const width=ctx.measureText(line.text).width+(line.first?indent:0),left=align==="center"?box.x+(box.w-width)/2:align==="right"?box.x+box.w-width:box.x;rr(ctx,left-14,y-6,Math.max(1,width+28),lh+12,Math.min(18,lh/2));ctx.globalAlpha=.12+frost*.42;ctx.fill();ctx.globalAlpha=.75;ctx.stroke();y+=lh}});ctx.restore();
}
function getFrostBounds(){
 const mode=val("frostMode"),height=logicalCanvasHeight();
 if(mode==="text"){
  const boxes=[["titleX","titleY","titleW","titleH"],["bodyX","bodyY","bodyW","bodyH"],["quoteX","quoteY","quoteW","quoteH"]].map(a=>({x:num(a[0]),y:yFromBottom(num(a[1]),num(a[3])),w:num(a[2]),h:num(a[3])}));
  const x=Math.max(0,Math.min(...boxes.map(b=>b.x))-30),y=Math.max(0,Math.min(...boxes.map(b=>b.y))-30),right=Math.max(...boxes.map(b=>b.x+b.w))+30,bottom=Math.max(...boxes.map(b=>b.y+b.h))+30;
  return{x,y,w:Math.max(1,Math.min(1920,right)-x),h:Math.max(1,Math.min(height,bottom)-y)};
 }
 if(mode==="custom"){const w=Math.min(1920,num("frostW")),h=Math.min(height,num("frostH"));return{x:(1920-w)/2,y:yFromBottom(num("frostY"),h),w,h}}
 const h=Math.min(970,height);return{x:70,y:yFromBottom(num("frostY"),h),w:1780,h};
}
function renderNow(fastPreview=false,fullResolution=false){
 syncCanvasSize(fullResolution?1:getPreviewScale(fastPreview));
 const quality=$("previewQuality");if(quality)quality.textContent=fullResolution?"原始分辨率":(fastPreview?"流畅预览 ":"实时预览 ")+Math.round(canvas.width/Math.max(1,canvasWidth)*100)+"%";
 const theme=themes[val("theme")]||themes.paper;
 const scaleX=canvas.width/1920,scaleY=canvas.height/Math.max(1,logicalCanvasHeight());
 ctx.setTransform(1,0,0,1,0,0);
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle=theme.bg;ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=fastPreview?"low":"high";
 ctx.setTransform(scaleX,0,0,scaleY,0,0);
 if(val("themeBg"))drawTheme(theme);
 ctx.setTransform(1,0,0,1,0,0);
 if(backgroundImage)drawBackgroundWithEffects(fullResolution);

 ctx.save();ctx.fillStyle=theme.bg;ctx.globalAlpha=num("overlay")/100;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();
 ctx.setTransform(scaleX,0,0,scaleY,0,0);
 if(val("frostEnabled")){if(val("frostMode")==="text")drawTextFrost(theme);else{const frost=num("frost")/100,box=getFrostBounds();ctx.save();rr(ctx,box.x,box.y,box.w,box.h,34);ctx.fillStyle=theme.surface;ctx.globalAlpha=.10+frost*.64;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle="rgba(255,255,255,"+(.2+frost*.55)+")";ctx.lineWidth=3;ctx.stroke();ctx.restore()}}
 const activeFrame=fullResolution?frameImage:(framePreviewImage||frameImage);if(val("frameEnabled")&&activeFrame)drawCustomOverlay(activeFrame,"frameSize",50,50,true);
 for(let i=0;i<4;i++){const n=i+1,activeFlower=fullResolution?flowerImages[i]:(flowerPreviewImages[i]||flowerImages[i]);if(val("flower"+n+"Enabled")&&activeFlower)drawCustomOverlay(activeFlower,"flower"+n+"Size","flower"+n+"X","flower"+n+"Y",false,val("flower"+n+"Mirror"),val("flower"+n+"MirrorV"),val("flower"+n+"MirrorD"));}
 const family=val("fontFamily"),titleWeight=val("boldEnabled")&&val("boldTitle")?"700":"400",bodyWeight=val("boldEnabled")&&val("boldBody")?"700":"400",quoteWeight=val("boldEnabled")&&val("boldQuote")?"700":"400",titleFont=titleWeight+' '+num("titleSize")+'px "'+family+'",sans-serif',bodyFont=bodyWeight+' '+num("bodySize")+'px "'+family+'",sans-serif',quoteFont=quoteWeight+' '+num("quoteSize")+'px "'+family+'",sans-serif';
 drawTextBlock(val("title"),{x:num("titleX"),y:num("titleY"),w:num("titleW"),h:num("titleH")},titleFont,val("titleColor"),val("titleAlign"),Math.round(num("titleSize")*1.3));
 drawTextBlock(val("body"),{x:num("bodyX"),y:num("bodyY"),w:num("bodyW"),h:num("bodyH")},bodyFont,val("bodyColor"),"left",Math.round(num("bodySize")*num("lineGap")/10),num("bodySize")*2);
 drawTextBlock(val("quote"),{x:num("quoteX"),y:num("quoteY"),w:num("quoteW"),h:num("quoteH")},quoteFont,val("quoteColor"),val("quoteAlign"),Math.round(num("quoteSize")*1.5));
 ["titleSize","bodySize","quoteSize","overlay","blur","blurW","blurH","frost","frostW","frostH","frostY","lineGap","glowBlur","frameSize","bgZoom",...Array.from({length:4},(_,i)=>["flower"+(i+1)+"Size","flower"+(i+1)+"X","flower"+(i+1)+"Y"]).flat(),"bgX","bgY","titleX","titleY","titleW","titleH","bodyX","bodyY","bodyW","bodyH","quoteX","quoteY","quoteW","quoteH"].forEach(id=>{const o=$(id+"Out");if(o)o.value=["frostW","frostH"].includes(id)?val(id)+" px":["frostY","titleY","bodyY","quoteY","flower1Y","flower2Y","flower3Y","flower4Y"].includes(id)?val(id)+" px":id==="overlay"||id==="frost"||id==="blurW"||id==="blurH"?val(id)+"%":id==="lineGap"?(num(id)/10).toFixed(1):id==="bgZoom"||id==="frameSize"||/^flower[1-4](Size|X|Y)$/.test(id)?val(id)+"%":id==="bgX"||id==="bgY"?val(id)+"%":val(id)});
 if(sideCtx&&sideCanvas){sideCtx.clearRect(0,0,sideCanvas.width,sideCanvas.height);sideCtx.fillStyle="#fff";sideCtx.fillRect(0,0,sideCanvas.width,sideCanvas.height);sideCtx.drawImage(canvas,0,0,sideCanvas.width,sideCanvas.height);}
 const sideDims=document.getElementById("sideDimensions");if(sideDims)sideDims.textContent=canvasWidth.toLocaleString()+" × "+canvasHeight.toLocaleString();
 const sideAspect=document.getElementById("sideAspect");if(sideAspect){const gcd=(a,b)=>b?gcd(b,a%b):a;const g=gcd(canvasWidth,canvasHeight);sideAspect.textContent=(canvasWidth/g)+":"+(canvasHeight/g);}

}
$("framePng").addEventListener("change",e=>loadDecoration(e.target.files[0],"frame"));
$("flower1Png").addEventListener("change",e=>loadDecoration(e.target.files[0],"flower",0));
$("flower2Png").addEventListener("change",e=>loadDecoration(e.target.files[0],"flower",1));
$("flower3Png").addEventListener("change",e=>loadDecoration(e.target.files[0],"flower",2));
$("flower4Png").addEventListener("change",e=>loadDecoration(e.target.files[0],"flower",3));
function update(e){const el=e?.target;if(el&&["titleSize","bodySize","quoteSize"].includes(el.id)&&Number(el.value)>=Number(el.max)*.9){el.max=String(Math.max(Number(el.max)*2,Number(el.value)+100))}render(e?.type==="input")}
ids.forEach(id=>{const el=$(id);if(el){el.addEventListener("input",update);el.addEventListener("change",update)}});
function showGallery(){
 const box=$("backgroundGallery");if(!box)return;box.replaceChildren();
 $("backgroundCount").textContent=backgroundFiles.length?backgroundFiles.length+" 张图片":"尚未选择图片";
 if(!backgroundFiles.length){const empty=document.createElement("div");empty.className="gallery-empty";empty.textContent="选择单张图片或整个文件夹，图片缩略图将在这里显示。";box.appendChild(empty);return}
 backgroundFiles.forEach((entry,index)=>{
  const b=document.createElement("button");b.type="button";b.className="gallery-thumb"+(entry===activeBackgroundFile?" active":"");b.title=entry.file.name;b.setAttribute("aria-label","选择背景 "+entry.file.name);
  const img=document.createElement("img");img.alt="";img.loading="lazy";img.decoding="async";img.src=entry.url;
  img.addEventListener("error",()=>{img.removeAttribute("src");img.alt="缩略图不可用";img.classList.add("thumbnail-error")},{once:true});
  const name=document.createElement("span");name.textContent=entry.file.name;b.append(img,name);b.addEventListener("click",()=>selectBackground(index));box.appendChild(b);
 });
}
let activeBackgroundFile=null;
function selectBackground(index){
 const entry=backgroundFiles[index];if(!entry)return;activeBackgroundFile=entry;showGallery();
 const token=++backgroundLoadToken,img=new Image();img.decoding="async";
 img.onload=()=>{if(token!==backgroundLoadToken)return;backgroundImage=img;backgroundPreviewImage=makePreviewAsset(img,1800);syncCanvasSize();$("bgZoom").value=100;$("bgX").value=50;$("bgY").value=50;render();showGallery()};
 img.onerror=()=>{if(token!==backgroundLoadToken)return;activeBackgroundFile=null;showGallery();alert("无法读取图片："+entry.file.name)};
 img.src=entry.url;
}
function isImageFile(file){return (file.type||"").toLowerCase().startsWith("image/")||/\.(png|jpe?g|gif|webp|bmp|avif|svg)$/i.test(file.name||"")}
function setBackgroundFiles(fileList){
 const files=Array.from(fileList||[]).filter(isImageFile).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:"base"}));
 const next=files.map(file=>({file,url:URL.createObjectURL(file)}));
 const previous=backgroundFiles;backgroundFiles=next;activeBackgroundFile=null;backgroundLoadToken++;backgroundImage=null;
 showGallery();render();
 previous.forEach(entry=>URL.revokeObjectURL(entry.url));
 if(backgroundFiles.length)selectBackground(0);
 else if(fileList&&fileList.length)alert("所选文件夹中没有可识别的图片文件。");
}
$("background").addEventListener("change",e=>{if(e.target.files&&e.target.files.length)setBackgroundFiles(e.target.files);e.target.value=""});
$("backgroundFolder").addEventListener("change",e=>{if(e.target.files&&e.target.files.length)setBackgroundFiles(e.target.files);e.target.value=""});
canvas.addEventListener("pointerdown",e=>{if(!backgroundImage||num("bgZoom")<=100)return;dragState={x:e.clientX,y:e.clientY,bx:num("bgX"),by:num("bgY")};canvas.setPointerCapture(e.pointerId);canvas.style.cursor="grabbing"});
canvas.addEventListener("pointermove",e=>{if(!dragState||!backgroundImage)return;const rect=canvas.getBoundingClientRect(),im=backgroundImage,scale=Math.max(canvas.width/im.width,canvas.height/im.height)*(num("bgZoom")/100),w=im.width*scale,h=im.height*scale;const dx=(e.clientX-dragState.x)*canvas.width/rect.width,dy=(e.clientY-dragState.y)*canvas.height/rect.height;$("bgX").value=Math.max(0,Math.min(100,dragState.bx-dx/Math.max(1,w-canvas.width)*100));$("bgY").value=Math.max(0,Math.min(100,dragState.by-dy/Math.max(1,h-canvas.height)*100));render()});
function endDrag(){dragState=null;canvas.style.cursor=backgroundImage&&num("bgZoom")>100?"grab":"default"}
canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",endDrag);
$("clearBg").addEventListener("click",()=>{$("background").value="";$("backgroundFolder").value="";backgroundFiles.forEach(x=>URL.revokeObjectURL(x.url));backgroundFiles=[];activeBackgroundFile=null;backgroundImage=null;backgroundPreviewImage=null;syncCanvasSize();showGallery();render()});
$("reset").addEventListener("click",()=>{Object.entries(defaults).forEach(([k,v])=>{if($(k)&&$(k).type!=="file"){if($(k).type==="checkbox")$(k).checked=!!v;else $(k).value=v}});$("background").value="";$("backgroundFolder").value="";backgroundFiles.forEach(x=>URL.revokeObjectURL(x.url));backgroundFiles=[];activeBackgroundFile=null;backgroundImage=null;backgroundPreviewImage=null;syncCanvasSize();frameImage=null;framePreviewImage=null;flowerImages=[null,null,null,null];flowerPreviewImages=[null,null,null,null];$("framePng").value="";for(let i=1;i<=4;i++)$("flower"+i+"Png").value="";showGallery();render()});
$("canvasSize").addEventListener("change",()=>{syncCanvasSize();render()});
$("previewAutoFit").addEventListener("change",e=>{$("canvasWrap")?.classList.toggle("fit-mode",e.target.checked);});
$("targetSize").addEventListener("change",updateExportStats);
$("exportQuality").addEventListener("change",updateExportStats);
$("export").addEventListener("click",async()=>{
 if(pendingRenderFrame){cancelAnimationFrame(pendingRenderFrame);pendingRenderFrame=0}
 renderNow(false,true);
 const mode=$("exportQuality").value,target=Number($("targetSize").value)||1048576,baseW=canvas.width,baseH=canvas.height;
 const makeBlob=(w,h)=>new Promise(resolve=>{const out=document.createElement("canvas");out.width=w;out.height=h;const c=out.getContext("2d");c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(canvas,0,0,w,h);out.toBlob(resolve,"image/png")});
 let w=baseW,h=baseH,blob=await makeBlob(w,h);
 if(mode==="compressed"){
   while(blob&&blob.size>target&&Math.min(w,h)>320){
     const ratio=Math.max(.72,Math.min(.94,Math.sqrt(target/blob.size)*.96));
     const nextW=Math.max(320,Math.floor(w*ratio)),nextH=Math.max(320,Math.floor(h*ratio));
     if(nextW===w&&nextH===h)break;
     w=nextW;h=nextH;blob=await makeBlob(w,h);
   }
 }
 if(!blob){alert("导出失败：浏览器无法生成 PNG。");render(true);return}
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="课件卡片-"+w+"x"+h+(mode==="compressed"?"-目标"+formatBytes(target):"-高清")+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
 const actual=formatBytes(blob.size),result="导出完成：实际尺寸 "+w+" × "+h+" px，文件大小 "+actual+"。";
 if(mode==="compressed"&&blob.size>target)alert(result+"受 PNG 内容复杂度和最低分辨率限制，未能达到所选目标。");
 else alert(result);
 render(true);scheduleExportStats();
});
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