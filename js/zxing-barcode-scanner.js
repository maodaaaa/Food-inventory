import { VIDEO_CONSTRAINTS, ZXING_BROWSER_URL } from "./config.js";

export async function startZxingBarcodeScanner(videoElement, onDetected) {
  const { BrowserMultiFormatReader } = await import(ZXING_BROWSER_URL);
  const reader = new BrowserMultiFormatReader();

  const controls = await reader.decodeFromConstraints(VIDEO_CONSTRAINTS, videoElement, (result) => {
    const value = result?.getText?.() || result?.text;
    if (value) onDetected(value);
  });

  return {
    stop() {
      controls.stop();
    }
  };
}
