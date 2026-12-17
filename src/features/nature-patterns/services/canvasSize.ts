/**
 * Gives a canvas as many pixels as it takes on screen (times the device pixel ratio, capped at
 * `maxPixelRatio` because cost grows with every pixel). Returns true when the size changed.
 */
export function fitCanvasToDisplay(canvas: HTMLCanvasElement, maxPixelRatio: number): boolean {
  const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (!width || !height || (canvas.width === width && canvas.height === height)) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
}
