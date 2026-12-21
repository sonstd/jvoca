# JLPT 단어장

`words/` 폴더의 단어 데이터로 N5 ~ N3 어휘를 학습하고 테스트하는 웹 앱입니다.

## 처음 실행하기

1. 패키지를 설치합니다.

   ```bash
   npm install
   ```

2. `.env.example`을 `.env.local`로 복사하고 `AUTH_SECRET`에 임의의 긴 문자열을 넣습니다. (`npx auth secret`으로 만들 수 있습니다.)

3. 아래 안내에 따라 구글 로그인을 설정합니다.

4. 개발 서버를 실행하고 http://localhost:3000 을 엽니다.

   ```bash
   npm run dev
   ```

## 구글 로그인 설정

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials)에서 프로젝트를 만들고 OAuth 동의 화면을 구성합니다.
2. **사용자 인증 정보 만들기 → OAuth 클라이언트 ID → 웹 애플리케이션**을 선택합니다.
3. **승인된 리디렉션 URI**에 다음 주소를 추가합니다.
   - 개발: `http://localhost:3000/api/auth/callback/google`
   - 배포: `https://<도메인>/api/auth/callback/google`
4. 발급된 클라이언트 ID와 보안 비밀번호를 `.env.local`의 `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`에 입력하고 서버를 다시 시작합니다.

동의 화면이 "테스트" 상태이면 테스트 사용자로 등록한 구글 계정만 로그인할 수 있습니다.

## 데이터 저장

학습 진행 상황과 테스트 기록은 구글 계정별로 libSQL(SQLite) 데이터베이스에 저장됩니다.

- 기본값은 프로젝트의 `data/app.db` 파일이며, 테이블은 자동으로 만들어집니다.
- Vercel처럼 디스크가 유지되지 않는 곳에 배포할 때는 [Turso](https://turso.tech) 데이터베이스를 만들고 `DATABASE_URL`, `DATABASE_AUTH_TOKEN`을 설정하세요.

## 단어 데이터

`words/<레벨>/<레벨>_part<번호>.json` 파일을 서버 시작 시 읽습니다. 파일을 추가하거나 수정한 뒤에는 서버를 다시 시작하세요(배포 환경에서는 다시 빌드). `id`는 전체에서 겹치지 않아야 하며, 이미 사용 중인 `id`는 바꾸지 마세요. 진행 상황이 `id`로 저장됩니다.

## 구조

| 경로 | 역할 |
| --- | --- |
| `auth.ts`, `proxy.ts` | 구글 로그인, 로그인하지 않은 접근 차단 |
| `lib/words.ts` | 단어 데이터 읽기 |
| `lib/store.ts` | 단어 순서, 학습 위치, 테스트 기록 저장 |
| `app/api/` | 화면에서 사용하는 API |
| `components/study-runner.tsx` | 학습 화면 |
| `components/quiz.tsx` | 테스트와 복습이 함께 쓰는 문제 화면 |
