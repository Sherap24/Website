import { readFile } from 'node:fs/promises';
import path from 'node:path';
import * as ort from 'onnxruntime-web';

/**
 * Turns a sentence into 384 numbers, so that two questions with the same meaning land close together even when they
 * share no words. The model is all-MiniLM-L6-v2, stored in this repository and run on this site's own server.
 * Server only: the model is 23 MB, which is too much to ask of a visitor's phone.
 */
const FOLDER = path.join(process.cwd(), 'models/guide');
const MOST = 64;

let ready: Promise<{ session: ort.InferenceSession; place: Map<string, number> }> | null = null;
const load = () =>
  (ready ??= (async () => {
    ort.env.wasm.numThreads = 1;
    const [model, vocab] = await Promise.all([readFile(path.join(FOLDER, 'minilm.onnx')), readFile(path.join(FOLDER, 'vocab.txt'), 'utf8')]);
    return {
      session: await ort.InferenceSession.create(model, { executionProviders: ['wasm'] }),
      place: new Map(vocab.split('\n').map((piece, i) => [piece, i])),
    };
  })().catch((e) => {
    ready = null;
    throw e;
  }));

/** BERT's way of cutting text into known pieces */
function pieces(text: string, place: Map<string, number>) {
  const ids = [place.get('[CLS]')!];
  const clean = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[‘’]/g, "'");
  for (const word of clean.match(/[a-z0-9]+|[^\sa-z0-9]/g) ?? []) {
    const found: number[] = [];
    for (let from = 0; from < word.length; ) {
      let to = word.length;
      while (to > from && !place.has((from ? '##' : '') + word.slice(from, to))) to--;
      if (to === from) {
        found.splice(0, found.length, place.get('[UNK]')!);
        break;
      }
      found.push(place.get((from ? '##' : '') + word.slice(from, to))!);
      from = to;
    }
    ids.push(...found);
  }
  return [...ids.slice(0, MOST - 1), place.get('[SEP]')!];
}

export async function meaning(text: string): Promise<Float32Array> {
  const { session, place } = await load();
  const ids = pieces(text, place);
  const row = (fill: (id: number) => number) => new ort.Tensor('int64', BigInt64Array.from(ids, (id) => BigInt(fill(id))), [1, ids.length]);
  const out = await session.run({ input_ids: row((id) => id), attention_mask: row(() => 1), token_type_ids: row(() => 0) });
  const { data, dims } = out[session.outputNames[0]];
  const size = dims[2];
  const mean = new Float32Array(size);
  for (let i = 0; i < data.length; i++) mean[i % size] += data[i] as number;
  const norm = Math.hypot(...mean) || 1;
  return mean.map((x) => x / norm);
}

/** One byte per number keeps the stored notes small, and moves no answer */
export const pack = (v: Float32Array) =>
  Buffer.from(Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * 320)))).buffer).toString('base64');
export const unpack = (text: string) => {
  const bytes = Buffer.from(text, 'base64');
  const v = Float32Array.from(new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length));
  const norm = Math.hypot(...v) || 1;
  return v.map((x) => x / norm);
};

export const alike = (a: Float32Array, b: Float32Array) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};
