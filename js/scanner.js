export function createScanner(elements, { onKnownBarcode }) {
  let stream = null;
  let detector = null;
  let scanTimer = null;
  let lastCode = "";

  async function start() {
    if (!("BarcodeDetector" in window)) {
      handleUnavailable("このブラウザはカメラのバーコード読み取りに未対応です。バーコード欄に手入力してください。");
      return;
    }

    try {
      detector = new BarcodeDetector({
        formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"]
      });
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      elements.cameraPreview.srcObject = stream;
      await elements.cameraPreview.play();
      elements.scannerFallback.hidden = true;
      elements.startScanBtn.disabled = true;
      elements.stopScanBtn.disabled = false;
      setStatus("読取中");
      scanTimer = window.setInterval(scanFrame, 450);
    } catch {
      handleUnavailable("カメラを開始できませんでした。バーコード欄に手入力してください。");
    }
  }

  function stop() {
    if (scanTimer) {
      window.clearInterval(scanTimer);
      scanTimer = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }

    elements.cameraPreview.srcObject = null;
    elements.scannerFallback.hidden = false;
    elements.startScanBtn.disabled = false;
    elements.stopScanBtn.disabled = true;
    if (elements.scanStatus.textContent !== "読取完了") setStatus("待機中");
  }

  async function scanFrame() {
    if (!detector || elements.cameraPreview.readyState < 2) return;

    try {
      const codes = await detector.detect(elements.cameraPreview);
      const value = codes[0]?.rawValue;
      if (!value || value === lastCode) return;

      lastCode = value;
      elements.barcodeInput.value = value;
      setStatus("読取完了");
      onKnownBarcode(value);
      stop();
    } catch {
      setStatus("再試行中");
    }
  }

  function handleUnavailable(message) {
    setStatus("手入力へ");
    elements.barcodeInput.focus();
    alert(message);
  }

  function setStatus(text) {
    elements.scanStatus.textContent = text;
  }

  return { start, stop };
}
