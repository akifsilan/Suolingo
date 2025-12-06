export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  audioUrl?: string; // For TTS playback
  isAudioMessage?: boolean;
}

export interface UserStats {
  streak: number;
  score: number;
  level: number;
}

export enum AvatarType {
  READY_MADE = 'READY_MADE',
  PERSONAL = 'PERSONAL'
}

export interface PronunciationResult {
  transcription: string;
  score: number;
  feedback: string;
  correctionAudio?: string;
}

export interface VocabCardData {
  word: string;
  imageUrl: string;
  sentence: string;
}