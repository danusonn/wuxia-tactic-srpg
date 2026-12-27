import os, re, base64

INPUT_HTML = "SRPG Tower.html"
OUT_DIR = "assets/sprites"
os.makedirs(OUT_DIR, exist_ok=True)

with open(INPUT_HTML, "r", encoding="utf-8") as f:
    content = f.read()

pattern = re.compile(r"data:image/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)")
count = 0

def replacer(match):
    global count
    ext = match.group(1)
    b64_data = match.group(2)
    filename = f"sprite_{count:03d}.{ext}"
    with open(os.path.join(OUT_DIR, filename), "wb") as img_file:
        img_file.write(base64.b64decode(b64_data))
    count += 1
    return f"assets/sprites/{filename}"

new_content = pattern.sub(replacer, content)
with open("SRPG_Tower_extracted.html", "w", encoding="utf-8") as f:
    f.write(new_content)
print(f"Extracted {count} images to {OUT_DIR}")
