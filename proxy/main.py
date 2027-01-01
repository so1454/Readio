import math
import re
from collections import Counter

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Readio")
MOODS = {"위로": "지친|힘들|위로|휴식|편안|힐링|우울|지쳐",
         "몰입": "몰입|추리|스릴|긴장|미스터리|흥미",
         "설렘": "사랑|설레|설렘|로맨스|연애",
         "성장": "동기|성장|습관|자기계발|도전",
         "사색": "생각|철학|사색|인생|고민"}


class Book(BaseModel):
    isbn: str
    title: str
    authors: list[str]
    genre: str
    topic: str
    mood: str
    contents: str


class SavedBook(BaseModel):
    title: str
    authors: list[str]
    isbn: str = ""
    genre: str = ""
    mood: str = ""


class Query(BaseModel):
    shelf: list[SavedBook] = Field(default_factory=list, max_length=36)
    recent: list[str] = Field(default_factory=list, max_length=10)
    text: str = Field(min_length=1, max_length=300)
    books: list[Book] = Field(max_length=180)


def vector(text):
    return Counter(word[i:i+2] for word in text.lower().split()
                   for i in range(len(word)-1))


def cosine(a, b):
    norm = math.hypot(*a.values()) * math.hypot(*b.values())
    return sum(n*b[k] for k, n in a.items()) / norm if norm else 0


@app.post("/api/v1/recommend")
def recommend(query: Query):
    flat = "".join(query.text.lower().split())
    words = vector(query.text)
    authors = Counter(a for item in query.shelf for a in item.authors if a)
    genres = Counter(item.genre for item in query.shelf if item.genre)
    moods = Counter(item.mood for item in query.shelf if item.mood)
    saved = {item.isbn.split()[-1] for item in query.shelf if item.isbn.strip()}
    titles = {item.title.split("(")[0].strip() for item in query.shelf}
    # Ambiguous negative requests should never become positive preferences.
    history = [t for t in query.recent if not re.search(
        r"말고|말구|말아|빼|제외|싫|아닌|아니라|대신|안\s*읽|별로|원하지", t)]
    results = []
    for b in query.books:
        labels = [(b.title, 80), *((a, 60) for a in b.authors),
                  (b.genre, 35), (b.mood, 30), *((t, 20) for t in b.topic.split())]
        terms = {label: "".join(label.lower().split()) for label, _ in labels if label}
        if any(re.search(re.escape(t)+r"[은는이가을를도]?(말고|말구|말아|빼|제외|싫|아닌|아니라|대신|안읽|별로|원하지않)", flat)
               for t in terms.values()):
            continue
        matches = {}
        for label, weight in labels:
            if label and terms[label] in flat:
                matches.setdefault(label, weight)
        if b.mood in MOODS and re.search(MOODS[b.mood], flat):
            matches.setdefault(b.mood, 30)
        similarity = cosine(words, vector(f"{b.title} {b.topic} {b.contents}"))
        score = min(100, sum(matches.values()) + round(60*similarity))
        tags = list(matches) or (["소개 문구 유사도"] if score else [])
        isbn = b.isbn.split()[-1]
        known = isbn in saved or b.title.split("(")[0].strip() in titles
        affinity = 0
        if not known:
            writer = next((a for a in b.authors if authors[a]), None)
            if writer:
                affinity += 7
                tags.append(f"서재 작가 {writer}")
            if genres[b.genre]:
                affinity += min(6, 3 + genres[b.genre])
                tags.append(f"서재 장르 {b.genre}")
            if moods[b.mood]:
                affinity += 3
                tags.append(f"서재 기분 {b.mood}")
            affinity = min(10, affinity)
            hits = sum(b.genre in t or any(a and a in t for a in b.authors)
                       or bool(re.search(MOODS.get(b.mood, r"(?!)"), t)) for t in history)
            if hits:
                affinity += min(5, 2 * hits)
                tags.append("최근 요청과 일치")
        exact = b.title.lower().replace(" ", "") in flat
        results.append(dict(isbn=isbn, score=min(100, score + affinity), tags=tags,
                            priority=(exact, bool(matches), not known)))
    results.sort(key=lambda row: (row["priority"], row["score"]), reverse=True)
    for row in results:
        del row["priority"]
    return results
