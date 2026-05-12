import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { z } from "zod";
import {
  createImageJob,
  createProjectFromStory,
  getJobStatusByProjectId,
  getProject,
  upsertPrompts
} from "./store.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const storyGenerateSchema = z.object({
  story: z.string().min(10),
  genre: z.enum(["romance", "fantasy", "historical"]),
  cutCount: z.union([z.literal(8), z.literal(12), z.literal(20)]),
  style: z.enum(["cinematic", "webtoon"]),
  era: z.enum(["modern", "silla"]),
  emotionTone: z.enum(["sad", "dreamy", "tense"])
});

const promptGenerateSchema = z.object({
  projectId: z.string().uuid(),
  sceneIds: z.array(z.string().uuid()).min(1)
});

const imageGenerateSchema = z.object({
  projectId: z.string().uuid(),
  sceneIds: z.array(z.string().uuid()).min(1),
  provider: z.literal("gpt-image")
});

const draftStorySchema = z.object({
  genre: z.enum(["romance", "fantasy", "historical"]),
  era: z.enum(["modern", "silla"]),
  emotionTone: z.enum(["sad", "dreamy", "tense"])
});

function buildDraftStory(input: z.infer<typeof draftStorySchema>) {
  const openerByEra = {
    modern: "서울의 차가운 네온 아래,",
    silla: "신라의 달빛이 흐르는 궁궐 아래,"
  } as const;

  const conflictByGenre = {
    romance: "오해로 멀어진 두 사람은 다시 마주치고, 숨겨둔 마음을 꺼내기 시작한다.",
    fantasy: "한 번의 춤으로 시간의 문이 열리고, 주인공은 잃어버린 운명을 되찾기 위한 여정을 시작한다.",
    historical: "권력 다툼의 소용돌이 속에서 주인공은 금지된 진실을 목격하고 선택의 기로에 선다."
  } as const;

  const toneByEmotion = {
    sad: "끝내 닿지 못할까 두려우면서도, 서로를 향한 마음만은 점점 선명해진다.",
    dreamy: "현실과 꿈의 경계가 흐려지고, 운명처럼 겹쳐진 두 사람의 시선이 시간을 멈춘다.",
    tense: "작은 실수 하나가 모든 것을 무너뜨릴 수 있는 밤, 두 사람은 마지막 결단을 내린다."
  } as const;

  return `${openerByEra[input.era]} 처용은 모든 것을 잃은 듯한 밤을 보낸다. ${conflictByGenre[input.genre]} ${toneByEmotion[input.emotionTone]}`;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "CHEOYONG Studio backend" });
});

app.post("/api/story/draft", (req, res) => {
  const parsed = draftStorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  return res.json({ story: buildDraftStory(parsed.data) });
});

app.post("/api/story/generate", (req, res) => {
  const parsed = storyGenerateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const record = createProjectFromStory(parsed.data);
  return res.json({
    projectId: record.project.id,
    project: record.project,
    scenes: record.scenes
  });
});

app.post("/api/prompt/generate", (req, res) => {
  const parsed = promptGenerateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const prompts = upsertPrompts(parsed.data.projectId, parsed.data.sceneIds);
  if (!prompts) {
    return res.status(404).json({ error: "Project not found" });
  }

  return res.json({ prompts });
});

app.post("/api/image/generate", (req, res) => {
  const parsed = imageGenerateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const job = createImageJob(parsed.data.projectId, parsed.data.sceneIds);
  if (!job) {
    return res.status(404).json({ error: "Project not found" });
  }

  return res.json(job);
});

app.get("/api/project/:id", (req, res) => {
  const idSchema = z.string().uuid();
  const parsedId = idSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return res.status(400).json({ error: "Invalid project id" });
  }

  const record = getProject(parsedId.data);
  if (!record) {
    return res.status(404).json({ error: "Project not found" });
  }

  return res.json({
    project: record.project,
    scenes: record.scenes,
    jobStatus: getJobStatusByProjectId(record.project.id)
  });
});

export default app;
