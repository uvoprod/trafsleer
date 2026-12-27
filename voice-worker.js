// Runs in the background (a "web worker"), so the page never freezes while the voice AI is busy.
import { KokoroTTS } from 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';

const model = KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
  dtype: 'q8', device: 'wasm', // q8 = numbers squeezed to 8 bits: a much smaller download, nearly the same sound
  progress_callback: x => { if (x.status === 'progress' && x.file.endsWith('.onnx')) postMessage({ percent: Math.round(x.progress) }); },
});
model.catch(() => {}); // the error is reported when a line is asked for
onmessage = async ({ data }) => {
  try {
    const { audio, sampling_rate } = await (await model).generate(data.text, { voice: data.voice, speed: data.speed });
    postMessage({ samples: audio, rate: sampling_rate }, [audio.buffer]);
  } catch (e) { postMessage({ error: String(e) }); }
};
