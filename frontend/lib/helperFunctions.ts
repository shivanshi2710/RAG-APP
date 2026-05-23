/**
 * Author: Kinjal Chowdhury
 * Date: 16-June-2024
 */
/**
 * Converts a Blob to base64 data.
 * @param blob - The Blob object to convert.
 * @param callback - The callback function to receive the base64 data.
 */
const blobToBase64 = (blob: any, callback: any) => {
  const reader = new FileReader();
  reader.onload = function () {
    const base64data = typeof reader.result === 'string' ? reader.result.split(",")[1] : '';
    callback(base64data);
  };
  reader.readAsDataURL(blob);
};

/**
 * Calculates the peak level from the analyzer data.
 * @param analyzer - The analyzer object to retrieve the audio data from.
 * @returns The peak level value.
 */
const getPeakLevel = (analyzer: any) => {
  const array = new Uint8Array(analyzer.fftSize);

  analyzer.getByteTimeDomainData(array);

  return (
    array.reduce((max, current) => Math.max(max, Math.abs(current - 127)), 0) /
    128
  );
};

/**
 * Creates a media stream and performs audio analysis.
 * @param stream - The input stream to create the media stream from.
 * @param isRecording - A flag indicating whether recording is enabled.
 * @param callback - The callback function to receive the peak level data.
 */
const createMediaStream = (stream: any, isRecording: any, callback: any) => {
  const context = new AudioContext();

  const source = context.createMediaStreamSource(stream);

  const analyzer = context.createAnalyser();

  source.connect(analyzer);

  const tick = () => {
    const peak = getPeakLevel(analyzer);

    if (isRecording) {
      callback(peak);

      requestAnimationFrame(tick);
    }
  };

  tick();
};

export { createMediaStream, blobToBase64 };