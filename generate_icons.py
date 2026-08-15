import os
from PIL import Image, ImageDraw

def create_icon(size):
    # Create an image with transparent background
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Scale dimensions based on icon size
    scale = size / 128.0
    
    # Draw background rounded rectangle (smooth card)
    padding = 6 * scale
    bg_box = [padding, padding, size - padding, size - padding]
    corner_radius = 24 * scale
    
    # Draw a gradient-like background by layered rounded rectangles (semi-simulated gradient)
    # Start with a glowing outer border
    draw.rounded_rectangle(
        [padding - 1 * scale, padding - 1 * scale, size - padding + 1 * scale, size - padding + 1 * scale],
        radius=corner_radius + 2 * scale,
        fill=(99, 102, 241, 255) # Indigo
    )
    
    # Main dark body
    draw.rounded_rectangle(
        bg_box,
        radius=corner_radius,
        fill=(15, 23, 42, 255) # Slate 900
    )
    
    # Draw a camera body
    # Center coordinates
    cx, cy = size / 2, size / 2
    
    # Draw camera base
    camera_w = 64 * scale
    camera_h = 44 * scale
    camera_box = [cx - camera_w/2, cy - camera_h/2 + 6*scale, cx + camera_w/2, cy + camera_h/2 + 6*scale]
    draw.rounded_rectangle(
        camera_box,
        radius=8 * scale,
        fill=(30, 41, 59, 255), # Slate 800
        outline=(99, 102, 241, 255), # Indigo outline
        width=max(1, int(3 * scale))
    )
    
    # Draw camera top (flash/viewfinder hump)
    top_w = 24 * scale
    top_h = 10 * scale
    top_box = [cx - top_w/2, cy - camera_h/2 - top_h + 8*scale, cx + top_w/2, cy - camera_h/2 + 8*scale]
    draw.rounded_rectangle(
        top_box,
        radius=4 * scale,
        fill=(30, 41, 59, 255),
        outline=(99, 102, 241, 255),
        width=max(1, int(3 * scale))
    )
    
    # Draw camera lens (outer circle)
    lens_r1 = 18 * scale
    draw.ellipse(
        [cx - lens_r1, cy + 6*scale - lens_r1, cx + lens_r1, cy + 6*scale + lens_r1],
        fill=(15, 23, 42, 255),
        outline=(6, 182, 212, 255), # Cyan glow
        width=max(1, int(3 * scale))
    )
    
    # Draw camera lens (inner aperture dot)
    lens_r2 = 8 * scale
    draw.ellipse(
        [cx - lens_r2, cy + 6*scale - lens_r2, cx + lens_r2, cy + 6*scale + lens_r2],
        fill=(6, 182, 212, 255) # Cyan solid
    )
    
    # Small flash dot
    flash_r = 3 * scale
    if size >= 48:
        draw.ellipse(
            [cx + 18*scale - flash_r, cy - 8*scale - flash_r, cx + 18*scale + flash_r, cy - 8*scale + flash_r],
            fill=(244, 63, 94, 255) # Rose flash indicator
        )
        
    return img

def main():
    os.makedirs("icons", exist_ok=True)
    for size in [16, 48, 128]:
        img = create_icon(size)
        img.save(f"icons/icon{size}.png")
        print(f"Generated icons/icon{size}.png")

if __name__ == "__main__":
    main()
