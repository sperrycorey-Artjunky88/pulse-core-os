from PIL import Image, ImageDraw
import os
os.makedirs("icons", exist_ok=True)
def icon(n, path):
    S = n*4
    img = Image.new("RGB", (S,S))
    px = img.load()
    c1=(124,156,255); c2=(181,140,255); c3=(255,143,203)
    for y in range(S):
        for x in range(S):
            t=(x+y)/(2*S)
            if t<0.5:
                u=t/0.5; c=tuple(int(c1[i]+(c2[i]-c1[i])*u) for i in range(3))
            else:
                u=(t-0.5)/0.5; c=tuple(int(c2[i]+(c3[i]-c2[i])*u) for i in range(3))
            px[x,y]=c
    d=ImageDraw.Draw(img)
    pts=[(0.12,0.52),(0.28,0.52),(0.37,0.30),(0.52,0.72),(0.62,0.46),(0.88,0.46)]
    P=[(x*S,y*S) for x,y in pts]
    w=int(S*0.065)
    d.line(P, fill=(255,255,255), width=w, joint="curve")
    for (x,y) in [P[0],P[-1]]:
        d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2], fill=(255,255,255))
    img.resize((n,n), Image.LANCZOS).save(path, optimize=True)
icon(192,"icons/icon-192.png"); icon(192,"icons/pulse-192.png"); icon(512,"icons/icon-512.png"); icon(180,"icons/apple-touch-icon.png")
print("icons generated")
