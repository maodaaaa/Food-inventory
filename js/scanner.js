import { canUseNativeBarcodeDetector, startNativeBarcodeScanner } from "./native-barcode-scanner.js";
import { startZxingBarcodeScanner } from "./zxing-barcode-scanner.js";

export function createScanner(elements, { onKnownBarcode }) {
  let activeScanner = null;
  let lastCode = "";

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) {
      handleUnavailable("このブラウザではカメラを起動できません。HTTPSのURLで開くか、バーコード欄に手入力してください。");
      return;
    }

    setScanningUi(true);
    setStatus("準備中");

    try {
      activeScanner = canUseNativeBarcodeDetector()
        ? await startNativeBarcodeScanner(elements.cameraPreview, completeScan)
        : await startZxingBarcodeScanner(elements.cameraPreview, completeScan);
      setStatus("読取中");
    } catch {
      if (canUseNativeBarcodeDetector()) {
        await startZxingFallback();
      } else {
        handleUnavailable("カメラでバーコードを読み取れませんでした。カメラ権限を許可して、HTTPSのURLで開いているか確認してください。");
      }
    }
  }

  function stop() {
    activeScanner?.stop();
    activeScanner = null;
    elements.cameraPreview.srcObject = null;
    setScanningUi(false);
    if (elements.scanStatus.textContent !== "読取完了") setStatus("待機中");
  }

  async function startZxingFallback() {
    try {
      activeScanner?.stop();
      activeScanner = await startZxingBarcodeScanner(elements.cameraPreview, completeScan);
      setStatus("読取中");
    } catch {
      stop();
      handleUnavailable("カメラでバーコードを読み取れませんでした。カメラ権限を許可して、HTTPSのURLで開いているか確認してください。");
    }
  }

  function completeScan(value) {
    if (!value || value === lastCode) return;

    lastCode = value;
    elements.barcodeInput.value = value;
    setStatus("読取完了");
    onKnownBarcode(value);
    stop();
  }

  function handleUnavailable(message) {
    setStatus("手入力へ");
    setScanningUi(false);
    elements.barcodeInput.focus();
    alert(message);
  }

  function setScanningUi(isScanning) {
    elements.scannerFallback.hidden = isScanning;
    elements.startScanBtn.disabled = isScanning;
    elements.stopScanBtn.disabled = !isScanning;
  }

  function setStatus(text) {
    elements.scanStatus.textContent = text;
  }

  return { start, stop };
}
