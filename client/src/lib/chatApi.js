import { GROQ_API_KEY, DEFAULT_MODEL } from "../config";

// Groq (OpenAI 호환 API) 엔드포인트
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Groq에 메시지를 보내고, 토큰이 도착할 때마다 onToken 콜백으로 흘려보냅니다(스트리밍).
// messages: [{ role: "system"|"user"|"assistant", content: "..." }]
export async function streamChat({ messages, model, signal, onToken }) {
  if (!GROQ_API_KEY) {
    throw new Error(
      "Groq API 키가 없습니다. client/.env 의 VITE_GROQ_API_KEY 를 확인하세요."
    );
  }

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: model || DEFAULT_MODEL,
      messages,
      stream: true,
      temperature: 0.7,
    }),
    signal,
  });

  if (!res.ok || !res.body) {
    let msg = `오류가 발생했습니다 (${res.status})`;
    try {
      const j = await res.json();
      if (j.error?.message) msg = j.error.message;
    } catch (e) {}
    throw new Error(msg);
  }

  // Groq는 Server-Sent Events 형식으로 스트리밍합니다.
  // 각 줄: "data: {json}" / 끝: "data: [DONE]"
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let nl;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line || !line.startsWith("data:")) continue;

      const data = line.slice(5).trim();
      if (data === "[DONE]") return full;

      try {
        const json = JSON.parse(data);
        const piece = json.choices?.[0]?.delta?.content || "";
        if (piece) {
          full += piece;
          onToken && onToken(piece, full);
        }
      } catch (e) {
        /* 깨진 줄 무시 */
      }
    }
  }
  return full;
}

// 페르소나(역할 + 참고자료)를 system 프롬프트로 조립합니다.
export function buildSystemMessage(persona) {
  if (!persona) return null;
  let content = persona.systemPrompt || "";
  if (persona.referenceDocs && persona.referenceDocs.trim()) {
    content +=
      "\n\n## 참고 자료\n아래 자료를 우선적으로 활용해 답하세요. 자료에 없는 내용은 일반 지식으로 보완하되, 자료와 충돌하면 자료를 따릅니다.\n\n" +
      persona.referenceDocs.trim();
  }
  return { role: "system", content };
}
