// The compatibility clip carries RGB on the left and the opacity matte on the right.
// Both halves share one decode clock, so they stay aligned during autoplay, pauses and loops.
export function drawCharacterMatte(video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const width = video.videoWidth / 2;
  const height = video.videoHeight;
  const buffer = document.createElement("canvas");
  buffer.width = canvas.width = width;
  buffer.height = canvas.height = height;
  const matteContext = buffer.getContext("2d", { willReadFrequently: true });
  const context = canvas.getContext("2d");
  if (!matteContext || !context || !width || !height) return;

  let frame = 0;
  let lastTime = -1;
  const paint = () => {
    if (video.readyState < 2 || lastTime === video.currentTime) return;
    lastTime = video.currentTime;
    matteContext.drawImage(video, width, 0, width, height, 0, 0, width, height);
    const matte = matteContext.getImageData(0, 0, width, height);
    for (let i = 0; i < matte.data.length; i += 4) {
      // Remove the tiny black/white excursions introduced by lossy video encoding.
      const opacity = matte.data[i];
      matte.data[i + 3] = opacity < 8 ? 0 : opacity > 247 ? 255 : opacity;
    }
    matteContext.putImageData(matte, 0, 0);
    context.clearRect(0, 0, width, height);
    context.drawImage(video, 0, 0, width, height, 0, 0, width, height);
    context.globalCompositeOperation = "destination-in";
    context.drawImage(buffer, 0, 0);
    context.globalCompositeOperation = "source-over";
  };

  const nativeSchedule = typeof video.requestVideoFrameCallback === "function";
  function schedule() {
    if (frame || video.paused || video.ended) return;
    frame = nativeSchedule ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
  }
  function tick() {
    frame = 0;
    paint();
    schedule();
  }
  function pause() {
    if (frame) {
      if (nativeSchedule) video.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
    }
    frame = 0;
    paint();
  }
  video.addEventListener("playing", schedule);
  video.addEventListener("pause", pause);
  video.addEventListener("seeked", paint);
  paint();
  schedule();
  return () => {
    pause();
    video.removeEventListener("playing", schedule);
    video.removeEventListener("pause", pause);
    video.removeEventListener("seeked", paint);
  };
}
