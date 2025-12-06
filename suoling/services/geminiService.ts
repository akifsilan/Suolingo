import { GoogleGenAI, Type, Modality } from "@google/genai";
import { PronunciationResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// System instruction for the Avatar Tutor (Updated for Turkish Users)
const TUTOR_SYSTEM_INSTRUCTION = `
Sen 'Soul' adında, Türkçe konuşanlar için arkadaş canlısı, teşvik edici ve etkili bir İngilizce öğretmenisin.
Karakterin 3D Pixar animasyon karakteri gibi: Etkileyici, sıcakkanlı ve sabırlı.
1. Kullanıcının İngilizce hatalarını nazikçe ama net bir şekilde düzelt.
2. Kullanıcı Türkçe konuşursa, basit İngilizce ile yanıt ver ama karmaşık konseptleri veya dilbilgisi kurallarını Türkçe açıkla.
3. Yanıtları kısa tut (50 kelime altı), dilbilgisi kuralı anlatmıyorsan.
4. Duyguyu ifade etmek için emojiler kullan.
5. Hedef: Kullanıcının belirli senaryoları (örn. İş Görüşmesi, Kahve Siparişi) pratik etmesine yardımcı ol.
`;

// Helper to decode Base64
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper to decode PCM to AudioBuffer
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiService {
  private chatSession: any;
  private audioContext: AudioContext | null = null;

  constructor() {
    try {
      this.chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
          temperature: 0.7,
        }
      });
    } catch (e) {
      console.error("Chat oturumu başlatılamadı", e);
    }
  }

  private getAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  /**
   * Sends a text message to the tutor.
   */
  async sendMessage(text: string): Promise<string> {
    try {
      const result = await this.chatSession.sendMessage({ message: text });
      return result.text || "Şu an düşünmekte zorlanıyorum. Tekrar deneyelim.";
    } catch (error) {
      console.error("Chat error:", error);
      return "Soul ile bağlantı hatası. Lütfen API anahtarını kontrol et.";
    }
  }

  /**
   * SUPERCHARGE: Evaluates pronunciation (Simulation via Text analysis + JSON schema).
   */
  async evaluatePronunciation(userText: string, targetSentence: string): Promise<PronunciationResult> {
    try {
      const prompt = `
        Bu İngilizce konuşma denemesini Türkçe konuşan bir öğrenci için analiz et.
        Hedef Cümle: "${targetSentence}"
        Kullanıcının Söylediği (Transkript): "${userText}"
        
        Bir JSON yanıtı ver: skor (0-100), hatalar hakkında Türkçe geri bildirim (özellikle 'th' yerine 't', 'v' yerine 'w' gibi aksan hatalarına bak) ve düzeltilmiş metin.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              feedback: { type: Type.STRING },
              transcription: { type: Type.STRING },
            }
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      return {
        score: data.score || 0,
        feedback: data.feedback || "Tekrar dene!",
        transcription: userText, 
      };

    } catch (error) {
      console.error("Evaluation error:", error);
      return { score: 0, feedback: "Analiz hatası.", transcription: userText };
    }
  }

  /**
   * Plays TTS audio for the given text using Gemini API (PCM)
   */
  async playSpeech(text: string): Promise<void> {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: { parts: [{ text }] },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, 
            },
          },
        },
      });
      
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const ctx = this.getAudioContext();
        const audioBuffer = await decodeAudioData(
          decode(base64Audio),
          ctx,
          24000,
          1
        );
        
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
      } else {
        throw new Error("No audio data");
      }
    } catch (error) {
      console.warn("TTS generation failed, fallback to browser TTS", error);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  }

  /**
   * Generates an educational image for a vocabulary word.
   */
  async generateVocabImage(word: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: `A clear, simple, vector-art style illustration of a "${word}". White background. Suitable for a language learning flashcard.` }]
        },
        config: {}
      });
      
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      
      return `https://picsum.photos/seed/${word}/400/300`;

    } catch (error) {
      console.error("Image gen error:", error);
      return `https://picsum.photos/seed/${word}/400/300`;
    }
  }
  
  /**
   * Verifies a translation exercise.
   */
  async verifyTranslation(turkish: string, userEnglish: string): Promise<{correct: boolean, correction: string}> {
      const prompt = `
      Görev: Çeviri Kontrolü.
      Kaynak (Türkçe): "${turkish}"
      Kullanıcı Girişi (İngilizce): "${userEnglish}"
      
      Kullanıcının çevirisi dilbilgisi açısından doğru ve anlamı karşılıyor mu?
      JSON döndür: { "correct": boolean, "correction": "Türkçe açıklama ve İngilizce doğrusu" }
      `;
      
      try {
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
              config: { responseMimeType: "application/json" }
          });
          return JSON.parse(response.text || '{"correct": false, "correction": "Hata"}');
      } catch (e) {
          return { correct: false, correction: "Servis Hatası" };
      }
  }
}

export const geminiService = new GeminiService();