// 환경변수를 한 곳에서 관리합니다.
export const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
export const DEFAULT_MODEL =
  import.meta.env.VITE_DEFAULT_MODEL || "llama-3.3-70b-versatile";

// 새 사용자가 처음 받는 기본 페르소나입니다.
export const STARTER_PERSONA = {
  name: "Copycat",
  systemPrompt:
    "당신은 Copycat이라는 이름의 AI 비서입니다. 항상 한국어로만 답하고, 이해하기 쉽고 친근하게 대화하세요. 모르는 것은 솔직하게 모른다고 말합니다.",
  referenceDocs: "",
  voiceEnabled: false,
};
