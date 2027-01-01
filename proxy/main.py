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


class Query(BaseModel):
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
        results.append(dict(isbn=b.isbn.split()[-1], score=score, tags=tags))
    return sorted(results, key=lambda row: -row["score"])
