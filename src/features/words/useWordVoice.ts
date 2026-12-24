import { useCallback, useEffect, useRef, useState } from 'react';
import { hasSpeech } from '@/features/media/speech';

/** The device's own voice for a language: free, and it knows many more languages than the app. `null` when there is none. */
export const useWordVoice = (lang: string) => {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const last = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    if (!hasSpeech()) return;
    const codes = lang === 'he' ? ['he', 'iw'] : lang === 'zh' ? ['zh', 'cmn'] : [lang];
    const load = () => setVoice(speechSynthesis.getVoices().filter((v) => codes.includes(v.lang.toLowerCase().split(/[-_]/)[0]))
      .sort((a, b) => Number(/natural|neural|premium|enhanced|google/i.test(b.name)) - Number(/natural|neural|premium|enhanced|google/i.test(a.name)))[0] ?? null);
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    return () => { speechSynthesis.removeEventListener('voiceschanged', load); speechSynthesis.cancel(); };
  }, [lang]);

  const say = useCallback((text: string) => {
    if (!voice) return;
    // "colour / color" and "(to) run" are read as one word.
    const u = new SpeechSynthesisUtterance(text.split(/\s*[/;]\s*/)[0].replace(/[()]/g, ''));
    u.voice = voice; u.lang = voice.lang; u.rate = 0.85;
    last.current = u;
    const end = () => { if (last.current === u) setSpeaking(false); };
    u.onend = end; u.onerror = end;
    speechSynthesis.cancel();
    setSpeaking(true);
    speechSynthesis.speak(u);
  }, [voice]);
  return { voice, speaking, say };
};
