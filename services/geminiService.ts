import { GoogleGenAI, Type, Modality } from "@google/genai";
import { CorrectionResponse } from "../types";
import { decode, decodeAudioData } from "./audioUtils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const correctFrenchText = async (input: string): Promise<CorrectionResponse> => {
  const prompt = `
    Act as an expert French language tutor. 
    Analyze the following input text: "${input}".
    
    1. Determine if the input is in English or French.
    2. If it is English, translate it to natural, idiomatic French.
    3. If it is French, correct any grammatical, spelling, or stylistic errors.
    4. Provide a clear explanation of the changes or the translation logic.
    5. Identify specific mistakes if the input was imperfect French.
    6. If the input was already perfect French, praise the user and explain why it is good.

    Return the response in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          correctedFrench: { type: Type.STRING, description: "The correct French version of the text." },
          englishTranslation: { type: Type.STRING, description: "The English meaning of the phrase." },
          explanation: { type: Type.STRING, description: "A friendly explanation of the corrections or translation notes. Use markdown for emphasis." },
          isPerfect: { type: Type.BOOLEAN, description: "True if the original French input was error-free." },
          mistakes: {
            type: Type.ARRAY,
            description: "List of specific errors found in the original input.",
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING, description: "The specific part that was wrong." },
                correction: { type: Type.STRING, description: "The corrected form." },
                rule: { type: Type.STRING, description: "The grammar rule explaining the correction." }
              }
            }
          }
        },
        required: ["correctedFrench", "englishTranslation", "explanation", "mistakes", "isPerfect"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  const result = JSON.parse(text);
  return {
    ...result,
    originalInput: input,
  };
};

export const playFrenchSpeech = async (text: string): Promise<void> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is usually good for clarity
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data received");
    }

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContextClass({ sampleRate: 24000 });
    
    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      audioContext,
      24000, 
      1
    );

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start(0);

  } catch (error) {
    console.error("Error playing audio:", error);
    throw error;
  }
};
