const ICON_SIZE = 32;

/**
 * Desenha uma seta apontando para o norte em um canvas.
 *
 * O ícone é registrado como SDF (signed distance field), o que permite ao
 * MapLibre pintá-lo com qualquer cor via `icon-color`: um único ícone serve
 * para todas as categorias.
 */
export function createVesselIcon(): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;
  const context = canvas.getContext("2d")!;

  context.fillStyle = "#ffffff";
  context.beginPath();
  context.moveTo(ICON_SIZE / 2, 2); // proa
  context.lineTo(ICON_SIZE - 7, ICON_SIZE - 4);
  context.lineTo(ICON_SIZE / 2, ICON_SIZE - 10);
  context.lineTo(7, ICON_SIZE - 4);
  context.closePath();
  context.fill();

  return context.getImageData(0, 0, ICON_SIZE, ICON_SIZE);
}
