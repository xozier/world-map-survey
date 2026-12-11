"""Fonts for the figure scripts: DejaVu from the system if present, else the copy bundled with matplotlib."""
import os
from PIL import ImageFont
def font(size,bold=False):
    name='DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    paths=['/usr/share/fonts/truetype/dejavu/'+name]
    try:
        import matplotlib;paths.append(os.path.join(matplotlib.get_data_path(),'fonts','ttf',name))
    except ImportError: pass
    for p in paths:
        if os.path.exists(p): return ImageFont.truetype(p,size)
    return ImageFont.load_default()
