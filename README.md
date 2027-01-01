# 리디오

기분과 취향을 받아 책과 추천 음성을 제공하는 로컬 개발 프로젝트입니다.

## Windows에서 시작하기

Python 3.12 기준으로 Readio 폴더에서 실행합니다.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8080
```

- 홈 http://127.0.0.1:8080/
- 입력 검증 http://127.0.0.1:8080/recommend/input/
- 테스트 ` .\.venv\Scripts\python.exe manage.py test recommend `

## 구현 범위

Django에서 사용자가 입력한 추천 요청과 기분 선택을 ModelForm으로 검증한 뒤 로컬 SQLite에 저장합니다. 재추천은 기존 요청을 사용합니다. 실제 개인정보는 입력하지 마세요. 계정별 접근 제어가 없는 개발용 버전입니다. OneDrive에 있는 경우 DB도 동기화될 수 있습니다.

index.html을 직접 열면 서버 저장 없이 미리볼 수 있습니다. 두 모드 모두 6권의 키워드 추천과 미리 만든 음성 파일을 사용합니다. 닉네임과 서재는 브라우저별로 보관합니다. 실시간 모델 호출은 아직 연결하지 않았습니다.

추천은 app.js의 localPicks에서 처리합니다. 기분의 유사 표현과 제목, 작가, 장르를 비교하고 “소설 말고” 등의 간단한 제외 표현을 지원합니다. 외부 API 키나 모델 설치가 필요하지 않습니다. F702의 실제 LLM 연동은 미구현입니다.

## 카카오 도서 검색
Readio/.env에 KAKAO_REST_API_KEY를 설정합니다. 서버로 접속해 둘러보기에서 Enter 또는 카카오 책 검색을 누르면 검색어가 카카오에 전달됩니다. 실제 검색 결과를 담은 서재는 현재 브라우저에 저장되며 추천과 음성은 기존 6권에 한정됩니다. .env와 DB가 있는 루트는 Live Server 등으로 직접 제공하지 마세요.
## 오늘의 책과 둘러보기
Django로 열면 카카오에서 10개 테마의 도서를 조회하고 ISBN 및 제목·저자로 중복을 줄입니다. 정상 목록은 서버 메모리에 15분간 보관합니다. 기본 책장을 이용하는 추천은 로컬 규칙 기반이며 주제는 검색어 기반입니다. 기기에 한국어 로컬 음성이 있으면 상세 보기에서 책 소개를 들을 수 있습니다. 기존 녹음 6권은 별도 코너에 있습니다.
