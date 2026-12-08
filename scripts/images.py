"""Fabrique les images livrées à partir des originaux du client.

Sources : assets/logos/*.png (ce que le club a fourni, hors du site livré).
Sorties : public/logos/*.webp, public/og.jpg, public/favicon.png,
          public/apple-touch-icon.png

À relancer quand le club fournit un nouveau logo (le vectoriel attendu, par
exemple). Sans ce fichier, personne ne saurait avec quels réglages les images
actuelles ont été produites.

    python scripts/images.py

Demande Pillow (`pip install Pillow`).
"""

import os

from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCES = os.path.join(RACINE, 'assets', 'logos')
PUBLIC = os.path.join(RACINE, 'public')

# Fond crème du site : la vignette et les icônes doivent s'y fondre.
CREME = (255, 252, 245)


def chemin(*parts: str) -> str:
    return os.path.join(RACINE, *parts)


def logos_webp() -> None:
    """Le PNG du logo pèse 336 Ko, les deux tiers du budget. En WebP : 42 Ko."""
    for nom in ('speaking-room', 'balys-group'):
        src = os.path.join(SOURCES, f'{nom}.png')
        dst = os.path.join(PUBLIC, 'logos', f'{nom}.webp')
        Image.open(src).convert('RGBA').save(dst, 'WEBP', quality=88, method=6)
        print(f'{nom}.webp : {os.path.getsize(dst)} octets')


def carte_de_partage() -> None:
    """La vignette que l'ami voit dans WhatsApp avant d'ouvrir le lien."""
    carte = Image.new('RGBA', (1200, 630), CREME + (255,))
    halo = Image.new('RGBA', (1200, 630), (0, 0, 0, 0))
    px = halo.load()
    for y in range(0, 630, 2):
        for x in range(0, 1200, 2):
            dx, dy = (x - 980) / 560.0, (y - 150) / 440.0
            attenuation = max(0.0, 1.0 - (dx * dx + dy * dy) ** 0.5)
            if attenuation <= 0:
                continue
            alpha = int(190 * attenuation * attenuation)
            for oy in range(2):
                for ox in range(2):
                    px[x + ox, y + oy] = (255, 196, 70, alpha)
    carte = Image.alpha_composite(carte, halo).convert('RGB')

    logo = Image.open(os.path.join(SOURCES, 'speaking-room.png')).convert('RGBA')
    largeur = 680
    logo = logo.resize((largeur, round(logo.height * largeur / logo.width)), Image.LANCZOS)
    carte.paste(logo, ((1200 - largeur) // 2, (630 - logo.height) // 2 - 20), logo)

    dst = os.path.join(PUBLIC, 'og.jpg')
    carte.save(dst, 'JPEG', quality=86, optimize=True)
    print(f'og.jpg : {os.path.getsize(dst)} octets')


def icones() -> None:
    src = Image.open(os.path.join(SOURCES, 'speaking-room.png')).convert('RGBA')
    for taille, nom in ((180, 'apple-touch-icon.png'), (64, 'favicon.png')):
        toile = Image.new('RGBA', (taille, taille), CREME + (255,))
        marge = round(taille * 0.10)
        largeur = taille - 2 * marge
        logo = src.resize((largeur, max(1, round(src.height * largeur / src.width))), Image.LANCZOS)
        toile.paste(logo, (marge, (taille - logo.height) // 2), logo)
        dst = os.path.join(PUBLIC, nom)
        toile.convert('RGB').save(dst, 'PNG', optimize=True)
        print(f'{nom} : {os.path.getsize(dst)} octets')


if __name__ == '__main__':
    logos_webp()
    carte_de_partage()
    icones()
