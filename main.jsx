import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AudioLines, Upload, Sparkles, Music2, Languages, Copy, Download, Play, Pause,
  Check, Sun, Moon, FileAudio, X, Headphones, Waves, ShieldCheck, Clock3, ChevronDown
} from 'lucide-react';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const copyText = async (value) => {
  await navigator.clipboard.writeText(value);
};

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lyrics, setLyrics] = useState('');
  const [error, setError] = useState('');
  const [language, setLanguage] = useState('auto');
  const [locale, setLocale] = useState('ar');
  const [dark, setDark] = useState(true);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const isArabic = locale === 'ar';

  const t = (ar, en) => isArabic ? ar : en;
  const chooseFile = (f) => {
    if (!f) return;
    const allowed = /\.(mp3|wav|m4a|mp4|mpeg|mpga|webm|ogg|flac)$/i;
    if (!allowed.test(f.name)) { setError(t('صيغة الملف غير مدعومة.','Unsupported audio format.')); return; }
    if (f.size > 25 * 1024 * 1024) { setError(t('الحد الأقصى لحجم الملف 25 ميجابايت.','Maximum file size is 25 MB.')); return; }
    setError(''); setLyrics(''); setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const transcribe = async () => {
    if (!file || busy) return;
    setBusy(true); setError(''); setLyrics(''); setProgress(8);
    const ticker = setInterval(() => setProgress(p => Math.min(p + Math.random() * 8, 91)), 650);
    try {
      const data = new FormData();
      data.append('file', file);
      data.append('language', language);
      const response = await fetch(`${API}/api/transcribe`, { method: 'POST', body: data });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || t('تعذر تحليل الملف.','Could not transcribe this file.'));
      setLyrics(payload.text); setProgress(100);
    } catch (e) {
      setError(e.message || t('تعذر الاتصال بالخادم.','Could not connect to the server.'));
    } finally {
      clearInterval(ticker); setBusy(false);
    }
  };

  const reset = () => {
    setFile(null); setLyrics(''); setError(''); setProgress(0);
    if (preview) URL.revokeObjectURL(preview);
    setPreview('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const downloadTxt = () => {
    const blob = new Blob([lyrics], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `${file?.name?.replace(/\.[^.]+$/, '') || 'lyrics'}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  return <div className={`app ${dark ? 'dark' : 'light'} ${isArabic ? 'rtl' : 'ltr'}`}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar glass">
      <a className="brand" href="#"><span className="brand-icon"><AudioLines size={21}/></span><span>LYRIX<span className="brand-ai"> AI</span><small> MUSIC, UNDERSTOOD.</small></span></a>
      <nav><a className="nav-active" href="#workspace">{t('استوديو الكلمات','Lyrics studio')}</a><a href="#how">{t('كيف يعمل','How it works')}</a></nav>
      <div className="top-actions">
        <button className="icon-btn" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
        <button className="language-btn" onClick={() => setLocale(isArabic ? 'en' : 'ar')}><Languages size={16}/>{isArabic ? 'EN' : 'عربي'}<ChevronDown size={13}/></button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><span className="live-dot"/> {t('استوديو صوتي مدعوم بالذكاء الاصطناعي','AI-POWERED AUDIO STUDIO')}</div>
        <h1>{t('كل أغنية لها','Every song has')}<br/><span>{t('حكاية. اكتشف كلماتها.','a story. Find its words.')}</span></h1>
        <p>{t('ارفع المقطع الموسيقي، ودع LYRIX AI يحوّل الصوت إلى كلمات واضحة في لحظات.','Drop in a track. Let LYRIX AI turn sound into clear, readable lyrics in moments.')}</p>
        <div className="hero-pills"><span><Sparkles size={14}/>{t('تحليل ذكي','AI transcription')}</span><span><ShieldCheck size={14}/>{t('ملفاتك تبقى خاصة','Private by design')}</span><span><Waves size={14}/>{t('تجربة صوتية سلسة','Seamless audio')}</span></div>
      </section>

      <section className="workspace" id="workspace">
        <div className="section-heading"><div><span className="section-kicker">01 / STUDIO</span><h2>{t('ابدأ من هنا','Start with a track')}</h2></div><span className="step-tag"><span/> {t('جاهز للاستماع','READY TO LISTEN')}</span></div>
        <div className="studio-grid">
          <div className="glass upload-panel">
            <div className="panel-top"><div className="panel-icon"><FileAudio size={19}/></div><span>{t('ملفك الصوتي','YOUR AUDIO FILE')}</span><span className="format-tag">MP3 · WAV · M4A</span></div>
            {!file ? <button className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault(); chooseFile(e.dataTransfer.files?.[0]);}}>
              <div className="upload-orb"><Upload size={25}/></div><strong>{t('اسحب الأغنية إلى هنا','Drop your track here')}</strong><span>{t('أو اضغط لاختيار ملف من جهازك','or browse files from your device')}</span><small>{t('حتى 25 ميجابايت • ملفات صوتية','UP TO 25 MB • AUDIO FILES')}</small>
            </button> : <div className="selected-file">
              <div className="album-art"><AudioLines size={34}/><i/></div>
              <div className="file-info"><strong>{file.name}</strong><span>{(file.size / 1024 / 1024).toFixed(2)} MB · {t('جاهز للتحليل','Ready to analyze')}</span></div>
              <button className="remove-btn" onClick={reset}><X size={16}/></button>
              {preview && <audio controls src={preview} className="audio-preview"/>}
            </div>}
            <input ref={inputRef} type="file" accept="audio/*,.flac" hidden onChange={e => chooseFile(e.target.files?.[0])}/>
            <div className="upload-footer"><span><ShieldCheck size={14}/>{t('لا نستخدم ملفاتك لأي غرض آخر','Your audio is only used for transcription')}</span><span>25 MB MAX</span></div>
          </div>

          <div className="glass settings-panel">
            <div className="panel-top"><div className="panel-icon purple"><Sparkles size={18}/></div><span>{t('إعدادات التحليل','TRANSCRIPTION SETTINGS')}</span></div>
            <label className="field-label">{t('لغة الأغنية','TRACK LANGUAGE')}</label>
            <div className="select-wrap"><Languages size={17}/><select value={language} onChange={e => setLanguage(e.target.value)}><option value="auto">{t('اكتشاف تلقائي','Auto detect')}</option><option value="ar">{t('العربية','Arabic')}</option><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="de">Deutsch</option></select><ChevronDown size={15}/></div>
            <div className="quality-card"><div className="quality-icon"><Waves size={17}/></div><div><b>{t('استخراج مدعوم بالذكاء الاصطناعي','AI-powered transcription')}</b><span>{t('تحويل الصوت إلى نص مع اكتشاف اللغة','Audio-to-text with language detection')}</span></div><span className="quality-status"><span/> AI</span></div>
            <button className="analyze-btn" disabled={!file || busy} onClick={transcribe}>{busy ? <><span className="spinner"/> {t('جارٍ تحليل الأغنية...','Analyzing track...')}</> : <><Sparkles size={18}/>{t('استخرج الكلمات الآن','Generate lyrics')}<span>↗</span></>}</button>
            {busy && <div className="progress-wrap"><div className="progress-meta"><span>{t('تحليل الموجات الصوتية','Processing audio')}</span><b>{Math.round(progress)}%</b></div><div className="progress-track"><i style={{width:`${progress}%`}}/></div></div>}
          </div>
        </div>
        {error && <div className="error-banner"><span>!</span>{error}</div>}
      </section>

      <section className="results-section">
        <div className="section-heading"><div><span className="section-kicker">02 / OUTPUT</span><h2>{t('مساحة الكلمات','Your lyrics space')}</h2></div>{lyrics && <div className="result-actions"><button onClick={async()=>{await copyText(lyrics);setCopied(true);setTimeout(()=>setCopied(false),1800)}}><Copy size={15}/>{copied?t('تم النسخ','Copied'):t('نسخ','Copy')}</button><button onClick={downloadTxt}><Download size={15}/>{t('تحميل TXT','Download TXT')}</button></div>}</div>
        <div className="glass lyrics-panel">
          {lyrics ? <><div className="lyrics-top"><div className="lyrics-label"><span className="success-dot"/>{t('اكتمل استخراج الكلمات','TRANSCRIPTION COMPLETE')}</div><span className="result-file"><Music2 size={14}/>{file?.name}</span></div><pre className="lyrics-text">{lyrics}</pre><div className="lyrics-bottom"><span><Check size={14}/>{t('تم إنشاء النص بنجاح','Text generated successfully')}</span><span>{lyrics.trim().split(/\s+/).length} {t('كلمة تقريباً','words approx.')}</span></div></> :
          <div className="empty-state"><div className="empty-visual"><div className="empty-ring ring-a"/><div className="empty-ring ring-b"/><div className="empty-center"><Headphones size={27}/></div><span className="spark s1">✦</span><span className="spark s2">✧</span></div><strong>{t('كلمات أغنيتك ستظهر هنا','Your lyrics will appear here')}</strong><p>{t('بمجرد رفع الملف والضغط على استخراج الكلمات، ستجد النص هنا جاهزاً للنسخ أو التحميل.','Upload a track and hit Generate lyrics. Your transcription will appear here, ready to copy or download.')}</p><span className="empty-hint"><Clock3 size={13}/>{t('عادةً يستغرق التحليل بضع لحظات','Usually takes just a few moments')}</span></div>}
        </div>
      </section>

      <section className="how-section" id="how"><div className="section-heading"><div><span className="section-kicker">03 / THE PROCESS</span><h2>{t('ببساطة، ثلاث خطوات','Three steps. That simple.')}</h2></div></div><div className="how-grid">
        <div className="glass how-card"><span>01</span><div className="how-icon"><Upload size={20}/></div><b>{t('ارفع الأغنية','Upload your track')}</b><p>{t('اختر ملفك الصوتي من جهازك.','Choose an audio file from your device.')}</p></div>
        <div className="glass how-card"><span>02</span><div className="how-icon"><Sparkles size={20}/></div><b>{t('دع AI يستمع','Let AI listen')}</b><p>{t('يقوم نموذج الذكاء الاصطناعي بتحويل الصوت إلى نص.','AI processes the audio and turns it into text.')}</p></div>
        <div className="glass how-card"><span>03</span><div className="how-icon"><FileAudio size={20}/></div><b>{t('خذ كلماتك معك','Take your lyrics')}</b><p>{t('انسخ النتيجة أو حمّلها كملف نصي.','Copy your result or download it as a text file.')}</p></div>
      </div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-icon"><AudioLines size={17}/></span><span>LYRIX<span className="brand-ai"> AI</span></span></a><span>MADE FOR THE LOVE OF MUSIC <i>✦</i> © 2026 LYRIX AI</span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
