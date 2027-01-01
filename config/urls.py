from django.conf import settings
from django.urls import include, path, re_path
from django.views.static import serve

# Local preview only. Never expose the project root or the SQLite file.
urlpatterns = [
    path("", include("recommend.urls")),
    re_path(r"^(?P<path>style\.css|app\.js)$", serve, {"document_root": settings.BASE_DIR}),
    re_path(r"^assets/(?P<path>[\w.-]+\.(?:svg|wav|woff2))$", serve,
            {"document_root": settings.BASE_DIR / "assets"}),
]
