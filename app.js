'use strict';
const es = document.documentElement.lang === 'es';
const t = (spanish, english) => es ? spanish : english;
const $ = id => document.getElementById(id);
const files = $('files'), drop = $('drop'), list = $('list'), status = $('status');
let items = [], busy = false;
const size = n => n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`;
function render() {
  $('count').textContent = items.length;
  list.replaceChildren();
  if (!items.length) { const empty = document.createElement('div'); empty.className = 'empty'; empty.textContent = t('Tus imágenes aparecerán aquí.', 'Your images will appear here.'); list.append(empty); }
  for (const [index, item] of items.entries()) {
    const row = document.createElement('div'); row.className = 'item';
    const img = document.createElement('img'); img.src = item.preview; img.alt = '';
    const detail = document.createElement('div'); detail.className = 'details';
    const title = document.createElement('strong'); title.textContent = item.file.name;
    const info = document.createElement('small'); info.textContent = item.error || (item.output ? `${size(item.file.size)} → ${size(item.output.size)} · ${item.width} × ${item.height} px${item.output.size >= item.file.size ? t(' · mayor que el original', ' · larger than the original') : ''}` : size(item.file.size));
    const remove = document.createElement('button'); remove.textContent = '✕'; remove.title = t('Quitar imagen', 'Remove image'); remove.setAttribute('aria-label', `${es ? "Quitar" : "Remove"} ${item.file.name}`); remove.disabled = busy; remove.onclick = () => { URL.revokeObjectURL(item.preview); items.splice(index, 1); render(); };
    detail.append(title, info); row.append(img, detail, remove); list.append(row);
  }
  $('run').disabled = busy || !items.length;
  $('download').disabled = busy || !items.some(i => i.output);
  $('clear').disabled = busy || !items.length;
  files.disabled = busy;
  for (const id of ['width', 'height', 'format', 'quality']) $(id).disabled = busy;
}
function addFiles(incoming) {
  if (busy) return;
  let rejected = 0;
  for (const file of incoming) {
    if (items.length >= 40 || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024 || !file.size) { rejected++; continue; }
    items.push({file, preview: URL.createObjectURL(file)});
  }
  files.value = ''; status.textContent = rejected ? (es ? `${rejected} archivo(s) omitidos por formato, tamaño o límite del lote.` : `${rejected} file(s) skipped due to format, size or batch limit.`) : es ? `${items.length} imagen(es) listas para procesar.` : `${items.length} image(s) ready to process.`; render();
}
files.addEventListener('change', () => addFiles(files.files));
for (const event of ['dragenter', 'dragover']) drop.addEventListener(event, e => { e.preventDefault(); drop.classList.add('drag'); });
for (const event of ['dragleave', 'drop']) drop.addEventListener(event, e => { e.preventDefault(); drop.classList.remove('drag'); });
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
$('clear').onclick = () => { items.forEach(i => URL.revokeObjectURL(i.preview)); items = []; status.textContent = t('Añade imágenes para empezar.', 'Add images to get started.'); render(); };
$('quality').oninput = () => $('quality-value').textContent = `${$('quality').value}%`;
for (const id of ['width','height','format','quality']) $(id).addEventListener('change', () => { if (items.some(i => i.output)) { items.forEach(i => { delete i.output; delete i.error; }); status.textContent = t('Los ajustes han cambiado. Vuelve a optimizar el lote.', 'Settings changed. Optimize the batch again.'); render(); } });
async function processItem(item, options) {
  const image = new Image(); image.src = item.preview; await image.decode();
  if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 40000000) throw new Error(t('Imagen demasiado grande o ilegible (máximo 40 megapíxeles).', 'Image is too large or unreadable (maximum 40 megapixels).'));
  const ratio = Math.min(1, options.width / image.naturalWidth, options.height / image.naturalHeight), width = Math.max(1, Math.round(image.naturalWidth * ratio)), height = Math.max(1, Math.round(image.naturalHeight * ratio));
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error(t('El navegador no puede procesar esta imagen.', 'Your browser cannot process this image.'));
  if (options.format === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); }
  ctx.drawImage(image, 0, 0, width, height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, options.format, options.quality));
  if (!blob || blob.type !== options.format) throw new Error(t('Este navegador no admite el formato seleccionado.', 'This browser does not support the selected format.'));
  item.output = blob; item.width = width; item.height = height; canvas.width = canvas.height = 1;
}
$('run').onclick = async () => {
  const width = Number($('width').value); if (!Number.isInteger(width) || width < 100 || width > 6000) { status.textContent = t('Introduce un ancho entre 100 y 6000 píxeles.', 'Enter a width between 100 and 6000 pixels.'); return; }
  const heightValue = $('height').value; const height = heightValue === '' ? Infinity : Number(heightValue);
  if (heightValue !== '' && (!Number.isInteger(height) || height < 100 || height > 6000)) { status.textContent = t('Introduce una altura entre 100 y 6000 p?xeles, o d?jala vac?a.', 'Enter a height between 100 and 6000 pixels, or leave it empty.'); return; }
  const options = {width, height, format: $('format').value, quality: Number($('quality').value) / 100}; busy = true; items.forEach(i => { delete i.output; delete i.error; }); render();
  for (let n = 0; n < items.length; n++) { status.textContent = (es ? `Procesando ${n + 1} de ${items.length}…` : `Processing ${n + 1} of ${items.length}…`); try { await processItem(items[n], options); } catch (e) { items[n].error = e.message || t('No se ha podido procesar.', 'Could not process this image.'); } render(); }
  busy = false; const done = items.filter(i => i.output); const before = done.reduce((a, i) => a + i.file.size, 0), after = done.reduce((a, i) => a + i.output.size, 0);
  status.textContent = done.length ? `${done.length} ${es ? 'de' : 'of'} ${items.length} ${es ? 'listas' : 'ready'} · ${size(before)} → ${size(after)}${after < before ? ` · ${es ? 'ahorro' : 'saved'} ${Math.round((1-after/before)*100)}%` : t(' · el resultado total no es más pequeño', ' · the total output is not smaller')}.` : t('No se ha podido procesar ninguna imagen.', 'Could not process any images.'); render();
};
// Uncompressed ZIP entries; image formats are already compressed.
const crcTable = Uint32Array.from({length:256}, (_, n) => { let c = n; for (let k=0;k<8;k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(data) { let c=0xffffffff; for (const b of data) c=crcTable[(c^b)&255]^(c>>>8); return (c^0xffffffff)>>>0; }
function header(length) { const bytes = new Uint8Array(length); return [bytes, new DataView(bytes.buffer)]; }
async function makeZip(entries) {
  const enc = new TextEncoder(), local = [], central = []; let offset=0;
  for (const entry of entries) {
    const name=enc.encode(entry.name), data=new Uint8Array(await entry.blob.arrayBuffer()), crc=crc32(data);
    const [lh,l]=header(30); l.setUint32(0,0x04034b50,true); l.setUint16(4,20,true); l.setUint16(6,0x800,true); l.setUint32(14,crc,true); l.setUint32(18,data.length,true); l.setUint32(22,data.length,true); l.setUint16(26,name.length,true);
    const [ch,c]=header(46); c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x800,true); c.setUint32(16,crc,true); c.setUint32(20,data.length,true); c.setUint32(24,data.length,true); c.setUint16(28,name.length,true); c.setUint32(42,offset,true);
    local.push(lh,name,data); central.push(ch,name); offset+=lh.length+name.length+data.length;
  }
  const centralSize=central.reduce((a,x)=>a+x.length,0), [end,e]=header(22); e.setUint32(0,0x06054b50,true); e.setUint16(8,entries.length,true); e.setUint16(10,entries.length,true); e.setUint32(12,centralSize,true); e.setUint32(16,offset,true);
  return new Blob([...local,...central,end],{type:'application/zip'});
}
$('download').onclick = async () => {
  busy=true; render(); status.textContent=t('Preparando el ZIP…', 'Preparing ZIP…');
  try { const ext=$('format').value==='image/webp'?'webp':'jpg'; const entries=items.filter(i=>i.output).map((i,n)=>({name:`${String(n+1).padStart(2,'0')}-${i.file.name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')}.${ext}`,blob:i.output})); const blob=await makeZip(entries), url=URL.createObjectURL(blob), a=document.createElement('a'); a.href=url; a.download='webpix.zip'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),60000); status.textContent=es ? `ZIP preparado con ${entries.length} imagen(es).` : `ZIP ready with ${entries.length} image(s).`; } catch { status.textContent=t('No se pudo preparar el ZIP. Prueba con un lote más pequeño.', 'Could not prepare the ZIP. Try a smaller batch.'); }
  busy=false; render();
};
render();
