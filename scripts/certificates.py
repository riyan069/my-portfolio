"""
Certificates pipeline: originals → redacted, web-ready assets.

  assets/certificates/originals/<slug>.pdf   (gitignored: may contain a student ID)
    → public/certificates/<slug>.pdf          redacted PDF served to visitors (pdf.js box + download)
    → public/images/certificates/<slug>-{800,1600}.webp   cards / previews
    → public/images/certificates/<slug>-og.jpg            1200×630 social card
    → src/content/certificate-media.ts        sizes + blur placeholders

Scanned certificates are redacted by painting the student-ID line with the
paper colour sampled around it. Vector PDFs without personal IDs ship as-is.
Needs poppler (pdfimages/pdftoppm) and Pillow:  python3 scripts/certificates.py
"""
import base64, io, json, shutil, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/certificates/originals"
PDF_OUT = ROOT / "public/certificates"
IMG_OUT = ROOT / "public/images/certificates"
TS_OUT = ROOT / "src/content/certificate-media.ts"

# box = (x0, y0, x1, y1) as fractions of the page: the line to redact
CERTS = {
    "take-off-fall-2024": {"redact": [(0.47, 0.435, 0.635, 0.48)]},
    "unlock-the-algorithm-summer-2025": {"redact": [(0.26, 0.58, 0.49, 0.625)]},
    "datathon-ai-dev-fest-2026": {"redact": []},
}
MAX_W = 2400  # cap for the redacted PDF raster


def page_image(pdf: Path) -> Image.Image:
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["pdftoppm", "-r", "250", "-png", "-singlefile", str(pdf), f"{t}/p"], check=True)
        return Image.open(f"{t}/p.png").convert("RGB").copy()


def redact(img: Image.Image, boxes) -> Image.Image:
    img = img.copy()
    w, h = img.size
    for x0, y0, x1, y1 in boxes:
        box = (int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))
        bw, bh = box[2] - box[0], box[3] - box[1]
        # paper colour: median of a thin ring just outside the box (no text there)
        ring = [img.crop((box[0], box[1] - 4, box[2], box[1])), img.crop((box[0], box[3], box[2], box[3] + 4)),
                img.crop((box[0] - 4, box[1], box[0], box[3])), img.crop((box[2], box[1], box[2] + 4, box[3]))]
        px = [c for r in ring for c in r.getdata()]
        colour = tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))
        patch = Image.new("RGB", (bw, bh), colour)
        img.paste(patch, box[:2])
    return img


def blur_data_url(img: Image.Image) -> str:
    small = img.copy()
    small.thumbnail((20, 20))
    buf = io.BytesIO()
    small.save(buf, "WEBP", quality=40)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


def og_card(img: Image.Image) -> Image.Image:
    card = Image.new("RGB", (1200, 630), (12, 13, 15))
    d = ImageDraw.Draw(card)
    # soft ember glow behind the certificate
    glow = Image.new("RGB", (1200, 630), (12, 13, 15))
    ImageDraw.Draw(glow).ellipse((250, 40, 950, 600), fill=(70, 36, 20))
    card = Image.blend(card, glow.filter(ImageFilter.GaussianBlur(90)), 1.0)
    cert = img.copy()
    cert.thumbnail((1000, 540), Image.LANCZOS)
    x, y = (1200 - cert.width) // 2, (630 - cert.height) // 2
    shadow = Image.new("RGBA", (cert.width + 60, cert.height + 60), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rectangle((30, 40, cert.width + 30, cert.height + 40), fill=(0, 0, 0, 170))
    card.paste(shadow.filter(ImageFilter.GaussianBlur(18)), (x - 30, y - 30), shadow.filter(ImageFilter.GaussianBlur(18)))
    card.paste(cert, (x, y))
    d = ImageDraw.Draw(card)
    d.rectangle((x, y, x + cert.width - 1, y + cert.height - 1), outline=(255, 122, 47), width=2)
    return card


def main():
    PDF_OUT.mkdir(parents=True, exist_ok=True)
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    meta = {}
    for slug, cfg in CERTS.items():
        src = SRC / f"{slug}.pdf"
        img = redact(page_image(src), cfg["redact"])
        if cfg["redact"]:
            pdf = img.copy()
            if pdf.width > MAX_W:
                pdf = pdf.resize((MAX_W, round(pdf.height * MAX_W / pdf.width)), Image.LANCZOS)
            # keep the original page size: A4-ish landscape in points
            pts_w = float(subprocess.run(["pdfinfo", str(src)], capture_output=True, text=True).stdout.split("Page size:")[1].split()[0])
            pdf.save(PDF_OUT / f"{slug}.pdf", "PDF", resolution=pdf.width / pts_w * 72, quality=86)
        else:
            shutil.copyfile(src, PDF_OUT / f"{slug}.pdf")
        for w in (800, 1600):
            v = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
            v.save(IMG_OUT / f"{slug}-{w}.webp", "WEBP", quality=82, method=6)
        og_card(img).save(IMG_OUT / f"{slug}-og.jpg", "JPEG", quality=86, optimize=True, progressive=True)
        meta[slug] = {
            "width": 1600,
            "height": round(img.height * 1600 / img.width),
            "blurDataURL": blur_data_url(img),
            "redacted": bool(cfg["redact"]),
            "pdfBytes": (PDF_OUT / f"{slug}.pdf").stat().st_size,
        }
        print(slug, meta[slug]["width"], meta[slug]["height"], meta[slug]["pdfBytes"])
    TS_OUT.write_text(
        "// Generated by scripts/certificates.py — do not edit by hand.\n"
        "export const certificateMedia: Record<string, { width: number; height: number; blurDataURL: string; redacted: boolean; pdfBytes: number }> = "
        + json.dumps(meta, indent=2)
        + ";\n"
    )


if __name__ == "__main__":
    main()
