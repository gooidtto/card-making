import os, tkinter as tk
import sys
from tkinter import ttk, filedialog, colorchooser, messagebox, font as tkfont
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageTk

W,H=1920,1080
THEMES={
"清爽浅色":("#F6F8F7","#202724","#505A54","#87918A","#DCE2DD"),
"暖调纸感":("#F3EEE4","#352F28","#62594E","#918477","#DED4C6"),
"深色典雅":("#202925","#F4F2EB","#D5DDD6","#AAB8AD","#526057"),
"柔和鼠尾草":("#E9EEE8","#26372D","#526458","#829187","#CBD6CC")}
EXTS={".jpg",".jpeg",".png",".webp",".bmp",".tif",".tiff"}

def font_for(name,size,bold=False):
    candidates=[]
    if os.name=="nt":
        try:
            import winreg
            keys=[
                (winreg.HKEY_LOCAL_MACHINE,r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts"),
                (winreg.HKEY_LOCAL_MACHINE,r"SOFTWARE\WOW6432Node\Microsoft\Windows NT\CurrentVersion\Fonts"),
            ]
            wanted=name.casefold()
            for hive,keypath in keys:
                try:
                    with winreg.OpenKey(hive,keypath) as key:
                        for i in range(winreg.QueryInfoKey(key)[1]):
                            label,path,_=winreg.EnumValue(key,i)
                            if wanted in label.casefold() and ("bold" in label.casefold())==bool(bold):
                                candidates.append(path if os.path.isabs(path) else os.path.join(os.environ.get("WINDIR","C:\\Windows"),"Fonts",path))
                except OSError:
                    pass
        except Exception:
            pass
    candidates += [name,"msyhbd.ttc" if bold else "msyh.ttc","simhei.ttf","simsun.ttc","arial.ttf"]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate,size)
        except Exception:
            pass
    return ImageFont.load_default()

def wrap(draw,text,font,width):
    lines=[]
    for para in str(text).splitlines() or [""]:
        line=""
        for ch in para:
            if not line or draw.textbbox((0,0),line+ch,font=font)[2]<=width:line+=ch
            else:lines.append(line);line=ch
        lines.append(line)
    return lines

