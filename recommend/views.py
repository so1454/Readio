from .ai import provider
import json
import re

from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.shortcuts import redirect
from django.views.decorators.http import require_POST
from .models import Shelf, Recommendation
import httpx
from django.core.cache import cache
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_http_methods
from .preferences import preferences
from .forms import RecommendationForm


@require_GET
@never_cache
def home(request):
    reader = None
    if request.user.is_authenticated:
        row = Shelf.objects.filter(user=request.user).first() or Shelf()
        reader = dict(name=request.user.username, samples=row.samples,
                      books=row.books, revision=row.revision)
    return render(request, "index.html", {"reader": reader, "ai_provider": provider()})


@require_http_methods(["GET", "POST"])
@never_cache
def recommend_form(request):
    saved = None
    form = RecommendationForm(request.POST if request.method == "POST" else None)
    if request.method == "POST":
        if form.is_valid():
            saved = form.save(commit=False)
            if request.user.is_authenticated:
                saved.user = request.user
            ranking = None
            if request.POST.get("rank") == "1":
                books = (cache.get("readio:discovery") or {}).get("books")
                if books:
                    books = [b for b in books if not re.search(
                        "소설 쓰는 법|작법|수험서|모의고사|기출문제", b["title"])]
                if books:
                    try:
                        response = httpx.post(
                            "http://127.0.0.1:8081/api/v1/recommend",
                            json={"text": saved.request_text, "books": books,
                                  **preferences(request.user)},
                            timeout=2, trust_env=False)
                        response.raise_for_status()
                        ranking = response.json()
                        if ranking:
                            first = ranking[0]
                            saved.content = next(b["title"] for b in books
                                                 if b["isbn"].split()[-1] == first["isbn"])
                            saved.score = first["score"]
                            saved.reason = " · ".join(first["tags"])
                            saved.model_used = "personal-v2" if saved.user_id else "cosine-v1"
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


@never_cache
@require_http_methods(["GET", "POST"])
def account(request):
    if request.method == "POST" and request.POST.get("action") == "logout":
        logout(request)
        return redirect("recommend:home")
    if request.user.is_authenticated:
        history = Recommendation.objects.filter(user=request.user).order_by("-id")[:20]
        return render(request, "recommend/account.html", {"history": history, "reader": request.user})
    signup = "signup" in request.GET
    data = request.POST if request.method == "POST" else None
    form = UserCreationForm(data) if signup else AuthenticationForm(request, data=data)
    if data is not None and form.is_valid():
        login(request, form.save() if signup else form.get_user())
        return redirect("recommend:home")
    return render(request, "recommend/account.html", {"form": form, "signup": signup})


@require_POST
def shelf(request):
    if not request.user.is_authenticated:
        return JsonResponse({}, status=401)
    if len(request.body) > 1500000:
        return JsonResponse({}, status=413)
    try:
        data = json.loads(request.body)
        samples, books, revision = data["samples"], data["books"], data["revision"]
        if (type(revision) is not int or not isinstance(samples, list)
                or any(type(i) is not int or i not in range(6) for i in samples)
                or len(set(samples)) != len(samples) or not isinstance(books, list)):
            raise ValueError
        for book in books:
            if (not isinstance(book, dict) or not book.get("title")
                    or not isinstance(book.get("authors"), list)
                    or not all(isinstance(a, str) for a in book["authors"])
                    or any(not isinstance(v, str) for k, v in book.items() if k != "authors")):
                raise ValueError
    except (ValueError, TypeError, KeyError):
        return JsonResponse({}, status=400)
    row, _ = Shelf.objects.get_or_create(user=request.user)
    updated = Shelf.objects.filter(pk=row.pk, revision=revision).update(
        samples=samples, books=books, revision=revision+1)
    return JsonResponse({"revision": revision+1} if updated else {}, status=200 if updated else 409)
