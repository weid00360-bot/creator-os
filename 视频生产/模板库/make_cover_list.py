#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
清单版封面模板(不含本人 · Swiss 编辑风) —— 定于 2026-07-21,对齐 EP2封面预览.png
和照片版 scripts/make_cover.py 并列,是"模板之一"。
范式:奶油点阵底 / 页眉 / 小标 / 上句 / 大标题(可两处宝蓝块反白高亮) / 蓝短线 /
      清单卡(对话气泡标题 + 01-03 条,高亮词蓝) / 底部嘉宾剪影条。

示例:
python3 视频生产/模板库/make_cover_list.py \
  --ep "对话 · 第三期" --sub "EP3 · 验收 · GUIDE" \
  --lead "人人都在做 agent,但——" \
  --title "你的 {agent} / 是不是在 {自嗨}" \
  --listhd "本期 · 一层层测给你看" \
  --list "你的 agent 到底|能不能打|?;能不能过|面试官|那一关?;有没有|能直接抄|的测试方法?" \
  --guest "现美国超级大厂 {AI} 模型工程师|WEI" \
  --out 封面.png
"""
import argparse, re
from PIL import Image, ImageDraw, ImageFont

W, H = 2160, 2880
CREAM=(246,244,238); INK=(24,26,32); IKB=(11,61,145); GREY=(150,150,150); LINE=(210,205,195); DOT=(236,233,225)
HIRA='/System/Library/Fonts/Hiragino Sans GB.ttc'; MENLO='/System/Library/Fonts/Menlo.ttc'
def F(s,b=True): return ImageFont.truetype(HIRA,s,index=2 if b else 0)
def M(s): return ImageFont.truetype(MENLO,s)
MX=150

def draw_mixed(d, x, y, text, size, fill):
    """中英混排:中文走 Hiragino,ASCII 走 Menlo(等宽感)。返回结束 x。"""
    seg=''; is_ascii=None
    for ch in text+'\0':
        a = ch.isascii()
        if is_ascii is None: is_ascii=a
        if ch=='\0' or a!=is_ascii:
            if seg:
                fnt = M(size) if is_ascii else F(size)
                d.text((x,y if is_ascii else y-4),seg,font=fnt,fill=fill); x+=d.textlength(seg,font=fnt)
            seg=ch; is_ascii=a
        else: seg+=ch
    return x

def block(d,x,y,text,font,padx=26,pady=14):
    tw=d.textlength(text,font=font); asc,desc=font.getmetrics(); th=asc+desc
    d.rectangle([x,y,x+tw+padx*2,y+th+pady*2],fill=IKB)
    d.text((x+padx,y+pady),text,font=font,fill=(255,255,255))
    return x+tw+padx*2

def draw_title(d, y, spec, size=150, lh=220):
    """spec 用 {..} 标记宝蓝块;/ 换行。"""
    for line in spec.split('/'):
        x=MX
        for i,part in enumerate(re.split(r'(\{[^}]*\})', line.strip())):
            if not part: continue
            if part.startswith('{'):
                x=block(d,x,y+8,part[1:-1],F(size)); x+=d.textlength(' ',font=F(size))
            else:
                d.text((x,y),part,font=F(size),fill=INK); x+=d.textlength(part,font=F(size))
        y+=lh

def build(a):
    im=Image.new('RGB',(W,H),CREAM); d=ImageDraw.Draw(im)
    for x in range(70,W,46):
        for yy in range(70,H,46): d.ellipse([x-2,yy-2,x+2,yy+2],fill=DOT)
    # 页眉
    epL=a.ep; d.text((MX,150),epL,font=F(46),fill=IKB)
    zh,en='迪迪',' · BUILD IN PUBLIC'; fz,fe=F(46),M(44)
    sx=W-MX-d.textlength(zh,font=fz)-d.textlength(en,font=fe)
    d.text((sx,152),zh,font=fz,fill=(140,140,140)); d.text((sx+d.textlength(zh,font=fz),158),en,font=fe,fill=(140,140,140))
    d.line([(MX,250),(W-MX,250)],fill=LINE,width=2)
    # 小标(· 分段,中英各自字体)
    sx=MX
    for i,seg in enumerate(a.sub.split('·')):
        if i>0:
            d.text((sx,410),' · ',font=M(46),fill=IKB); sx+=d.textlength(' · ',font=M(46))
        sx=draw_mixed(d,sx,410,seg.strip(),46,IKB)
    # 上句
    d.text((MX,510),a.lead,font=F(58),fill=INK)
    # 大标题
    draw_title(d,640,a.title)
    d.line([(MX,1110),(MX+240,1110)],fill=IKB,width=10)
    # 清单卡
    cy=1300
    d.rounded_rectangle([MX,cy,W-MX,cy+680],18,outline=LINE,width=3)
    d.rounded_rectangle([MX+38,cy+44,MX+88,cy+80],10,outline=GREY,width=3)
    d.polygon([(MX+50,cy+78),(MX+50,cy+92),(MX+66,cy+80)],fill=CREAM,outline=GREY)
    d.text((MX+105,cy+44),a.listhd,font=F(44),fill=(110,110,110))
    iy=cy+160
    for i,row in enumerate(a.list.split(';')):
        a_,hl,b_=(row.split('|')+['','',''])[:3]
        d.text((MX+42,iy+6),f'0{i+1}',font=M(44),fill=IKB)
        x=MX+130
        d.text((x,iy),a_,font=F(52),fill=INK); x+=d.textlength(a_,font=F(52))
        d.text((x,iy),hl,font=F(52),fill=IKB); x+=d.textlength(hl,font=F(52))
        d.text((x,iy),b_,font=F(52),fill=INK)
        if i<2: d.line([(MX+42,iy+95),(W-MX-42,iy+95)],fill=(235,231,221),width=2)
        iy+=150
    # 底部嘉宾
    by=2500
    d.line([(MX,by-70),(W-MX,by-70)],fill=LINE,width=2)
    d.ellipse([MX+8,by+18,MX+92,by+102],fill=IKB)
    d.rounded_rectangle([MX-14,by+96,MX+114,by+215],58,fill=IKB)
    gt,gn=(a.guest.split('|')+['',''])[:2]
    d.text((MX+150,by+10),'本 期 嘉 宾   ·   G U E S T',font=F(38),fill=IKB)
    x=MX+150
    for part in re.split(r'(\{[^}]*\})', gt):
        if not part: continue
        if part.startswith('{'):
            d.text((x,by+62),part[1:-1],font=F(60),fill=IKB); x+=d.textlength(part[1:-1],font=F(60))
        else:
            d.text((x,by+62),part,font=F(60),fill=INK); x+=d.textlength(part,font=F(60))
    if gn: block(d,MX+150,by+150,gn,F(52))
    im.save(a.out); print('清单版封面 ->',a.out,f'({W}x{H})')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--ep',default='对话 · 第三期')
    ap.add_argument('--sub',required=True, help='小标,· 分段,如 "EP3 · 验收 · GUIDE"')
    ap.add_argument('--lead',required=True, help='大标题上句')
    ap.add_argument('--title',required=True, help='大标题,{}=宝蓝块高亮,/=换行')
    ap.add_argument('--listhd',default='本期 · 划重点')
    ap.add_argument('--list',required=True, help='三条,每条 前|高亮|后,用 ; 分隔')
    ap.add_argument('--guest',default='现美国超级大厂 {AI} 模型工程师|WEI', help='嘉宾行|嘉宾名({}高亮)')
    ap.add_argument('--out',required=True)
    build(ap.parse_args())
