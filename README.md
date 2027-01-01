<div align="center">

<img src="assets/readio-walk.svg" width="76" alt="걷는 책 캐릭터">

# 리디오 · Readio

**오늘은 무슨 책?**

오늘의 기분과 내 서재를 바탕으로 책을 추천하고, 추천 근거를 보여주는 웹 서비스

`Python 3.12`　`Django`　`FastAPI`　`SQLite`　`JavaScript`　`Kakao 책 검색`

[화면 둘러보기](#화면-둘러보기) · [추천 방식](#추천-방식) · [백엔드 설계](#백엔드-설계) · [로컬 실행](#로컬-실행) · [테스트](#테스트)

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

## 테스트

```powershell
.\.venv\Scripts\python.exe manage.py test recommend
```

입력 검증, 검색, 계정 간 격리, 동시 수정 충돌, 개인화 순위와 제외 조건 등을 검증합니다.

## 구현 범위

도서 추천 과제에서 출발해 개인 서재와 추천 순위 계산을 확장한 로컬 프로젝트입니다. 추천에는 유료 AI 호출이 필요하지 않습니다. 원 과제의 LLM 기반 추천·안전성 판정·모델 라우팅, 표지 생성·분석, 외부 TTS API는 구현 범위에서 제외했습니다.

비회원 서재는 브라우저에 보관합니다. 추천 요청 문구는 비회원도 SQLite에 저장되므로 민감한 정보는 입력하지 마세요.
