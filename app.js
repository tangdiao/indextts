// SiliconFlow API base
const API_BASE = 'https://api.siliconflow.cn/v1';

// Get API token from environment variable (build time) or localStorage (runtime)
const ENV_TOKEN = import.meta.env.VITE_API_TOKEN || '';

// Elements
const tokenInput = document.getElementById('tokenInput');
const saveTokenBtn = document.getElementById('saveTokenBtn');
const clearTokenBtn = document.getElementById('clearTokenBtn');
const tokenStatus = document.getElementById('tokenStatus');

const voiceModelInput = document.getElementById('voiceModel');
const customNameInput = document.getElementById('customName');
const voiceTextInput = document.getElementById('voiceText');
const voiceFileInput = document.getElementById('voiceFile');
const uploadVoiceBtn = document.getElementById('uploadVoiceBtn');
const uploadVoiceMsg = document.getElementById('uploadVoiceMsg');
const uploadVoiceResult = document.getElementById('uploadVoiceResult');

const refreshVoicesBtn = document.getElementById('refreshVoicesBtn');
const voiceListMsg = document.getElementById('voiceListMsg');
const voiceListBox = document.getElementById('voiceList');

const ttsModelInput = document.getElementById('ttsModel');
const ttsInput = document.getElementById('ttsInput');
const ttsVoiceUriInput = document.getElementById('ttsVoiceUri');
const ttsFormatSelect = document.getElementById('ttsFormat');
const ttsSpeedInput = document.getElementById('ttsSpeed');
const ttsGainInput = document.getElementById('ttsGain');
const ttsBtn = document.getElementById('ttsBtn');
const ttsMsg = document.getElementById('ttsMsg');
const ttsResult = document.getElementById('ttsResult');
const ttsAudio = document.getElementById('ttsAudio');
const ttsDownloadBox = document.getElementById('ttsDownloadBox');
const ttsDownloadLink = document.getElementById('ttsDownloadLink');
const postGainInput = document.getElementById('postGain');
const postGainBox = document.getElementById('postGainBox');
const applyPostGainBtn = document.getElementById('applyPostGainBtn');
const postGainMsg = document.getElementById('postGainMsg');

const asrModelInput = document.getElementById('asrModel');
const asrFileInput = document.getElementById('asrFile');
const asrBtn = document.getElementById('asrBtn');
const asrMsg = document.getElementById('asrMsg');
const asrResult = document.getElementById('asrResult');

// Image generation elements
const imgModelInput = document.getElementById('imgModel');
const imgSizeInput = document.getElementById('imgSize');
const imgStepsInput = document.getElementById('imgSteps');
const imgCfgInput = document.getElementById('imgCfg');
const imgGuidanceInput = document.getElementById('imgGuidance');
const imgSeedInput = document.getElementById('imgSeed');
const imgBatchInput = document.getElementById('imgBatch');
const imgPromptInput = document.getElementById('imgPrompt');
const imgNegativeInput = document.getElementById('imgNegative');
const imgImageUrlInput = document.getElementById('imgImageUrl');
const imgImageFileInput = document.getElementById('imgImageFile');
const imgImage2UrlInput = document.getElementById('imgImage2Url');
const imgImage2FileInput = document.getElementById('imgImage2File');
const imgImage3UrlInput = document.getElementById('imgImage3Url');
const imgImage3FileInput = document.getElementById('imgImage3File');
const imgBtn = document.getElementById('imgBtn');
const imgMsg = document.getElementById('imgMsg');
const imgGrid = document.getElementById('imgGrid');
const imgResult = document.getElementById('imgResult');

// Token storage
const TOKEN_KEY = 'siliconflow_api_token';
function getToken(){
  // Priority: localStorage > environment variable
  const stored = localStorage.getItem(TOKEN_KEY);
  return stored || ENV_TOKEN || '';
}
function setToken(v){ localStorage.setItem(TOKEN_KEY, v || ''); }
function clearToken(){ localStorage.removeItem(TOKEN_KEY); }

// Helpers
function getAuthHeader(){
  const t = getToken();
  if(!t) throw new Error('未设置 API Token');
  return { Authorization: `Bearer ${t}` };
}

function setLoading(el, msg){ if(el) el.textContent = msg || ''; }
function showJSON(el, obj){ if(el) el.textContent = JSON.stringify(obj, null, 2); }
function resetAudio(){
  if(ttsAudio){ ttsAudio.pause(); ttsAudio.removeAttribute('src'); ttsAudio.style.display = 'none'; }
  if(ttsDownloadBox){ ttsDownloadBox.style.display = 'none'; }
  if(ttsDownloadLink){ ttsDownloadLink.removeAttribute('href'); ttsDownloadLink.removeAttribute('download'); }
  if(postGainBox){ postGainBox.style.display = 'none'; }
}

