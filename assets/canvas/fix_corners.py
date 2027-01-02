"""Redraw the corners of framed window captures (the red "needs you" frame).

    python3 assets/canvas/fix_corners.py landing/media/main.webp ...

In a capture the frame's inner edge at a corner is one pixel too thick and has no smoothing, so a
step shows where the curve meets the straight side. This draws one 10 pt circle arc outside and a
concentric 8 pt one inside, transparent past the corner. Run it on every new capture with a frame;
running it again changes nothing. It edits the files in place and stops if anything but the corners
would change. For 2x captures with a 2 pt frame.
"""
import sys
from PIL import Image
S=8
def cover(x,y,c,r):            # part of pixel (x,y) inside the circle of radius r centred at (c,c); past the centre = inside
    if x>=c or y>=c: return 1.0
    n=0
    for i in range(S):
        for j in range(S):
            dx=c-(x+(i+.5)/S); dy=c-(y+(j+.5)/S)
            n+= dx*dx+dy*dy<=r*r
    return n/S/S
def fix(path,out,R=20,W=4,Z=34):
    src=Image.open(path); im=src.convert('RGBA'); w,h=im.size; p=im.load()
    frame=p[w//2,1][:3]; before=im.copy(); near=lambda a,b,t=40: sum(abs(i-j) for i,j in zip(a[:3],b))<t
    for cx in (0,1):
        for cy in (0,1):
            at=lambda x,y:(w-1-x if cx else x, h-1-y if cy else y)
            bg=p[at(13,13)][:3]
            for y in range(Z):
                for x in range(Z):
                    o=cover(x,y,R,R)
                    inner=0.0 if x<W or y<W else cover(x,y,R,R-W)
                    q=at(x,y); old=p[q]
                    if inner==1.0:
                        # inside the window only leftovers of the thick frame go: 3 px along it, never the ? badge
                        deep=x>=W+3 and y>=W+3 and cover(x,y,R,R-W-3)==1.0
                        if not deep and near(old,frame): p[q]=(*bg,255)
                        continue
                    col=tuple(round(f*(1-inner)+b*inner) for f,b in zip(frame,bg))
                    p[q]=(*col,round(255*o))
    im.save(out,lossless=True,quality=100,method=6,exact=True)
    return before,Image.open(out).convert('RGBA'),frame
if __name__=='__main__':
    for f in sys.argv[1:]:
        src=open(f,'rb').read(); b,a,_=fix(f,f); w,h=a.size; pa,pb=a.load(),b.load()
        if any(pa[x,y]!=pb[x,y] for y in range(h) for x in range(w) if not ((x<34 or x>=w-34) and (y<34 or y>=h-34))):
            open(f,'wb').write(src); sys.exit(f+': something outside the corners changed, file restored')
        print(f,'ok')
