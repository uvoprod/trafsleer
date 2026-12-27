// Turns sentences into speech inside the browser, so no sentence is sent to a server.
// A finished line is remembered on this device: it is only ever made once.
const KEEP = 300; // lines to remember (about 0.2 MB each); the oldest go first
// two helpers on strong computers, one everywhere else (each needs a lot of memory)
const HELPERS = navigator.hardwareConcurrency >= 8 && navigator.deviceMemory >= 8 ? 2 : 1;
const helpers = [], queue = [];
export const voice = { onpercent: null };

const memory = async () => { try { return await caches.open('trafsleer-voice'); } catch { return null; } }; // null in private windows and the like
const address = job => `/voice/${job.voice}/${job.speed}/${encodeURIComponent(job.text)}`;

function next(helper) {
  if (helper.job || !queue.length) return;
  helper.job = queue.shift(); const { text, voice, speed } = helper.job; helper.worker.postMessage({ text, voice, speed });
}
// Starts the voice AI early, for example while the story is still being written.
voice.warm = () => {
  while (helpers.length < HELPERS) {
    const helper = { worker: new Worker(new URL('voice-worker.js', import.meta.url), { type: 'module' }), job: null };
    const finish = (how, value) => { const { job } = helper; helper.job = null; job?.[how](value); next(helper); };
    helper.worker.onmessage = ({ data }) => { if (data.percent !== undefined) voice.onpercent?.(data.percent); else if (data.error) finish('reject', new Error(data.error)); else finish('resolve', data); };
    helper.worker.onerror = e => { helpers.splice(helpers.indexOf(helper), 1); finish('reject', new Error(e.message || 'the voice could not start')); if (!helpers.length) queue.splice(0).forEach(job => job.reject(new Error('the voice could not start'))); };
    helpers.push(helper);
  }
};
voice.clear = () => { queue.length = 0; }; // a new story: forget lines still waiting from the old one
voice.speak = async job => { // gives { samples, rate }
  const store = await memory(), saved = await store?.match(address(job));
  if (saved) return { samples: new Float32Array(await saved.arrayBuffer()), rate: +saved.headers.get('rate') };
  const made = await new Promise((resolve, reject) => { queue.push({ ...job, resolve, reject }); voice.warm(); helpers.forEach(next); });
  try {
    await store?.put(address(job), new Response(made.samples.slice(), { headers: { rate: made.rate } }));
    const all = await store?.keys() ?? []; for (const old of all.slice(0, Math.max(0, all.length - KEEP))) await store.delete(old);
  } catch (e) { console.warn('could not remember a voice line', e); } // storage full: the line still plays
  return made;
};
