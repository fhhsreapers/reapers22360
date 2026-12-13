import sys,json
from PIL import Image,ImageDraw,ImageFilter
def bg(w,h):
    # dark stage with soft centre light, like the film
    im=Image.new('RGB',(w,h),(5,5,6));g=Image.new('L',(w,h),0);d=ImageDraw.Draw(g)
    d.ellipse((w*.12,h*.08,w*.88,h*.92),fill=255);g=g.filter(ImageFilter.GaussianBlur(w*.12))
    light=Image.new('RGB',(w,h),(34,35,40));return Image.composite(light,im,g)
def go(src,dst,W,H,margin=.07,pts=None):
    im=Image.open(src);a=im.split()[3].point(lambda v:255 if v>8 else 0);x0,y0,x1,y1=a.getbbox()
    cw,ch=x1-x0,y1-y0;s=min(W*(1-2*margin)/cw,H*(1-2*margin)/ch)
    crop=im.crop((x0,y0,x1,y1)).resize((round(cw*s),round(ch*s)),Image.LANCZOS)
    ox,oy=(W-crop.width)//2,(H-crop.height)//2
    out=bg(W,H);out.paste(crop,(ox,oy),crop);out.save(dst,quality=88,optimize=True,progressive=True)
    res={}
    for k,(px,py) in (pts or {}).items():
        X=(px/100*im.width-x0)*s+ox;Y=(py/100*im.height-y0)*s+oy;res[k]=[round(X/W*100,1),round(Y/H*100,1)]
    return res
if __name__=='__main__':
    print(go(sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),pts=json.loads(sys.argv[5]) if len(sys.argv)>5 else None))
