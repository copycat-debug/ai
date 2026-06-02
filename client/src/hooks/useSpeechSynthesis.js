import { useCallback, useEffect, useState } from "react";

// 브라우저 음성 합성(Text-to-Speech)을 다루는 훅입니다.
export function useSpeechSynthesis({ lang = "ko-KR" } = {}) {
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!supported) return;
    // 일부 브라우저는 voices 가 비동기로 로드됩니다.
    const warm = () => window.speechSynthesis.getVoices();
    warm();
    window.speechSynthesis.onvoiceschanged = warm;
    return () => {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    };
  }, [supported]);

  const speak = useCallback(
    (text) => {
      if (!supported || !text) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        const voices = window.speechSynthesis.getVoices();
        const krVoice = voices.find((v) => v.lang && v.lang.startsWith("ko"));
        if (krVoice) u.voice = krVoice;
        u.onstart = () => setSpeaking(true);
        u.onend = () => setSpeaking(false);
        u.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(u);
      } catch (e) {}
    },
    [supported, lang]
  );

  const cancel = useCallback(() => {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
    setSpeaking(false);
  }, [supported]);

  return { supported, speaking, speak, cancel };
}
