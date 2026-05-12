import type { Scene, StoryDraftRequest, StoryGenerateRequest, StoryGenerateResponse } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? "http://localhost:4000" : "");
const REQUEST_TIMEOUT_MS = 15000;

async function fetchWithTimeout(input: string, init?: RequestInit) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("요청 시간이 초과되었습니다. 백엔드 연결 상태를 확인해주세요.", {
        cause: error
      });
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateStory(payload: StoryGenerateRequest): Promise<StoryGenerateResponse> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/story/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("스토리 생성에 실패했습니다.");
  }

  return response.json() as Promise<StoryGenerateResponse>;
}

export async function generateDraftStory(payload: StoryDraftRequest): Promise<string> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/story/draft`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("기본 스토리 생성에 실패했습니다.");
  }

  const data = (await response.json()) as { story: string };
  return data.story;
}

export async function generateImages(projectId: string, scenes: Scene[]): Promise<Scene[]> {
  const sceneIds = scenes.map((scene) => scene.id);
  if (!sceneIds.length) return scenes;

  const promptResponse = await fetchWithTimeout(`${API_BASE_URL}/api/prompt/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ projectId, sceneIds })
  });

  if (!promptResponse.ok) {
    throw new Error("프롬프트 생성에 실패했습니다.");
  }

  const imageResponse = await fetchWithTimeout(`${API_BASE_URL}/api/image/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ projectId, sceneIds, provider: "gpt-image" })
  });

  if (!imageResponse.ok) {
    throw new Error("이미지 생성에 실패했습니다.");
  }

  const projectResponse = await fetchWithTimeout(`${API_BASE_URL}/api/project/${projectId}`);
  if (!projectResponse.ok) {
    throw new Error("프로젝트 조회에 실패했습니다.");
  }

  const projectData = (await projectResponse.json()) as { scenes: Scene[] };
  return projectData.scenes;
}
