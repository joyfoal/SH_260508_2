export type Genre = "romance" | "fantasy" | "historical";
export type Style = "cinematic" | "webtoon";
export type Era = "modern" | "silla";
export type EmotionTone = "sad" | "dreamy" | "tense";

export interface StoryGenerateRequest {
  story: string;
  genre: Genre;
  cutCount: 8 | 12 | 20;
  style: Style;
  era: Era;
  emotionTone: EmotionTone;
}

export interface Scene {
  id: string;
  sceneNumber: number;
  title: string;
  description: string;
  emotion: string;
  dialogue: string[];
  visualKeywords: string[];
  prompt?: string;
  imageUrl?: string;
}

export interface Project {
  id: string;
  title: string;
  genre: Genre;
  style: Style;
  cutCount: number;
  era: Era;
  emotionTone: EmotionTone;
  sourceStory: string;
}
