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
            saved = form.save()
        if request.headers.get("Accept") == "application/json":
            if saved is None:
                return JsonResponse({"errors": form.errors}, status=400)
            return JsonResponse({"request_text": saved.request_text}, status=201)
    return render(request, "recommend/input_form.html", {"form": form, "saved": saved})
