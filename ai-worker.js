// AI yahin phone/computer par chalta hai. Model pehli baar internet se download hota hai.
import { env, AutoModel, AutoProcessor, RawImage, pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6';
env.allowLocalModels = false;

let matte, asr, asrName;
const progress = id => p => { if (p.status === 'progress' && p.total > 1e6) postMessage({ id, note: `AI model download ho raha hai: ${Math.round(p.progress)}%` }); };

async function cutout(id, blob) {
  if (!matte) {
    const opts = { progress_callback: progress(id) };
    matte = [await AutoModel.from_pretrained('Xenova/modnet', { ...opts, dtype: 'fp32' }), await AutoProcessor.from_pretrained('Xenova/modnet', opts)];
  }
  postMessage({ id, note: 'Background hata rahe hain...' });
  const image = (await RawImage.fromBlob(blob)).rgb();
  const { pixel_values } = await matte[1](image);
  const { output } = await matte[0]({ input: pixel_values });
  const mask = await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(image.width, image.height);
  return { alpha: mask.data, width: image.width, height: image.height };
}

async function transcribe(id, { audio, language, model }) {
  if (asrName !== model) {
    asr = await pipeline('automatic-speech-recognition', model, { dtype: 'q8', progress_callback: progress(id) });
    asrName = model;
  }
  postMessage({ id, note: 'Text ban raha hai. Lambe video me kuch minute lag sakte hain...' });
  const r = await asr(audio, { language, task: 'transcribe', chunk_length_s: 30, stride_length_s: 5, return_timestamps: true });
  return { text: r.text.trim(), chunks: r.chunks };
}

onmessage = async ({ data: { id, type, payload } }) => {
  try { postMessage({ id, result: await (type === 'cutout' ? cutout(id, payload) : transcribe(id, payload)) }); }
  catch (e) { postMessage({ id, error: String(e?.message || e) }); }
};
