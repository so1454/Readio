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

별도 터미널에서 추천 서버를 실행합니다.

    .\.venv\Scripts\python.exe -m uvicorn proxy.main:app --host 127.0.0.1 --port 8081

## 환경 설정

Readio 폴더의 .env에 KAKAO_REST_API_KEY와 임의의 긴 DJANGO_SECRET_KEY를 설정합니다. Django 키를 생략하면 서버 재시작 시 세션이 무효화될 수 있습니다. .env와 DB가 있는 폴더를 Live Server로 제공하지 마세요. OneDrive 동기화 시 DB와 키도 동기화될 수 있습니다.

## 추천과 서재

- Django가 카카오 도서 검색에서 10개 주제에서 총 최대 180권을 모아 중복을 줄이고 정상 목록을 15분간 캐시합니다. 주제는 검색어 기반입니다.
- FastAPI가 제목, 저자, 장르와 기분에 가중치를 주고 두 글자 단위 코사인 유사도를 더합니다. 적합도는 최대 100점이며 통계적 확률을 뜻하지 않습니다. 유료 AI나 LLM은 사용하지 않습니다.
- 추천 서버가 꺼지면 브라우저의 규칙 기반 추천으로 전환합니다. 카카오 목록이 없으면 녹음이 있는 기본 6권을 사용합니다. 한국어 로컬 음성을 지원하는 기기에서는 카카오 책 소개도 들을 수 있습니다.
- 오른쪽 위 프로필에서 가입하고 로그인하면 계정별 서재와 최근 요청 20개가 표시됩니다. 서버 추천에 성공하면 첫 결과와 점수도 저장합니다. 비회원 서재는 브라우저에 따로 보관합니다. 비회원 요청 문구도 개발용 SQLite에 저장되므로 민감한 정보는 입력하지 마세요.
