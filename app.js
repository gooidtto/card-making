const $=id=>document.getElementById(id),canvas=$("preview"),ctx=canvas.getContext("2d");let backgroundImage=null;
const defaults={title:"把复杂的知识，讲得简单而清晰",body:"好的知识卡片，不是堆砌信息，而是提炼重点。通过清晰的层级、舒适的留白和恰当的视觉节奏，让读者快速理解核心观点，并留下深刻印象。\n\n每个段落首行缩进两个汉字，后续行保持左对齐，让版面更规整易读。",quote:"—— 知识卡片设计笔记",theme:"paper",overlay:68,blur:12,frost:72,waves:true,titleColor:"#202724",titleSize:76,titleX:140,titleY:115,titleW:1640,titleH:220,titleAlign:"center",bodyColor:"#505a54",bodySize:46,bodyX:170,bodyY:360,bodyW:1580,bodyH:470,lineGap:17,quoteColor:"#87918a",quoteSize:32,quoteX:140,quoteY:900,quoteW:1640,quoteH:100,quoteAlign:"right"};
const themes={paper:{bg:"#f6f8f7",surface:"#ffffff"},warm:{bg:"#f3eee4",surface:"#fffaf1"},dark:{bg:"#202925",surface:"#344039"},sage:{bg:"#e9eee8",surface:"#f7faf6"},ocean:{bg:"#e8eff2",surface:"#f5fafc"}};
const ids=Object.keys(defaults);
function val(id){return $(id).type==="checkbox"?$(id).checked:$(id).value}
function num(id){return Math.max(0,Number($(id).value)||0)}
function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.closePath()}
function fitLines(text,font,maxWidth,indent=0){ctx.font=font;const result=[];String(text||"").split("\n").forEach((para,index)=>{if(index>0)result.push({blank:true});let line="",first=true;for(const ch of para){const limit=maxWidth-(first?indent:0);if(!line||ctx.measureText(line+ch).width<=limit)line+=ch;else{result.push({text:line,first});line=ch;first=false}}if(line||!para)result.push({text:line,first})});return result}
function drawTextBlock(text,box,font,color,align,lineHeight,indent=0){ctx.save();ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();ctx.font=font;ctx.fillStyle=color;ctx.textBaseline="top";let y=box.y;const lines=fitLines(text,font,box.w,indent);for(const item of lines){if(item.blank){y+=lineHeight*.55;continue}if(y+lineHeight>box.y+box.h)break;let x=box.x;if(align==="center")x=box.x+box.w/2;else if(align==="right")x=box.x+box.w;else if(item.first)x+=indent;ctx.textAlign=align;ctx.fillText(item.text,x,y);y+=lineHeight}ctx.restore();return y}
function drawWaves(){ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle="#ffffff";ctx.lineWidth=5;for(let n=0;n<5;n++){ctx.beginPath();for(let x=-40;x<=1960;x+=12){const y=180+n*165+Math.sin(x/145+n*.8)*28+Math.sin(x/63+n)*8;if(x===-40)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}ctx.restore()}
function render(){const theme=themes[val("theme")]||themes.paper,bg=theme.bg;ctx.clearRect(0,0,1920,1080);ctx.fillStyle=bg;ctx.fillRect(0,0,1920,1080);
if(backgroundImage){const im=backgroundImage,scale=Math.max(1920/im.width,1080/im.height),w=im.width*scale,h=im.height*scale;const blur=num("blur");ctx.save();ctx.filter=blur?"blur("+blur+"px)":"none";ctx.globalAlpha=1;ctx.drawImage(im,(1920-w)/2,(1080-h)/2,w,h);ctx.restore()}
const overlay=num("overlay")/100;ctx.fillStyle=bg;ctx.globalAlpha=overlay;ctx.fillRect(0,0,1920,1080);ctx.globalAlpha=1;
// Frosted glass card: the canvas is already blurred behind a translucent themed surface.
const frost=num("frost")/100;ctx.save();roundRect(ctx,70,55,1780,970,34);ctx.fillStyle=theme.surface;ctx.globalAlpha=.12+frost*.58;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle="rgba(255,255,255,"+(.12+frost*.48)+")";ctx.lineWidth=3;ctx.stroke();ctx.restore();
if(val("waves"))drawWaves();
const titleFont='700 '+num("titleSize")+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif',bodyFont='400 '+num("bodySize")+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif',quoteFont='400 '+num("quoteSize")+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
drawTextBlock(val("title"),{x:num("titleX"),y:num("titleY"),w:num("titleW"),h:num("titleH")},titleFont,val("titleColor"),val("titleAlign"),Math.round(num("titleSize")*1.3));
drawTextBlock(val("body"),{x:num("bodyX"),y:num("bodyY"),w:num("bodyW"),h:num("bodyH")},bodyFont,val("bodyColor"),"left",Math.round(num("bodySize")*num("lineGap")/10),num("bodySize")*2);
drawTextBlock(val("quote"),{x:num("quoteX"),y:num("quoteY"),w:num("quoteW"),h:num("quoteH")},quoteFont,val("quoteColor"),val("quoteAlign"),Math.round(num("quoteSize")*1.5));
["titleSize","bodySize","quoteSize","overlay","blur","frost","lineGap"].forEach(id=>{const o=$(id+"Out");if(o)o.value=id==="overlay"||id==="frost"?val(id)+"%":id==="lineGap"?(num(id)/10).toFixed(1):val(id)});
}
function update(){render()}
ids.forEach(id=>{const el=$(id);if(!el)return;el.addEventListener("input",update);el.addEventListener("change",update)});
$("background").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{backgroundImage=img;render();URL.revokeObjectURL(url)};img.onerror=()=>{alert("无法读取图片");URL.revokeObjectURL(url)};img.src=url});
$("clearBg").addEventListener("click",()=>{$("background").value="";backgroundImage=null;render()});
$("reset").addEventListener("click",()=>{Object.entries(defaults).forEach(([k,v])=>{if($(k))$(k).value=v});$("waves").checked=true;$("background").value="";backgroundImage=null;render()});
$("export").addEventListener("click",()=>canvas.toBlob(blob=>{if(!blob){alert("导出失败");return}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="课件卡片-1920x1080.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},"image/png"));
function download(text,name,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$("saveJson").addEventListener("click",()=>{const data={};ids.forEach(id=>data[id]=val(id));download(JSON.stringify(data,null,2),"card-project.json","application/json")});
$("loadJson").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());ids.forEach(k=>{if(d[k]!==undefined&&$(k)){if($(k).type==="checkbox")$(k).checked=!!d[k];else $(k).value=d[k]}});render()}catch(err){alert("项目 JSON 格式无效")}e.target.value=""});
render();