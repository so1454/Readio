import httpx
from django.core.cache import cache
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_http_methods
from .forms import RecommendationForm


@require_GET
@never_cache
def home(request):
    return render(request, "index.html")


@require_http_methods(["GET", "POST"])
@never_cache
def recommend_form(request):
    saved = None
    form = RecommendationForm(request.POST if request.method == "POST" else None)
    if request.method == "POST":
        if form.is_valid():
            saved = form.save(commit=False)
            ranking = None
            if request.POST.get("rank") == "1":
                books = (cache.get("readio:discovery") or {}).get("books")
                if books:
                    try:
                        response = httpx.post(
                            "http://127.0.0.1:8081/api/v1/recommend",
                            json={"text": saved.request_text, "books": books},
                            timeout=2, trust_env=False)
                        response.raise_for_status()
                        ranking = response.json()
                        if ranking:
                            first = ranking[0]
                            saved.content = next(b["title"] for b in books
                                                 if b["isbn"].split()[-1] == first["isbn"])
                            saved.score = first["score"]
                            saved.reason = " · ".join(first["tags"])
                            saved.model_used = "cosine-v1"
                    except (httpx.HTTPError, ValueError, TypeError, KeyError, StopIteration):
                        ranking = None
            saved.save()
        if request.headers.get("Accept") == "application/json":
            if saved is None:
                return JsonResponse({"errors": form.errors}, status=400)
            data = {"request_text": saved.request_text}
            if ranking is not None:
                data["ranking"] = ranking
            return JsonResponse(data, status=201)
    return render(request, "recommend/input_form.html", {"form": form, "saved": saved})
