import { randomUUID } from "node:crypto";
import type { Project, Scene, StoryGenerateRequest } from "./types.js";

interface ProjectRecord {
  project: Project;
  scenes: Scene[];
}

const projectStore = new Map<string, ProjectRecord>();
const jobStore = new Map<string, { id: string; status: string; projectId: string }>();

const fallbackTitles = ["배신", "타임슬립", "운명적 만남", "갈등", "고백", "선택"];

function buildScenePlaceholderDataUrl(sceneNumber: number) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1440' viewBox='0 0 1080 1440'>
  <defs>
    <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='#0f172a'/>
      <stop offset='100%' stop-color='#1f2937'/>
    </linearGradient>
  </defs>
  <rect width='1080' height='1440' fill='url(#bg)'/>
  <circle cx='890' cy='200' r='180' fill='rgba(251,191,36,0.15)'/>
  <text x='540' y='640' text-anchor='middle' fill='#fef3c7' font-size='72' font-family='serif'>CHEOYONG Studio</text>
  <text x='540' y='760' text-anchor='middle' fill='#fcd34d' font-size='96' font-family='serif'>Scene ${sceneNumber}</text>
  <text x='540' y='850' text-anchor='middle' fill='#d1d5db' font-size='36' font-family='sans-serif'>Image Placeholder</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createProjectFromStory(input: StoryGenerateRequest): ProjectRecord {
  const projectId = randomUUID();
  const project: Project = {
    id: projectId,
    title: "Untitled CHEOYONG Project",
    genre: input.genre,
    style: input.style,
    cutCount: input.cutCount,
    era: input.era,
    emotionTone: input.emotionTone,
    sourceStory: input.story
  };

  const scenes: Scene[] = Array.from({ length: input.cutCount }).map((_, index) => ({
    id: randomUUID(),
    sceneNumber: index + 1,
    title: fallbackTitles[index % fallbackTitles.length],
    description: `${index + 1}번 장면: ${input.story.slice(0, 80)}...`,
    emotion: input.emotionTone,
    dialogue: ["..."],
    visualKeywords: [input.style, input.era, input.genre]
  }));

  const record = { project, scenes };
  projectStore.set(projectId, record);
  return record;
}

export function getProject(projectId: string): ProjectRecord | undefined {
  return projectStore.get(projectId);
}

export function upsertPrompts(projectId: string, sceneIds: string[]) {
  const record = projectStore.get(projectId);
  if (!record) return undefined;

  record.scenes = record.scenes.map((scene) => {
    if (!sceneIds.includes(scene.id)) return scene;
    return {
      ...scene,
      prompt: `cinematic korean fantasy, ${scene.emotion} mood, scene ${scene.sceneNumber}, dramatic lighting`
    };
  });

  return record.scenes
    .filter((scene) => sceneIds.includes(scene.id))
    .map((scene) => ({ sceneId: scene.id, prompt: scene.prompt ?? "" }));
}

export function createImageJob(projectId: string, sceneIds: string[]) {
  const record = projectStore.get(projectId);
  if (!record) return undefined;

  const jobId = randomUUID();
  jobStore.set(jobId, { id: jobId, status: "queued", projectId });

  record.scenes = record.scenes.map((scene) =>
    sceneIds.includes(scene.id)
      ? { ...scene, imageUrl: buildScenePlaceholderDataUrl(scene.sceneNumber) }
      : scene
  );

  jobStore.set(jobId, { id: jobId, status: "done", projectId });
  return { jobId, status: "queued" };
}

export function getJobStatusByProjectId(projectId: string) {
  const job = [...jobStore.values()].find((entry) => entry.projectId === projectId);
  return job ?? { status: "idle" };
}
