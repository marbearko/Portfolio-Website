#!/bin/zsh
# Makes web-friendly WebP copies of images in assets/web/ (originals are kept).
# Requires cwebp:  brew install webp
#
# Usage:  ./optimize-images.sh assets/my-mockups.png [more images...]
# Then use src="assets/web/my-mockups.webp" in the HTML.
#
# Set MAX_WIDTH for smaller images, e.g. images shown beside text:
#         MAX_WIDTH=1600 ./optimize-images.sh assets/my-sketch.png

MAX_WIDTH=${MAX_WIDTH:-2400}
cd "${0:A:h}"
mkdir -p assets/web

for file in "$@"; do
    name=$(basename "${file%.*}")
    width=$(sips -g pixelWidth "$file" | tail -1 | awk '{print $2}')
    resize=()
    (( width > MAX_WIDTH )) && resize=(-resize $MAX_WIDTH 0)

    cwebp -quiet -q 86 -sharp_yuv -m 6 -alpha_q 100 "${resize[@]}" "$file" -o "assets/web/$name.webp" || continue
    size=$(sips -g pixelWidth -g pixelHeight "assets/web/$name.webp" | awk '/pixel/ {print $2}' | paste -sd x -)
    echo "assets/web/$name.webp  $size  $(( $(stat -f%z "$file") / 1024 ))K -> $(( $(stat -f%z "assets/web/$name.webp") / 1024 ))K"
done