def render(s,size=(W,H),bgfile=""):
    w,h=size;sx=w/W;sy=h/H
    bg,titlec,bodyc,quotec,rulec=THEMES[s["theme"]]
    im=Image.new("RGB",size,bg)
    if bgfile and Path(bgfile).is_file():
        with Image.open(bgfile) as src:photo=ImageOps.fit(src.convert("RGB"),size,method=Image.Resampling.LANCZOS)
        factor=float(s["scale"])/100
        nw,nh=max(1,int(w*factor)),max(1,int(h*factor))
        photo=photo.resize((nw,nh),Image.Resampling.LANCZOS)
        if nw>=w and nh>=h:
            photo=photo.crop(((nw-w)//2,(nh-h)//2,(nw+w)//2,(nh+h)//2))
        else:
            layer=im.copy()
            layer.paste(photo,((w-nw)//2,(h-nh)//2))
            photo=layer
        if float(s["blur"]):photo=photo.filter(ImageFilter.GaussianBlur(float(s["blur"])*sx))
        im=Image.blend(photo,im,.84)
    d=ImageDraw.Draw(im);center=w//2;margin=int(140*sx)
    tf=font_for(s["title_font"],int(s["title_size"]*sy),s["bold"]);bf=font_for(s["body_font"],int(s["body_size"]*sy));qf=font_for(s["quote_font"],int(s["quote_size"]*sy))
    y=int(105*sy);tl=wrap(d,s["title"],tf,w-2*margin)
    for line in tl:
        box=d.textbbox((0,0),line,font=tf);d.text((center-(box[2]-box[0])/2-box[0],y),line,font=tf,fill=s["title_color"]);y+=int(s["title_size"]*1.28*sy)
    bl=wrap(d,s["body"],bf,w-2*margin);lineh=int(s["body_size"]*1.68*sy);bodyh=len(bl)*lineh
    top=max(int(285*sy),y+int(80*sy));bottom=int(810*sy);y=top+max(0,(bottom-top-bodyh)//2)
    for i,line in enumerate(bl):
        box=d.textbbox((0,0),line,font=bf);x=center-(box[2]-box[0])/2-box[0]
        if i==0:x+=int(s["body_size"]*sy)
        d.text((x,y),line,font=bf,fill=s["body_color"]);y+=lineh
    ry=int(875*sy);d.line((margin,ry,w-margin,ry),fill=s["rule_color"],width=max(1,int(2*sy)))
    ql=wrap(d,s["quote"],qf,w-2*margin);qh=int(s["quote_size"]*1.45*sy);y=int(925*sy)-qh*(len(ql)-1)
    for line in ql:
        box=d.textbbox((0,0),line,font=qf);d.text((w-margin-(box[2]-box[0])-box[0],y),line,font=qf,fill=s["quote_color"]);y+=qh
    return im

class App:
 def __init__(self,root):
    self.root=root;root.title("课件卡片生成器 · 桌面版");root.geometry("1400x900");root.minsize(1050,700)
    self.bgfile="";self.photo=None
    self.v={k:tk.StringVar() for k in ["title","quote","theme","title_font","body_font","quote_font","title_color","body_color","quote_color","rule_color"]}
    self.v["title"].set("把复杂的知识，讲得简单而清晰");self.v["quote"].set("—— 知识卡片设计笔记");self.v["theme"].set("清爽浅色")
    self.v["title_color"].set("#202724");self.v["body_color"].set("#505A54");self.v["quote_color"].set("#87918A");self.v["rule_color"].set("#DCE2DD")
    self.n={k:tk.IntVar(value=x) for k,x in [("title_size",76),("body_size",46),("quote_size",32),("scale",100)]};self.blur=tk.DoubleVar(value=0);self.bold=tk.BooleanVar(value=True)
    self.folder=tk.StringVar(value=str(Path.cwd()/"backgrounds"))
    self.make_ui();self.load_fonts();self.scan()
    for var in list(self.v.values())+list(self.n.values())+[self.blur,self.bold]:var.trace_add("write",lambda *_:self.preview())
    self.preview()
 def make_ui(self):
    top=ttk.Frame(self.root,padding=12);top.pack(fill="x")
    ttk.Label(top,text="课件卡片生成器",font=("Microsoft YaHei UI",18,"bold")).pack(side="left")
    ttk.Button(top,text="恢复示例",command=self.reset).pack(side="right",padx=3)
    ttk.Button(top,text="导出 1280×720",command=lambda:self.export((1280,720))).pack(side="right",padx=3)
    ttk.Button(top,text="导出 1920×1080",command=lambda:self.export((1920,1080))).pack(side="right",padx=3)
    pan=ttk.Panedwindow(self.root,orient="horizontal");pan.pack(fill="both",expand=True,padx=12,pady=8)
    lf=ttk.Frame(pan,width=380);rf=ttk.Frame(pan);pan.add(lf,weight=0);pan.add(rf,weight=1)
    cv=tk.Canvas(lf,width=365,highlightthickness=0);sb=ttk.Scrollbar(lf,orient="vertical",command=cv.yview);self.form=ttk.Frame(cv,padding=12)
    self.form.bind("<Configure>",lambda e:cv.configure(scrollregion=cv.bbox("all")));cv.create_window((0,0),window=self.form,anchor="nw",width=350);cv.configure(yscrollcommand=sb.set);cv.pack(side="left",fill="both",expand=True);sb.pack(side="right",fill="y")
    self.section("内容编辑")
    self.entry("标题",self.v["title"])
    ttk.Label(self.form,text="正文（首行自动缩进两字符）").pack(anchor="w",pady=(8,2))
    self.body=tk.Text(self.form,height=6,wrap="word",font=("Microsoft YaHei UI",10));self.body.pack(fill="x");self.body.insert("1.0","好的知识卡片，不是堆砌信息，而是提炼重点。通过清晰的层级、舒适的留白和恰当的视觉节奏，让读者快速理解核心观点，并留下深刻印象。")
    self.body.bind("<KeyRelease>",lambda e:self.preview())
    self.entry("出处 / 作者",self.v["quote"])
    self.section("字体与字号")
    for label,key in [("标题字体","title_font"),("正文字体","body_font"),("出处字体","quote_font")]:
        ttk.Label(self.form,text=label).pack(anchor="w");ttk.Combobox(self.form,textvariable=self.v[key],state="readonly").pack(fill="x",pady=2)
    for label,key,a,b in [("标题字号","title_size",48,112),("正文字号","body_size",28,68),("出处字号","quote_size",20,44)]:
        ttk.Label(self.form,text=label).pack(anchor="w",pady=(5,0));ttk.Scale(self.form,from_=a,to=b,variable=self.n[key]).pack(fill="x")
    ttk.Checkbutton(self.form,text="标题加粗",variable=self.bold).pack(anchor="w")
    self.section("主题与颜色")
    ttk.Combobox(self.form,textvariable=self.v["theme"],values=list(THEMES),state="readonly").pack(fill="x")
    for label,key in [("标题","title_color"),("正文","body_color"),("出处","quote_color"),("分隔线","rule_color")]:
        row=ttk.Frame(self.form);row.pack(fill="x",pady=2);ttk.Label(row,text=label).pack(side="left");ttk.Label(row,textvariable=self.v[key]).pack(side="right");ttk.Button(row,text="选色",command=lambda k=key:self.color(k)).pack(side="right")
    self.section("背景图片（扫描文件夹及子目录）")
    row=ttk.Frame(self.form);row.pack(fill="x");ttk.Entry(row,textvariable=self.folder).pack(side="left",fill="x",expand=True);ttk.Button(row,text="浏览",command=self.browse).pack(side="left")
    ttk.Button(self.form,text="扫描图片文件夹",command=self.scan).pack(anchor="w",pady=3)
    self.list= tk.Listbox(self.form,height=5);self.list.pack(fill="x");self.list.bind("<<ListboxSelect>>",self.pick)
    self.thumb=ttk.Label(self.form,text="缩略图预览");self.thumb.pack(pady=5)
    for label,var,a,b in [("背景缩放 (%)",self.n["scale"],50,180),("背景虚化",self.blur,0,30)]:
        ttk.Label(self.form,text=label).pack(anchor="w");ttk.Scale(self.form,from_=a,to=b,variable=var).pack(fill="x")
    ttk.Button(self.form,text="清除背景图",command=lambda:self.setbg("")).pack(anchor="w",pady=4)
    ttk.Label(rf,text="实时预览 · 16:9 · 1920×1080",font=("Microsoft YaHei UI",12,"bold")).pack(anchor="w",pady=8)
    self.preview_label=ttk.Label(rf);self.preview_label.pack(fill="both",expand=True)
    self.status=ttk.Label(rf,text="就绪");self.status.pack(anchor="w",pady=8)
 def section(self,t):ttk.Label(self.form,text=t,font=("Microsoft YaHei UI",10,"bold")).pack(anchor="w",pady=(14,5))
 def entry(self,label,var):ttk.Label(self.form,text=label).pack(anchor="w");ttk.Entry(self.form,textvariable=var).pack(fill="x",pady=2)
 def load_fonts(self):
    fs=sorted(tkfont.families(self.root),key=str.casefold);fs=fs or ["Arial"]
    preferred=next((x for x in fs if x.lower() in ("microsoft yahei","microsoft yahei ui","微软雅黑")),fs[0])
    for k in ("title_font","body_font","quote_font"):self.v[k].set(preferred)
    for widget in self.form.winfo_children():
        if isinstance(widget,ttk.Combobox) and str(widget.cget("textvariable")) in [str(self.v[k]) for k in ("title_font","body_font","quote_font")]:widget.configure(values=fs)
 def settings(self):
    return {k:v.get() for k,v in self.v.items()}|{k:v.get() for k,v in self.n.items()}|{"blur":self.blur.get(),"body":self.body.get("1.0","end-1c"),"bold":self.bold.get()}
 def preview(self):
    if not hasattr(self,"preview_label"):return
    try:
        im=render(self.settings(),(960,540),self.bgfile);self.photo=ImageTk.PhotoImage(im);self.preview_label.configure(image=self.photo);self.status.configure(text="实时预览已更新")
    except Exception as e:self.status.configure(text=str(e))
 def color(self,key):
    c=colorchooser.askcolor(self.v[key].get(),parent=self.root)[1]
    if c:self.v[key].set(c.upper())
 def browse(self):
    d=filedialog.askdirectory(parent=self.root)
    if d:self.folder.set(d);self.scan()
 def scan(self):
    p=Path(self.folder.get()).expanduser();self.files=sorted([x for x in p.rglob("*") if x.is_file() and x.suffix.lower() in EXTS],key=lambda x:x.name.lower()) if p.is_dir() else []
    self.list.delete(0,"end")
    for x in self.files:self.list.insert("end",str(x.relative_to(p)))
    self.status.configure(text=f"扫描到 {len(self.files)} 张图片")
 def pick(self,event=None):
    sel=self.list.curselection()
    if sel:
        p=self.files[sel[0]];self.setbg(str(p))
        with Image.open(p) as im:im.thumbnail((260,130));self.thumbphoto=ImageTk.PhotoImage(im.copy())
        self.thumb.configure(image=self.thumbphoto,text="")
 def setbg(self,p):self.bgfile=p;self.preview()
 def reset(self):
    self.v["title"].set("把复杂的知识，讲得简单而清晰");self.v["quote"].set("—— 知识卡片设计笔记");self.v["theme"].set("清爽浅色")
    self.body.delete("1.0","end");self.body.insert("1.0","好的知识卡片，不是堆砌信息，而是提炼重点。通过清晰的层级、舒适的留白和恰当的视觉节奏，让读者快速理解核心观点，并留下深刻印象。")
    for k,x in [("title_size",76),("body_size",46),("quote_size",32),("scale",100)]:self.n[k].set(x)
    self.blur.set(0);self.setbg("")
    for k,x in [("title_color","#202724"),("body_color","#505A54"),("quote_color","#87918A"),("rule_color","#DCE2DD")]:self.v[k].set(x)
 def export(self,size):
    try:
        im=render(self.settings(),size,self.bgfile)
        p=filedialog.asksaveasfilename(parent=self.root,defaultextension=".png",initialfile=f"课件卡片_{size[0]}x{size[1]}.png",filetypes=[("PNG","*.png")])
        if p:
            im.save(p,"PNG",optimize=True,compress_level=9);mb=os.path.getsize(p)/1048576
            self.status.configure(text=f"导出完成：{mb:.2f} MB");messagebox.showinfo("导出成功",f"已保存：{p}\n文件大小：{mb:.2f} MB",parent=self.root)
    except Exception as e:messagebox.showerror("导出失败",str(e),parent=self.root)

if __name__=="__main__":
 root=tk.Tk();App(root);root.mainloop()
