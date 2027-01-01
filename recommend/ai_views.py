import hashlib
import json
import re
import secrets

from django.core.cache import cache
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST
from PIL import Image

from .ai import Provider, jpeg, provider
from .forms import RecommendationForm
from .preferences import SAMPLES


def failure(message, status=400):
    return JsonResponse({"error": message}, status=status)


def candidates(ids):
    rows = (cache.get("readio:discovery") or {}).get("books", [])
    catalog = {b["isbn"].split()[-1]: b for b in rows}
    for i, (title, author, genre, mood) in enumerate(SAMPLES):
        catalog["sample-"+str(i)] = dict(title=title, authors=[author], genre=genre, mood=mood)
    return [dict(id=k, title=catalog[k]["title"], authors=catalog[k]["authors"],
                 mood=catalog[k]["mood"], genre=catalog[k]["genre"],
                 summary=catalog[k].get("contents", "")[:180])
            for k in dict.fromkeys(ids) if k in catalog]


@require_POST
@never_cache
def assistant(request, action):
    name = provider()
    if not name:
        return failure("AI 기능이 꺼져 있어요.", 503)
    if action not in ("pick", "analyze", "cover", "speech"):
        return failure("지원하지 않는 요청이에요.")
    owner = request.session.setdefault("ai_scope", secrets.token_hex(16))
    scope = f"readio:{owner}:{request.user.pk}:{name}:"
    if action in ("speech", "cover"):
        token = request.POST.get("token", "")
        if not re.fullmatch("[a-f0-9]{32}", token):
            return failure("추천을 먼저 받아 주세요.")
        pick = cache.get(scope+token)
        if not pick:
            return failure("추천이 만료됐어요. 다시 추천받아 주세요.", 410)
        params = {"token": token}
    elif action == "analyze":
        upload = request.FILES.get("cover")
        if not upload or upload.size > 3*1024*1024:
            return failure("3MB 이하의 표지 사진을 선택해 주세요.")
        try:
            picture = jpeg(upload.read())
        except (ValueError, OSError, SyntaxError, Image.DecompressionBombError):
            return failure("JPEG, PNG, WebP 정지 이미지를 확인해 주세요.")
        params = {"image": hashlib.sha256(picture.encode()).hexdigest()}
    else:
        text = request.POST.get("text", "").strip()
        ids = request.POST.getlist("id")
        if not RecommendationForm({"request_text": text}).is_valid() or not 0 < len(ids) <= 5:
            return failure("요청과 후보 도서를 확인해 주세요.")
        books = candidates(ids)
        if not books:
            return failure("목록을 새로고침해 주세요.")
        params = {"request": text, "candidates": books}
    key = scope+action+hashlib.sha256(json.dumps(params, sort_keys=True).encode()).hexdigest()
    hit = cache.get(key)
    if hit:
        return JsonResponse(hit)
    if not cache.add(key+":running", True, 100):
        return failure("같은 요청을 처리하고 있어요.", 429)
    try:
        quota = "readio:ai:minute"
        cache.add(quota, 0, 60)
        if cache.incr(quota) > 12:
            return failure("잠시 후 다시 시도해 주세요.", 429)
        ai = Provider(name)
        if action == "speech":
            result = {"audio": ai.speech(pick["reason"])}
        elif action == "cover":
            result = {"image": ai.cover(pick["title"])}
        else:
            if action == "analyze":
                reply = ai.answer("책 표지인지 판단하고 보이는 제목, 작가, 분위기를 "
                                  "analysis 문자열 300자 이내로 설명한다. 안 보이면 추측하지 않는다.",
                                  "책 표지 분석", picture)
                field = "analysis"
            else:
                reply = ai.answer("취향순 후보 중 요청에 가장 잘 맞는 한 권의 id 문자열과 "
                                  "근거 reason 문자열을 150자 이내로 반환한다. 제공한 정보만 활용한다.",
                                  params)
                field = "reason"
            if not isinstance(reply, dict) or reply.get("allowed") is not True:
                return failure("안전한 도서 관련 요청만 처리할 수 있어요.", 422)
            value = reply[field]
            if not isinstance(value, str) or not 0 < len(value.strip()) <= 500:
                raise ValueError
            result = {field: value.strip()}
            if action == "pick":
                choice = next(b for b in books if b["id"] == reply["id"])
                token = secrets.token_hex(16)
                result.update(id=choice["id"], token=token)
                cache.set(scope+token, dict(title=choice["title"], reason=value), 1800)
        cache.set(key, result, 900)
        return JsonResponse(result)
    except Exception:
        # Provider errors can include request details. Keep them out of browser responses.
        return failure("AI 연결에 실패했어요. 기본 추천은 계속 이용할 수 있어요.", 503)
    finally:
        cache.delete(key+":running")
