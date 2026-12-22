"use client";

let cached: boolean | undefined;

/**
 * Tarayıcı çizimi ekran kartı yerine işlemcide mi yapıyor? (Chrome'da "donanım hızlandırma"
 * kapalıysa, sürücü sorunluysa ya da sanal makinede.) Bu durumda katman birleştirme ve boyama
 * işlemciye kalır; paralaks, 3D eğim ve sürekli ölçeklenen görseller kaydırmayı takıltır.
 * Ölçümde bu efektler kapatılınca uzun kareler ~%70 azaldı.
 *
 * WebGL'in bildirdiği çiziciye bakılır: yazılımsal çiziciler kendini adıyla belli eder.
 */
export function isSoftwareRendering(): boolean {
  if (cached !== undefined) return cached;
  if (typeof document === "undefined") return false;
  cached = false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      cached = true;
    } else {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      cached = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    cached = false;
  }
  return cached;
}
