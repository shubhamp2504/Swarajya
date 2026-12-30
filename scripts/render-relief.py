"""Render the atlas's offline relief plate from public Terrarium elevation tiles.

Requires Pillow, NumPy, SciPy. Rebuild only when changing the cartography.
"""
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt

out = Path(__file__).resolve().parents[1] / "public" / "terrain"
out.mkdir(parents=True, exist_ok=True)
z, xmin, xmax, ymin, ymax = 8, 176, 184, 111, 119
height = np.zeros(((ymax-ymin)*256, (xmax-xmin)*256), np.float32)


def tile(pos):
    x, y = pos
    url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
    with urlopen(url, timeout=60) as response:
        raw = response.read()
    rgb = np.asarray(Image.open(BytesIO(raw)).convert("RGB"), np.float32)
    return x, y, rgb[..., 0]*256+rgb[..., 1]+rgb[..., 2]/256-32768


with ThreadPoolExecutor(max_workers=8) as pool:
    for x, y, h in pool.map(tile, ((x,y) for x in range(xmin,xmax) for y in range(ymin,ymax))):
        i, j = (y-ymin)*256, (x-xmin)*256
        height[i:i+256, j:j+256] = h

land = height > 0
dy, dx = np.gradient(height)
smooth = gaussian_filter(height, 4)
sy, sx = np.gradient(smooth)
light = np.clip((dx*.78+dy*.95)/62+(sx+sy)/80, -1, 1)
palette = [[59,79,56],[95,113,70],[143,148,91],[169,157,99],
           [185,165,110],[201,182,130],[225,209,159]]
stops = [0,100,300,520,720,1000,1500]
rgb = np.stack([np.interp(height,stops,np.array(palette)[:,k]) for k in range(3)],-1)
rgb += light[...,None]*np.array([63,59,46])
contours = np.maximum(0, 1-abs((height+30)%60-30)/5)
rgb -= contours[...,None]*9
coast = distance_transform_edt(~land)
near = np.exp(-coast/35)
sea = np.array([15,56,61])+near[...,None]*[21,30,25]
sea += (np.exp(-coast/75)*np.maximum(0,1-abs((coast+5)%10-5)/1.1))[...,None]*[19,19,14]
noise = np.random.default_rng(15).normal(0,1.7,height.shape)
image = np.where(land[...,None], rgb, sea)+noise[...,None]
Image.fromarray(np.uint8(np.clip(image,0,255))).save(out/"konkan.webp", quality=91,method=6)
# An overlapping local DEM tile pyramid supplies continuous terrain without a CDN.
for zz in range(5,9):
    factor = 2**(8-zz)
    for x in range(xmin//factor, (xmax-1)//factor+1):
        for y in range(ymin//factor, (ymax-1)//factor+1):
            left, top=(x*factor-xmin)*256,(y*factor-ymin)*256
            gx=np.clip(np.arange(left,left+256*factor,factor),0,height.shape[1]-1)
            gy=np.clip(np.arange(top,top+256*factor,factor),0,height.shape[0]-1)
            val=np.maximum(height[np.ix_(gy,gx)],0)+32768
            img=np.uint8(np.stack([val//256,val%256,(val%1)*256],-1))
            path=out/str(zz)/str(x)
            path.mkdir(parents=True,exist_ok=True)
            Image.fromarray(img).save(path/f"{y}.png",optimize=True)
print("Rendered offline Konkan plate and regional elevation pyramid.")