async function safeFetch(url, options){
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  if(!res.ok){
    // Try parse error
    let errBody;
    try { errBody = isJson ? await res.json() : await res.text(); } catch { errBody = await res.text(); }
    throw new Error(`HTTP ${res.status}: ${typeof errBody === 'string' ? errBody : JSON.stringify(errBody)}`);
  }
  return { res, contentType, isJson };
}

// Init token UI
const initialToken = getToken();
tokenInput.value = initialToken;
if(ENV_TOKEN && !localStorage.getItem(TOKEN_KEY)){
  tokenStatus.textContent = 'Token 已从环境变量加载';
} else {
  tokenStatus.textContent = initialToken ? 'Token 已加载（保存在本地浏览器）' : '未设置 Token';
}

saveTokenBtn.addEventListener('click', () => {
  setToken(tokenInput.value.trim());
  tokenStatus.textContent = tokenInput.value ? 'Token 已保存' : '未设置 Token';
});
clearTokenBtn.addEventListener('click', () => {
  clearToken(); tokenInput.value = ''; tokenStatus.textContent = 'Token 已清除';
});

// Upload reference voice
uploadVoiceBtn.addEventListener('click', async () => {
  try{
    setLoading(uploadVoiceMsg, '上传中...');
    uploadVoiceResult.textContent = '';
    const tokenHeader = getAuthHeader();

    const model = voiceModelInput.value.trim();
    const customName = customNameInput.value.trim();
    const text = voiceTextInput.value.trim();
    const file = voiceFileInput.files && voiceFileInput.files[0];
    if(!file){ throw new Error('请选择音频文件'); }
    if(!customName){ throw new Error('请填写自定义名称'); }
    if(!model){ throw new Error('请填写模型名'); }

    const form = new FormData();
    form.append('model', model);
    form.append('customName', customName);
    if(text) form.append('text', text);
    form.append('file', file, file.name);

    const { res, isJson } = await safeFetch(`${API_BASE}/uploads/audio/voice`, {
      method:'POST', headers: { ...tokenHeader }, body: form
    });
    const data = isJson ? await res.json() : await res.text();
    showJSON(uploadVoiceResult, data);
    setLoading(uploadVoiceMsg, '上传完成');
  }catch(err){
    setLoading(uploadVoiceMsg, `错误：${err.message}`);
  }
});

// List voices
async function loadVoices(){
  try{
    setLoading(voiceListMsg, '加载中...');
    voiceListBox.innerHTML = '';
    const tokenHeader = getAuthHeader();
    const { res, isJson } = await safeFetch(`${API_BASE}/audio/voice/list`, {
      method:'GET', headers: { ...tokenHeader }
    });
    const data = isJson ? await res.json() : await res.text();
    renderVoiceList(Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []));
    setLoading(voiceListMsg, '');
  }catch(err){
    setLoading(voiceListMsg, `错误：${err.message}`);
  }
}

function renderVoiceList(items){
  if(!items || items.length === 0){
    voiceListBox.innerHTML = '<div class="muted">暂无参考音频</div>';
    return;
  }
  for(const item of items){
    const row = document.createElement('div');
    row.className = 'list-item';
    const meta = document.createElement('div');
    meta.className = 'meta';
    const name = item?.name || item?.customName || '-';
    const uri = item?.uri || item?.voiceUri || item?.voice || '-';
    meta.innerHTML = `<strong>${name}</strong><span>${uri}</span>`;
    const ops = document.createElement('div');
    const del = document.createElement('button');
    del.className = 'ghost danger';
    del.textContent = '删除';
    del.addEventListener('click', () => deleteVoice(uri));
    ops.appendChild(del);
    row.appendChild(meta); row.appendChild(ops);
    voiceListBox.appendChild(row);
  }
}

async function deleteVoice(uri){
  if(!uri || uri === '-') return;
  if(!confirm(`确定删除参考音频?\n${uri}`)) return;
  try{
    setLoading(voiceListMsg, '删除中...');
    const tokenHeader = getAuthHeader();
    const body = JSON.stringify({ uri });
    const { res, isJson } = await safeFetch(`${API_BASE}/audio/voice/deletions`, {
      method:'POST', headers: { ...tokenHeader, 'Content-Type':'application/json' }, body
    });
    const data = isJson ? await res.json() : await res.text();
    await loadVoices();
    setLoading(voiceListMsg, '删除完成');
  }catch(err){
    setLoading(voiceListMsg, `错误：${err.message}`);
  }
}

