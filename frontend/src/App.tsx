import { useMemo, useState } from "react";
import { generateDraftStory, generateImages, generateStory } from "./api";
import type { EmotionTone, Era, Genre, Scene, StoryGenerateRequest, Style } from "./types";
import sillaReference from "./assets/silla_reference.png";

const defaultStory = `2027년 재벌집 막내아들 처용이 여자친구와 헤어진 뒤 춤을 추다가 신라 헌강왕 시대로 타임슬립한다.
그곳에서 성골 여인과 사랑에 빠진다.`;

function buildLocalDraftStory(genre: Genre, era: Era, emotionTone: EmotionTone) {
  const openerByEra: Record<Era, string> = {
    modern: "서울의 비 내리는 밤,",
    silla: "신라의 달빛 아래,"
  };

  const conflictByGenre: Record<Genre, string> = {
    romance: "멀어졌던 두 사람은 다시 마주하고 감춰둔 마음을 천천히 꺼낸다.",
    fantasy: "처용은 시간의 균열에 빨려 들어가 잃어버린 운명의 단서를 찾아 나선다.",
    historical: "왕실의 비밀을 목격한 처용은 거대한 권력 다툼 속에서 선택을 강요받는다."
  };

  const toneByEmotion: Record<EmotionTone, string> = {
    sad: "서로를 향한 마음은 깊어지지만, 이별의 그림자도 함께 짙어진다.",
    dreamy: "현실과 꿈의 경계가 흐려지며 운명 같은 시선이 길게 이어진다.",
    tense: "작은 실수가 모든 것을 무너뜨릴 수 있는 긴장 속에서 마지막 결단이 다가온다."
  };

  return `${openerByEra[era]} 처용은 모든 것을 잃은 듯한 침묵 속에 선다. ${conflictByGenre[genre]} ${toneByEmotion[emotionTone]}`;
}

function App() {
  const [form, setForm] = useState<StoryGenerateRequest>({
    story: defaultStory,
    genre: "fantasy",
    cutCount: 8,
    style: "cinematic",
    era: "silla",
    emotionTone: "sad"
  });
  const [projectId, setProjectId] = useState<string>("");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const scenePreview = useMemo(() => scenes.slice(0, 6), [scenes]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await generateStory(form);
      setProjectId(response.projectId);
      setScenes(response.scenes);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function onAutoDraft() {
    setError("");
    setLoading(true);

    // Update immediately so users always see story changes on click.
    const fallbackStory = buildLocalDraftStory(form.genre, form.era, form.emotionTone);
    setForm((prev) => ({ ...prev, story: fallbackStory }));

    try {
      const story = await generateDraftStory({
        genre: form.genre,
        era: form.era,
        emotionTone: form.emotionTone
      });
      setForm((prev) => ({ ...prev, story }));
    } catch (submitError) {
      setError(submitError instanceof Error ? `${submitError.message} (로컬 초안으로 반영됨)` : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function onGenerateImages() {
    if (!projectId || !scenes.length) return;

    setError("");
    setImageLoading(true);
    try {
      const updatedScenes = await generateImages(projectId, scenes);
      setScenes(updatedScenes);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "오류가 발생했습니다.");
    } finally {
      setImageLoading(false);
    }
  }

  return (
    <main className="container">
      <header className="header">
        <h1>천년을 넘어 너에게</h1>
        <p>“너를 만나기 위해 천 년을 건넜다”</p>
      </header>

      <section className="panel">
        <div className="sillaGallery">
          <img className="sillaHero" src={sillaReference} alt="신라시대 판타지 레퍼런스" />
        </div>
      </section>

      <section className="panel">
        <h2>1) 스토리 입력</h2>
        <form className="form" onSubmit={onSubmit}>
          <label>
            기본 스토리
            <textarea
              value={form.story}
              onChange={(e) => setForm((prev) => ({ ...prev, story: e.target.value }))}
              rows={5}
            />
            <button type="button" disabled={loading} onClick={onAutoDraft}>
              기본 스토리 자동 생성
            </button>
          </label>

          <div className="row">
            <Select
              label="장르"
              value={form.genre}
              options={["romance", "fantasy", "historical"]}
              onChange={(value) => setForm((prev) => ({ ...prev, genre: value as Genre }))}
            />
            <Select
              label="컷 수"
              value={String(form.cutCount)}
              options={["8", "12", "20"]}
              onChange={(value) => setForm((prev) => ({ ...prev, cutCount: Number(value) as 8 | 12 | 20 }))}
            />
          </div>

          <div className="row">
            <Select
              label="이미지 스타일"
              value={form.style}
              options={["cinematic", "webtoon"]}
              onChange={(value) => setForm((prev) => ({ ...prev, style: value as Style }))}
            />
            <Select
              label="시대"
              value={form.era}
              options={["modern", "silla"]}
              onChange={(value) => setForm((prev) => ({ ...prev, era: value as Era }))}
            />
            <Select
              label="감정톤"
              value={form.emotionTone}
              options={["sad", "dreamy", "tense"]}
              onChange={(value) => setForm((prev) => ({ ...prev, emotionTone: value as EmotionTone }))}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "생성 중..." : "장면 생성"}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <h2>2) 장면 미리보기</h2>
        <button type="button" disabled={!projectId || imageLoading} onClick={onGenerateImages}>
          {imageLoading ? "이미지 생성 중..." : "이미지 생성"}
        </button>
        {!scenePreview.length ? (
          <p className="meta">아직 생성된 장면이 없습니다.</p>
        ) : (
          <div className="sceneGrid">
            {scenePreview.map((scene) => (
              <article key={scene.id} className="sceneCard">
                {scene.imageUrl ? (
                  <img className="sceneImage" src={scene.imageUrl} alt={`Scene ${scene.sceneNumber}`} />
                ) : (
                  <div className="scenePlaceholder">이미지 미생성</div>
                )}
                <h3>
                  Scene {scene.sceneNumber}. {scene.title}
                </h3>
                <p>{scene.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

interface SelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

function Select({ label, value, options, onChange }: SelectProps) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default App;
