from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.cache import cache
from django.test import TestCase
from fastapi.testclient import TestClient

from proxy.main import app
from .models import Recommendation, Shelf

BOOKS = [
    dict(title="먼 길", authors=["가"], genre="여행", topic="여행", mood="위로",
         isbn="111", contents="산책"),
    dict(title="달밤", authors=["나"], genre="소설", topic="소설", mood="몰입",
         isbn="222", contents="밤하늘"),
    dict(title="물결", authors=["나"], genre="소설", topic="소설", mood="몰입",
         isbn="333", contents="바닷가"),
]


class PersonalTests(TestCase):
    def setUp(self):
        self.api = TestClient(app)
        self.addCleanup(self.api.close)

    def rank(self, text="추천", **kwargs):
        return self.api.post("/api/v1/recommend", json={
            "text": text, "books": BOOKS, **kwargs}).json()

    def test_history(self):
        self.assertEqual(self.rank()[0]["isbn"], "111")
        self.assertEqual(self.rank(recent=["몰입"])[0]["isbn"], "222")
        self.assertEqual(self.rank(recent=["소설 말고"])[0]["isbn"], "111")

    def test_explicit_choice_and_exclusion(self):
        shelf = BOOKS[1:2]
        self.assertEqual(self.rank("여행", shelf=shelf)[0]["isbn"], "111")
        self.assertEqual(self.rank("달밤", shelf=shelf)[0]["isbn"], "222")
        self.assertEqual(len(self.rank("소설 빼고", shelf=shelf)), 1)

    def test_personal_ranking_is_scoped(self):
        a, b = [User.objects.create_user(name) for name in ("one", "two")]
        Shelf.objects.create(user=a, books=BOOKS[1:2])
        for _ in range(12):
            Recommendation.objects.create(user=a, request_text="몰입")
        cache.set("readio:discovery", {"books": BOOKS})
        self.addCleanup(cache.delete, "readio:discovery")

        def submit():
            return self.client.post("/recommend/input/", {"rank": "1", "request_text": "추천"},
                                    HTTP_ACCEPT="application/json").json()["ranking"][0]

        def forward(url, json, **kwargs):
            return self.api.post("/api/v1/recommend", json=json)

        with patch("recommend.views.httpx.post", side_effect=forward) as post:
            self.client.force_login(a)
            result = submit()
            self.assertEqual(result["isbn"], "333")
            self.assertIn("서재 작가 나", result["tags"])
            self.assertEqual(len(post.call_args.kwargs["json"]["recent"]), 10)
            self.assertEqual(Recommendation.objects.latest("id").content, "물결")
            self.client.force_login(b)
            self.assertEqual(submit()["isbn"], "111")
            self.client.logout()
            self.assertEqual(submit()["isbn"], "111")
            self.assertNotIn("recent", post.call_args.kwargs["json"])