refreshVoicesBtn.addEventListener('click', loadVoices);

// TTS
ttsBtn.addEventListener('click', async () => {
  resetAudio();
  try{
    setLoading(ttsMsg, '生成中...');
    ttsResult.textContent = '';
    const tokenHeader = getAuthHeader();
    const model = ttsModelInput.value.trim();
    const inputText = ttsInput.value.trim();
    const format = ttsFormatSelect.value;
    const voiceUri = ttsVoiceUriInput.value.trim();
    const speedRaw = ttsSpeedInput && ttsSpeedInput.value ? Number(ttsSpeedInput.value) : 1.0;
    const speed = Number.isFinite(speedRaw) ? Math.min(4.0, Math.max(0.2, speedRaw)) : 1.0;
    const gainRaw = ttsGainInput && ttsGainInput.value ? Number(ttsGainInput.value) : 1.0;
    const gain = Number.isFinite(gainRaw) ? Math.min(4.0, Math.max(0.2, gainRaw)) : 1.0;
    if(!model) throw new Error('请填写 TTS 模型');
    if(!inputText) throw new Error('请输入要合成的文本');

    // Request body: allow optional voice uri if API supports
    const body = { model, input: inputText, speed };
    if(voiceUri){ body.voice = voiceUri; }
    // Some APIs allow specifying response_format; we keep UI format for blob handling only

    const { res, contentType, isJson } = await safeFetch(`${API_BASE}/audio/speech`, {
      method:'POST',
      headers:{ ...tokenHeader, 'Content-Type':'application/json' },
      body: JSON.stringify(body)
    });

    if(contentType.startsWith('audio/')){
      const originalBlob = await res.blob();
      const processedBlob = await applyGainToAudioBlob(originalBlob, gain);
      const url = URL.createObjectURL(processedBlob || originalBlob);
      ttsAudio.src = url; ttsAudio.style.display = 'block';
      ttsDownloadBox.style.display = 'flex';
      postGainBox.style.display = 'flex';
      const ext = 'wav';
      ttsDownloadLink.href = url;
      ttsDownloadLink.download = `tts-output.${ext}`;
      setLoading(ttsMsg, processedBlob ? '已生成音频（增益处理）' : '已生成音频');
      return;
    }

    // JSON response fallback (e.g., returns a URL or base64)
    const data = await res.json();
    showJSON(ttsResult, data);
    // Try common fields
    const audioUrl = data?.url || data?.audio_url || data?.data?.url;
    const base64 = data?.audio || data?.audio_base64 || data?.data?.[0]?.b64_json;
    if(audioUrl){
      // fetch the audio and apply gain
      try{
        const r = await fetch(audioUrl);
        const b = await r.blob();
        const processedBlob = await applyGainToAudioBlob(b, gain);
        const url = URL.createObjectURL(processedBlob || b);
        ttsAudio.src = url; ttsAudio.style.display = 'block';
        ttsDownloadBox.style.display = 'flex';
        postGainBox.style.display = 'flex';
        ttsDownloadLink.href = url;
        ttsDownloadLink.download = 'tts-output.wav';
        setLoading(ttsMsg, processedBlob ? '已生成音频（URL+增益）' : '已生成音频（URL）');
      }catch{
        ttsAudio.src = audioUrl; ttsAudio.style.display = 'block';
        ttsDownloadBox.style.display = 'flex';
        ttsDownloadLink.href = audioUrl;
        ttsDownloadLink.download = 'tts-output';
        setLoading(ttsMsg, '已生成音频（URL）');
      }
    }else if(base64){
      const mime = 'audio/wav';
      const b = await (await fetch(`data:${mime};base64,${base64}`)).blob();
      const processedBlob = await applyGainToAudioBlob(b, gain);
      const url = URL.createObjectURL(processedBlob || b);
      ttsAudio.src = url; ttsAudio.style.display = 'block';
      ttsDownloadBox.style.display = 'flex';
      postGainBox.style.display = 'flex';
      ttsDownloadLink.href = url; ttsDownloadLink.download = 'tts-output.wav';
      setLoading(ttsMsg, processedBlob ? '已生成音频（Base64+增益）' : '已生成音频（Base64）');
    }else{
      setLoading(ttsMsg, '已返回 JSON 响应，请查看下方结果');
    }
  }catch(err){
    setLoading(ttsMsg, `错误：${err.message}`);
  }
});

