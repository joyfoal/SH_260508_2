# CHEOYONG Studio

GPT API 기반 **시네마틱 그래픽 노블** 생성 웹앱 MVP입니다. 사용자가 스토리를 입력하면 장면을 나누고, 이미지·웹뷰까지 이어지는 흐름을 목표로 합니다.

## 저장소

- GitHub: [https://github.com/joyfoal/SH_260508_2](https://github.com/joyfoal/SH_260508_2)
- 클론: `git clone https://github.com/joyfoal/SH_260508_2.git`

로컬에 이미 코드가 있고 원격만 연결할 때:

```bash
cd /path/to/SH_260508_2_imsto
git init
git remote add origin https://github.com/joyfoal/SH_260508_2.git
git branch -M main
git add .
git commit -m "Initial commit: CHEOYONG Studio MVP"
git push -u origin main
```

(원격이 비어 있지 않다면 `git pull origin main --allow-unrelated-histories` 후 푸시하세요.)

## 문서

| 문서 | 설명 |
|------|------|
| [기획서.md](./기획서.md) | 제품 목표·범위·로드맵 |
| [소개서.md](./소개서.md) | 서비스 소개·타깃·차별점 |
| [기술명세서.md](./기술명세서.md) | 스택·API·배포·데이터 |

## 레포 구조

```
backend/     # Express API (Node + TypeScript)
frontend/    # React + Vite + TypeScript
```

## 빠른 시작 (로컬)

**백엔드** (기본 포트 `4000`)

```bash
cd backend
npm install
npm run build
npm run start
```

헬스체크: `http://localhost:4000/api/health`

**프론트엔드**

```bash
cd frontend
npm install
npm run dev
```

개발 시 API 주소는 `VITE_API_BASE_URL`로 지정할 수 있습니다. 미지정 시 개발 모드에서는 `http://localhost:4000`을 사용합니다.

```bash
VITE_API_BASE_URL=http://localhost:4000 npm run dev
```

## 빌드

```bash
cd frontend && npm run build && npm run lint
cd backend && npm run build
```

## 배포 (Vercel)

- `backend/`: Serverless 함수(`api/[...path].ts`) + `vercel.json` 구성
- `frontend/`: 정적 빌드 + 환경 변수 `VITE_API_BASE_URL`에 백엔드 URL 설정

자세한 API·스택은 [기술명세서.md](./기술명세서.md)를 참고하세요.

## 라이선스

프로젝트 정책에 맞게 별도 지정하세요.
