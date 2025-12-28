let startX, startY, selectionBox;

const overlay = document.createElement("div");
overlay.style.position = "fixed";
overlay.style.top = 0;
overlay.style.left = 0;
overlay.style.width = "100vw";
overlay.style.height = "100vh";
overlay.style.cursor = "crosshair";
overlay.style.zIndex = 999999;
overlay.style.background = "rgba(0,0,0,0.05)";
document.body.appendChild(overlay);

overlay.addEventListener("mousedown", (e) => {
  startX = e.clientX;
  startY = e.clientY;

  selectionBox = document.createElement("div");
  selectionBox.style.position = "fixed";
  selectionBox.style.border = "2px dashed #1a73e8";
  selectionBox.style.background = "rgba(26,115,232,0.15)";
  selectionBox.style.left = startX + "px";
  selectionBox.style.top = startY + "px";
  overlay.appendChild(selectionBox);

  overlay.addEventListener("mousemove", onMouseMove);
});

overlay.addEventListener("mouseup", () => {
  overlay.removeEventListener("mousemove", onMouseMove);
  const rect = selectionBox.getBoundingClientRect();

  overlay.style.display = "none";

  chrome.runtime.sendMessage({ action: "capture" }, async (dataUrl) => {
    if (!dataUrl) {
      overlay.remove();
      return;
    }

    const img = new Image();
    img.src = dataUrl;
    img.onload = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = rect.width;
      canvas.height = rect.height;
      const ctx = canvas.getContext("2d");
      const scale = window.devicePixelRatio || 1;
      ctx.drawImage(
        img,
        rect.left * scale,
        rect.top * scale,
        rect.width * scale,
        rect.height * scale,
        0,
        0,
        rect.width,
        rect.height
      );

      const script = document.createElement("script");
      script.src = chrome.runtime.getURL("tesseract.min.js");
      script.onload = async () => {
        const { data: { text } } = await Tesseract.recognize(
          canvas.toDataURL("image/png"),
          "eng"
        );
        console.log("Recognized Text:", text);
        overlay.remove();
      };
      document.body.appendChild(script);
    };
  });
});

function onMouseMove(e) {
  const width = e.clientX - startX;
  const height = e.clientY - startY;
  selectionBox.style.width = Math.abs(width) + "px";
  selectionBox.style.height = Math.abs(height) + "px";
  selectionBox.style.left = Math.min(e.clientX, startX) + "px";
  selectionBox.style.top = Math.min(e.clientY, startY) + "px";
}