// Post gain apply on current audio
applyPostGainBtn && applyPostGainBtn.addEventListener('click', async () => {
  try{
    setLoading(postGainMsg, '处理中...');
    if(!ttsAudio || !ttsAudio.src) throw new Error('当前无音频可处理');
    const gRaw = postGainInput && postGainInput.value ? Number(postGainInput.value) : 1.0;
    const g = Number.isFinite(gRaw) ? Math.min(4.0, Math.max(0.2, gRaw)) : 1.0;
    const r = await fetch(ttsAudio.src);
    const b = await r.blob();
    const processed = await applyGainToAudioBlob(b, g);
    if(!processed) throw new Error('增益处理失败');
    const url = URL.createObjectURL(processed);
    ttsAudio.src = url; ttsAudio.play().catch(()=>{});
    ttsDownloadLink.href = url; ttsDownloadLink.download = 'tts-output.wav';
    setLoading(postGainMsg, '已应用增益');
  }catch(err){
    setLoading(postGainMsg, `错误：${err.message}`);
  }
});

// ASR
asrBtn.addEventListener('click', async () => {
  try{
    setLoading(asrMsg, '转写中...');
    asrResult.textContent = '';
    const tokenHeader = getAuthHeader();
    const model = asrModelInput.value.trim();
    if(!model) throw new Error('请填写 ASR 模型');
    const file = asrFileInput.files && asrFileInput.files[0];
    if(!file) throw new Error('请选择音频文件');

    const form = new FormData();
    form.append('model', model);
    form.append('file', file, file.name);

    const { res, isJson } = await safeFetch(`${API_BASE}/audio/transcriptions`, {
      method:'POST', headers: { ...tokenHeader }, body: form
    });
    const data = isJson ? await res.json() : await res.text();
    showJSON(asrResult, data);
    setLoading(asrMsg, '转写完成');
  }catch(err){
    setLoading(asrMsg, `错误：${err.message}`);
  }
});

// Auto load voice list on start
loadVoices().catch(()=>{});

// Apply gain to audio Blob and export WAV
async function applyGainToAudioBlob(blob, gain){
  try{
    const arrayBuffer = await blob.arrayBuffer();
    const audioCtx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 44100 * 60, 44100);
    const decoded = await new (window.AudioContext || window.webkitAudioContext)().decodeAudioData(arrayBuffer.slice(0));
    const length = decoded.length;
    const sampleRate = decoded.sampleRate;
    const offline = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(decoded.numberOfChannels, length, sampleRate);
    const bufferSource = offline.createBufferSource();
    const buffer = offline.createBuffer(decoded.numberOfChannels, length, sampleRate);
    for(let ch=0; ch<decoded.numberOfChannels; ch++){
      buffer.getChannelData(ch).set(decoded.getChannelData(ch));
    }
    bufferSource.buffer = buffer;
    const gainNode = offline.createGain();
    gainNode.gain.value = gain;
    bufferSource.connect(gainNode).connect(offline.destination);
    bufferSource.start();
    const rendered = await offline.startRendering();
    return audioBufferToWavBlob(rendered);
  }catch(err){
    console.warn('增益处理失败，返回原始音频：', err);
    return null;
  }
}

function audioBufferToWavBlob(buffer){
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const bufferArray = new ArrayBuffer(length);
  const view = new DataView(bufferArray);
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + buffer.length * numOfChan * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numOfChan, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * numOfChan * 2, true);
  view.setUint16(32, numOfChan * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, buffer.length * numOfChan * 2, true);
  // interleave channels
  let offset = 44;
  const channels = [];
  for(let i=0; i<numOfChan; i++) channels.push(buffer.getChannelData(i));
  const sampleLen = buffer.length;
  for(let i=0; i<sampleLen; i++){
    for(let ch=0; ch<numOfChan; ch++){
      let sample = channels[ch][i];
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }
  }
  return new Blob([view], { type: 'audio/wav' });
}

