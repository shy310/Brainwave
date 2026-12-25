/** A photo turned the right way up and drawn no bigger than `maxSide`. `scale` is 1 when it was small enough already. */
export const drawPicture = async (file: Blob, maxSide: number): Promise<{ canvas: HTMLCanvasElement; scale: number }> => {
  const draw = (picture: CanvasImageSource, w: number, h: number) => {
    const scale = Math.min(1, maxSide / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
    return { canvas, scale };
  };
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (bitmap) { const drawn = draw(bitmap, bitmap.width, bitmap.height); bitmap.close(); return drawn; }
  // Safari before 17 and Chrome before 112 refuse those words. An <img> does the same there: it follows the photo's own direction.
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return draw(img, img.naturalWidth, img.naturalHeight);
  } finally { URL.revokeObjectURL(url); }
};
