
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDailySuggestions = async () => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: '직장에서의 점심 메뉴나 팀 활동 아이디어 4가지를 한국어로 생성해줘. 결과는 문자열 배열 형태의 JSON으로 반환해줘.',
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '["피자", "초밥", "타코", "샐러드"]');
  } catch (e) {
    return ["피자", "초밥", "타코", "샐러드"];
  }
};