function writeString(view, offset, string){
  for(let i=0; i<string.length; i++){
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}



// =============== Image Generation ===============
imgBtn && imgBtn.addEventListener('click', async () => {
  try{
    setLoading(imgMsg, '生成中...');
    if(imgResult) imgResult.textContent = '';
    if(imgGrid) imgGrid.innerHTML = '';
    const tokenHeader = getAuthHeader();

    const model = (imgModelInput && imgModelInput.value || '').trim();
    const prompt = (imgPromptInput && imgPromptInput.value || '').trim();
    const negative_prompt = (imgNegativeInput && imgNegativeInput.value || '').trim();
    const image_size = (imgSizeInput && imgSizeInput.value || '').trim();
    const stepsRaw = imgStepsInput && imgStepsInput.value ? Number(imgStepsInput.value) : undefined;
    const num_inference_steps = Number.isFinite(stepsRaw) ? Math.max(1, Math.min(100, stepsRaw)) : undefined;
    const cfgRaw = imgCfgInput && imgCfgInput.value ? Number(imgCfgInput.value) : undefined;
    const cfg = Number.isFinite(cfgRaw) ? Math.max(0.1, Math.min(20, cfgRaw)) : undefined;
    const guidanceRaw = imgGuidanceInput && imgGuidanceInput.value ? Number(imgGuidanceInput.value) : undefined;
    const guidance_scale = Number.isFinite(guidanceRaw) ? Math.max(0, Math.min(20, guidanceRaw)) : undefined;
    const seedRaw = imgSeedInput && imgSeedInput.value ? Number(imgSeedInput.value) : undefined;
    const seed = Number.isFinite(seedRaw) ? Math.max(0, Math.min(9999999999, seedRaw)) : undefined;
    const batchRaw = imgBatchInput && imgBatchInput.value ? Number(imgBatchInput.value) : undefined;
    const batch_size = Number.isFinite(batchRaw) ? Math.max(1, Math.min(4, batchRaw)) : undefined;

    if(!model) throw new Error('请填写图像模型');
    if(!prompt) throw new Error('请输入提示词 prompt');

    const isQwenEdit = model.startsWith('Qwen/Qwen-Image-Edit');
    const isQwenImage = model.startsWith('Qwen/Qwen-Image') && !isQwenEdit;
    const isKolors = model.includes('Kwai-Kolors');

    // Enforce image_size for models that require it (Kolors, Qwen-Image)
    if(!isQwenEdit){
      if((isKolors || isQwenImage) && !image_size){
        throw new Error('当前模型需要提供 image_size');
      }
    }

    // Collect image inputs (prefer URL over file)
    const image = await chooseImage(imgImageUrlInput, imgImageFileInput);
    const image2 = isQwenEdit ? await chooseImage(imgImage2UrlInput, imgImage2FileInput) : undefined;
    const image3 = isQwenEdit ? await chooseImage(imgImage3UrlInput, imgImage3FileInput) : undefined;

    const body = { model, prompt };
    if(negative_prompt) body.negative_prompt = negative_prompt;
    if(num_inference_steps !== undefined) body.num_inference_steps = num_inference_steps;
    if(!isQwenEdit && image_size) body.image_size = image_size;
    if(isKolors && guidance_scale !== undefined) body.guidance_scale = guidance_scale;
    if(isKolors && batch_size !== undefined) body.batch_size = batch_size;
    if(isQwenImage && cfg !== undefined) body.cfg = cfg;
    if(image) body.image = image;
    if(isQwenEdit && image2) body.image2 = image2;
    if(isQwenEdit && image3) body.image3 = image3;
    if(seed !== undefined) body.seed = seed;

    const { res, isJson } = await safeFetch(`${API_BASE}/images/generations`, {
      method: 'POST',
      headers: { ...tokenHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = isJson ? await res.json() : await res.text();
    if(imgResult) showJSON(imgResult, data);

    // Try to render returned images
    const images = data?.images || data?.data || [];
    if(Array.isArray(images) && images.length > 0){
      for(const it of images){
        const b64 = it?.b64_json || it?.b64 || it?.image_base64;
        const url = it?.url || it?.image_url;
        if(b64){
          addImageCell(`data:image/png;base64,${b64}`);
        }else if(url){
          addImageCell(url);
        }
      }
      setLoading(imgMsg, '生成完成');
    }else{
      setLoading(imgMsg, '已返回 JSON 响应，请查看结果');
    }
  }catch(err){
    setLoading(imgMsg, `错误：${err.message}`);
  }
});

async function chooseImage(urlInput, fileInput){
  const url = urlInput && urlInput.value ? urlInput.value.trim() : '';
  if(url) return url;
  const file = fileInput && fileInput.files && fileInput.files[0];
  if(!file) return '';
  return await fileToDataUrl(file);
}

function fileToDataUrl(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function addImageCell(src){
  if(!imgGrid) return;
  const cell = document.createElement('div');
  cell.className = 'img-cell';
  const img = document.createElement('img');
  img.src = src;
  img.alt = 'generated';
  const actions = document.createElement('div');
  actions.className = 'cell-actions';
  const aOpen = document.createElement('a');
  aOpen.href = src; aOpen.target = '_blank'; aOpen.textContent = '新开查看';
  const aDl = document.createElement('a');
  aDl.href = src; aDl.download = 'image.png'; aDl.textContent = '下载';
  actions.appendChild(aOpen); actions.appendChild(aDl);
  cell.appendChild(img); cell.appendChild(actions);
  imgGrid.appendChild(cell);
}
