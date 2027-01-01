<div align="center">

<img src="assets/readio-walk.svg" width="76" alt="걷는 책 캐릭터">

# 리디오 · Readio

**오늘은 무슨 책?**

오늘의 기분과 내 서재를 바탕으로 책을 추천하고, 추천 근거를 보여주는 웹 서비스

`Python 3.12`　`Django`　`FastAPI`　`SQLite`　`JavaScript`　`Kakao 책 검색`

[화면 둘러보기](#화면-둘러보기) · [추천 방식](#추천-방식) · [백엔드 설계](#백엔드-설계) · [로컬 실행](#로컬-실행) · [AI 설정](#선택형-ai-기능) · [테스트](#테스트)

</div>

![PC 홈에서 문장으로 추천을 요청하거나 다섯 가지 기분을 고르는 화면](docs/screens/home.jpg)

## 화면 둘러보기

| 기분으로 시작하기 | 책 둘러보기 | 추천 듣기 |
| :---: | :---: | :---: |
| <img src="docs/screens/mobile.jpg" width="285" alt="모바일 홈의 기분 선택 카드"> | <img src="docs/screens/browse.jpg" width="285" alt="장르 필터와 도서 검색 결과"> | <img src="docs/screens/audio.jpg" width="285" alt="불편한 편의점 추천 음성 재생 화면"> |
| 문장 입력 · 기분 선택 | 장르 검색 · 서재 저장 | 배속 조절 · 5초 이동 |

기본 6권은 녹음된 추천을 제공합니다. 한국어 로컬 음성을 지원하는 기기에서는 카카오 도서의 소개 글도 들을 수 있습니다.

## 추천 방식

> 소설 말고 위로가 되는 에세이

![적합도 87점으로 에세이 당신에게 위로가 되었으면 좋겠습니다를 추천한 실제 화면](docs/screens/match.jpg)

이 요청에서는 소설을 후보에서 제외하고 **에세이**와 **위로**에 가중치를 줍니다. 화면의 87점은 조건 일치도와 문장 유사도를 합친 점수입니다. 도서 목록에 따라 결과가 달라집니다.

| 단계 | 판단 기준 |
| --- | --- |
| 1. 후보 선택 | 제외 표현을 먼저 적용하고 직접 지정한 제목과 명시적인 키워드 일치를 우선합니다. |
| 2. 기본 점수 | 제목·작가·장르·기분의 가중치에 두 글자 단위 코사인 유사도를 더합니다. |
| 3. 개인화 | 서재의 작가·장르·기분에 최대 10점, 최근 요청 10개의 일치 횟수에 최대 5점을 더합니다. |
| 4. 정렬 | 같은 우선순위에서는 이미 담은 책보다 새 책을 먼저 보여줍니다. 표시 점수의 상한은 100점입니다. |

**개인화 체험**　프로필에서 가입한 뒤 선호하는 작가의 책을 서재에 담고 “오늘 읽을 책 추천”을 입력해 보세요. 조건이 맞으면 추천 근거에 서재 작가나 장르가 표시됩니다. [취향 데이터 구성](recommend/preferences.py) · [점수 계산](proxy/main.py) · [계정별 비교 테스트](recommend/test_personal.py)

## 백엔드 설계

```mermaid
flowchart LR
    UI["웹 브라우저"] -->|추천 요청| D["Django"]
    D <-->|계정 · 서재 · 이력| DB[(SQLite)]
    D <-->|도서 검색| K["Kakao"]
    D <-->|선택형 AI 요청| A["OpenAI 또는 Gemini"]
    D -->|후보 도서 · 취향| F["FastAPI"]
    F -->|순위 · 점수 · 근거| D
```

| 문제 | 구현 |
| --- | --- |
| 도서 목록을 열 때마다 반복되는 검색 | 10개 주제에서 최대 180권을 모아 중복을 제거합니다. 정상 목록은 15분, 일부 실패한 목록은 1분간 캐시합니다. |
| 추천 서버 응답 지연 | FastAPI 호출 제한 시간을 2초로 설정했습니다. 실패하면 브라우저가 기본 추천을 제공하고 카카오 목록도 없으면 기본 6권을 사용합니다. |
| 여러 탭에서 같은 서재 수정 | 저장할 때 버전 번호를 비교해 오래된 요청에는 HTTP 409를 반환합니다. |

## 로컬 실행

Windows PowerShell과 Python 3.12 기준입니다. 저장소 루트에서 실행합니다.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
```

루트에 `.env`를 생성하고 아래 값을 채웁니다. 카카오 키를 생략하면 기본 6권만 사용할 수 있습니다. Django 키는 `python -c "import secrets; print(secrets.token_urlsafe(48))"`로 생성할 수 있습니다.

```dotenv
KAKAO_REST_API_KEY=
DJANGO_SECRET_KEY=
```

**터미널 1 · 추천 API**

```powershell
.\.venv\Scripts\python.exe -m uvicorn proxy.main:app --host 127.0.0.1 --port 8081
```

**터미널 2 · 웹 서비스**

```powershell
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8080
```

[리디오 홈](http://127.0.0.1:8080/) · [계정](http://127.0.0.1:8080/account/) · [API 문서](http://127.0.0.1:8081/docs)

`.env`와 DB가 있는 폴더를 정적 서버로 공개하지 마세요. OneDrive 폴더에서는 두 파일이 동기화될 수 있습니다.

## 선택형 AI 기능

기본 검색과 추천은 AI 키 없이 실행됩니다. AI 기능을 시험하려면 기존 `.env`에서 아래 항목만 설정하고 Django를 재시작합니다. 처음 설정할 때는 [.env.example](.env.example)을 참고하세요.

```dotenv
AI_ENABLED=true
AI_PROVIDER=openai
OPENAI_API_KEY=
GEMINI_API_KEY=
```

- **OpenAI**를 쓰려면 `OPENAI_API_KEY`를 채웁니다. **Gemini**는 `AI_PROVIDER=gemini`로 바꾸고 `GEMINI_API_KEY`만 채웁니다. 키를 Git에 올리지 마세요.
- 필요하면 `AI_TEXT_MODEL`, `AI_IMAGE_MODEL`, `AI_VOICE_MODEL`로 [기본 모델](recommend/ai.py)을 교체합니다. 제공자를 바꿀 때는 이 값들을 비우거나 호환 모델로 변경하세요.
- 모델별 권한과 요금이 다릅니다. AI 버튼을 누르면 외부로 데이터가 전송되고 요금이 발생할 수 있습니다. `AI_ENABLED=false`로 끄고 Django를 재시작할 수 있습니다.

| 화면에서 선택할 기능 | 제공자에게 보내는 정보 | 결과 |
| --- | --- | --- |
| 추천 결과 → AI로 한 권 고르기 | 현재 요청, 취향순 상위 최대 5권의 도서 정보 | 후보 중 한 권과 한국어 추천 이유 |
| AI 음성 듣기 | 생성한 추천 이유 | AI 합성 음성 재생 |
| AI 표지 만들기 | 추천 도서 제목 | 실제 표지와 별개인 일러스트 시안 |
| 홈 → 책 표지로 알아보기 | 선택한 표지 사진을 JPEG로 재인코딩한 이미지 | 보이는 제목·작가·분위기 설명 |

**데이터와 비용 관리**  Django에서 서버 키를 사용합니다. 계정 식별자, 서재 전체, 과거 요청 원문은 제공자에게 보내지 않습니다. 업로드는 JPEG·PNG·WebP 정지 이미지로 3MB, 1,200만 화소까지 받습니다. 개인정보가 보이는 사진은 사용하지 마세요.

동일 세션의 같은 요청 결과는 메모리에 15분간 캐시합니다. 음성·표지는 30분 유효한 세션별 추천 토큰이 필요합니다. 프로세스당 60초 동안 새 AI 요청을 12회까지 처리하며, 이 제한은 운영 환경의 사용자별 과금 한도를 대신하지 않습니다.

**응답 검증**  추천과 표지 분석은 같은 모델 응답 안에서 안전 여부를 확인합니다. 허용 판정이 없거나 후보 밖의 도서를 고르면 결과를 거부합니다. 모델 장애 시 기본 추천은 유지됩니다. 독립적인 안전성 분류 모델은 사용하지 않습니다.

**검증 범위**  두 제공자의 모의 응답으로 요청 처리와 실패 경로를 테스트했습니다. 모바일 화면도 모의 응답으로 확인했습니다. 실제 키로 모델 호출, 음질, 이미지 품질과 계정별 사용 권한은 확인하지 않았습니다.

[OpenAI 음성](https://developers.openai.com/api/docs/guides/text-to-speech) · [OpenAI 이미지](https://developers.openai.com/api/docs/guides/image-generation) · [Gemini 음성](https://ai.google.dev/gemini-api/docs/speech-generation) · [Gemini 이미지](https://ai.google.dev/gemini-api/docs/image-generation)

## 테스트

```powershell
.\.venv\Scripts\python.exe manage.py test recommend
```

입력 검증, 검색, 계정 간 격리, 동시 수정 충돌, 개인화 순위와 제외 조건 등을 검증합니다.

## 구현 범위

도서 추천 과제에서 출발해 개인 서재와 추천 순위 계산을 확장한 로컬 프로젝트입니다. 기본 추천은 무료로 실행되며 선택형 AI는 Django에서 연결합니다. 원 과제의 자동 모델 등급 선택과 자동 이미지 라우팅은 구현하지 않았습니다.

비회원 서재는 브라우저에 보관합니다. 추천 요청 문구는 비회원도 SQLite에 저장되므로 민감한 정보는 입력하지 마세요.
