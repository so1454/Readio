from .models import Recommendation, Shelf

# Same order as the six audio editions in app.js.
SAMPLES = [
    ("달러구트 꿈 백화점", "이미예", "판타지", "몰입"),
    ("불편한 편의점", "김호연", "소설", "위로"),
    ("모순", "양귀자", "소설", "사색"),
    ("어린 왕자", "앙투안 드 생텍쥐페리", "고전", "설렘"),
    ("아주 작은 습관의 힘", "제임스 클리어", "자기계발", "성장"),
    ("여행의 이유", "김영하", "에세이", "사색"),
]


def preferences(user):
    if not user.is_authenticated:
        return {}
    shelf = Shelf.objects.filter(user=user).first() or Shelf()
    items = [dict(title=t, authors=[a], genre=g, mood=m)
             for t, a, g, m in (SAMPLES[i] for i in shelf.samples)]
    for book in shelf.books[:30]:
        items.append({k: book[k] for k in ("title", "authors", "isbn", "genre", "mood")
                      if k in book})
    recent = Recommendation.objects.filter(user=user).order_by("-id").values_list(
        "request_text", flat=True)[:10]
    return {"shelf": items, "recent": list(recent)}
