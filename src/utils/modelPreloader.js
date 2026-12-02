async function fetchAssetWithProgress(url, onBytes) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }

  const contentLength = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = await res.arrayBuffer();
    onBytes(buf.byteLength, buf.byteLength);
    return new Uint8Array(buf);
  }

  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onBytes(loaded, contentLength || loaded);
  }

  const combined = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

function resolveRelativeAsset(baseUrl, uri) {
  if (!uri || uri.startsWith('data:') || uri.startsWith('http://') || uri.startsWith('https://')) {
    return null;
  }
  const baseDir = baseUrl.slice(0, baseUrl.lastIndexOf('/') + 1);
  return `${baseDir}${uri}`;
}

async function preloadSingleModel(item, onUpdate) {
  const start = performance.now();
  onUpdate({ status: 'loading', progress: 0.05, durationMs: 0 });

  try {
    const src = item.modelSrc;
    if (src.toLowerCase().endsWith('.gltf')) {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const gltf = await res.json();

      const assetUrls = [];
      for (const buf of gltf.buffers || []) {
        const u = resolveRelativeAsset(src, buf.uri);
        if (u) assetUrls.push(u);
      }
      for (const img of gltf.images || []) {
        const u = resolveRelativeAsset(src, img.uri);
        if (u) assetUrls.push(u);
      }

      if (assetUrls.length === 0) {
        const durationMs = performance.now() - start;
        onUpdate({ status: 'loaded', progress: 1, durationMs });
        return;
      }

      const fileProgress = new Array(assetUrls.length).fill(0);
      await Promise.all(
        assetUrls.map((assetUrl, idx) =>
          fetchAssetWithProgress(assetUrl, (loaded, total) => {
            fileProgress[idx] = total > 0 ? Math.min(1, loaded / total) : 0.5;
            const avg = fileProgress.reduce((a, b) => a + b, 0) / assetUrls.length;
            onUpdate({
              status: 'loading',
              progress: Math.max(0.1, avg),
              durationMs: performance.now() - start,
            });
          })
        )
      );
    } else {
      await fetchAssetWithProgress(src, (loaded, total) => {
        const p = total > 0 ? Math.min(0.98, loaded / total) : 0.5;
        onUpdate({
          status: 'loading',
          progress: Math.max(0.08, p),
          durationMs: performance.now() - start,
        });
      });
    }

    const durationMs = performance.now() - start;
    onUpdate({ status: 'loaded', progress: 1, durationMs });
  } catch (err) {
    const durationMs = performance.now() - start;
    onUpdate({ status: 'error', progress: 1, durationMs, error: err?.message || 'Load failed' });
  }
}

export async function preloadAllModels(items, onStateChange) {
  const state = items.map((item) => ({
    name: item.name,
    glow: item.glow,
    modelSrc: item.modelSrc,
    status: item.modelSrc ? 'pending' : 'loaded',
    progress: item.modelSrc ? 0 : 1,
    durationMs: 0,
  }));

  const emit = () => onStateChange(state.map((entry) => ({ ...entry })));
  emit();

  await Promise.all(
    items.map((item, idx) => {
      if (!item.modelSrc) return Promise.resolve();
      return preloadSingleModel(item, (patch) => {
        state[idx] = { ...state[idx], ...patch };
        emit();
      });
    })
  );

  return state;
}
