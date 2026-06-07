import { BARCODE_FORMATS, VIDEO_CONSTRAINTS } from "./config.js";

export async function startNativeBarcodeScanner(videoElement, onDetected) {
  const detector = new BarcodeDetector({ formats: BARCODE_FORMATS });
  const stream = await navigator.mediaDevices.getUserMedia(VIDEO_CONSTRAINTS);
  let timer = null;

  videoElement.srcObject = stream;
  await videoElement.play();

  timer = window.setInterval(async () => {
    if (videoElement.readyState < 2) return;

    try {
      const codes = await detector.detect(videoElement);
      const value = codes[0]?.rawValue;
      if (value) onDetected(value);
    } catch {
      // Detection failures are expected while the camera is moving or unfocused.
    }
  }, 450);

  return {
    stop() {
      if (timer) window.clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
    }
  };
}

export function canUseNativeBarcodeDetector() {
  return "BarcodeDetector" in window;
}
