from itertools import zip_longest
from concurrent.futures import ThreadPoolExecutor
from threading import Lock
from django.core.cache import cache

import json
import os
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST
from dotenv import dotenv_values


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def search_kakao(query, page, key, size=12):
    params = urlencode({"query": query, "page": page, "size": size})
    req = Request(
        "https://dapi.kakao.com/v3/search/book?" + params,
        headers={"Authorization": "KakaoAK " + key},
    )
    with build_opener(NoRedirect).open(req, timeout=8) as response:
        data = json.load(response)
    fields = ("title", "authors", "publisher", "datetime", "isbn", "thumbnail", "contents", "url")
    return {
        "books": [{k: book.get(k) for k in fields} for book in data["documents"]],
        "more": not data["meta"]["is_end"] and page < 50,
    }


def read_key():
    return os.getenv("KAKAO_REST_API_KEY") or dotenv_values(
        settings.BASE_DIR / ".env", encoding="utf-8-sig", interpolate=False
    ).get("KAKAO_REST_API_KEY")


@require_POST
@never_cache
def search(request):
    query = request.POST.get("query", "").strip()
    try:
        page = int(request.POST.get("page", "1"))
    except ValueError:
        page = 0
    if not 1 <= len(query) <= 100 or not 1 <= page <= 50:
        return JsonResponse({"error": "검색어는 1~100자로 입력해 주세요."}, status=400)
    key = read_key()
    if not key:
        return JsonResponse({"error": "서버의 카카오 키 설정을 확인해 주세요."}, status=503)
    try:
        return JsonResponse(search_kakao(query, page, key.strip()))
    except HTTPError as error:
        message = {
            401: "카카오 REST API 키를 확인해 주세요.",
            403: "카카오 검색 권한을 확인해 주세요.",
            429: "검색 한도에 도달했어요. 잠시 후 다시 시도해 주세요.",
        }.get(error.code, "카카오 검색을 잠시 이용할 수 없어요.")
        return JsonResponse({"error": message}, status=503)
    except (OSError, ValueError, KeyError, TypeError):
        return JsonResponse({"error": "도서 검색에 연결할 수 없어요. 다시 시도해 주세요."}, status=502)


# These are discovery themes, not official bookstore categories.
TOPICS = [
    ("위로 에세이", "에세이", "위로"),
    ("추리 소설", "추리", "몰입"),
    ("사랑 시집", "시집", "설렘"),
    ("습관", "자기계발", "성장"),
    ("철학", "인문학", "사색"),
    ("여행 에세이", "여행", "위로"),
    ("우주 과학", "과학", "몰입"),
    ("로맨스 소설", "소설", "설렘"),
    ("심리학", "심리", "성장"),
    ("한국 소설", "소설", "사색"),
]
_lock = Lock()


def topic_books(topic, key):
    query, genre, mood = topic
    try:
        rows = search_kakao(query, 1, key, size=26)["books"]
    except (OSError, ValueError, KeyError, TypeError):
        return []
    return [dict(b, genre=genre, mood=mood, topic=query) for b in rows
            if b.get("title") and b.get("authors") and b.get("thumbnail")
            and b.get("isbn") and b.get("contents")
            and not any(x in b["title"] for x in ("세트", "문제집", "기출", "수능", "교과서", "전집"))]


def mix_topics(groups):
    seen, titles, result = set(), set(), []
    for row in zip_longest(*groups):
        for book in row:
            if not book:
                continue
            isbn = book["isbn"].split()[-1]
            title = ("".join(book["title"].split("(")[0].split()), book["authors"][0])
            if isbn in seen or title in titles:
                continue
            seen.add(isbn)
            titles.add(title)
            result.append(book)
            if len(result) == 180:
                return result
    return result


@require_POST
@never_cache
def discover(request):
    key = read_key()
    if not key:
        return JsonResponse({"error": "도서 검색 설정을 확인해 주세요."}, status=503)
    with _lock:
        data = cache.get("readio:discovery")
        if data is None:
            with ThreadPoolExecutor(max_workers=5) as pool:
                groups = list(pool.map(lambda topic: topic_books(topic, key), TOPICS))
            data = {"books": mix_topics(groups), "partial": not all(groups)}
            cache.set("readio:discovery", data, 60 if data["partial"] else 900)
    return JsonResponse(data, status=200 if data["books"] else 503)
