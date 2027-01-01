from django.contrib.auth.models import User
from django.test import TestCase
from fastapi.testclient import TestClient
from proxy.main import app


class ReaderTests(TestCase):
    def test_isolation(self):
        password = "sample-reader-483!"
        response = self.client.post("/account/?signup", {
            "username": "reader", "password1": password, "password2": password})
        self.assertRedirects(response, "/")
        payload = {"samples": [2], "books": [{"title": "test", "authors": ["a"]}], "revision": 0}
        def save():
            return self.client.post("/shelf/", payload, content_type="application/json").status_code
        self.assertEqual(save(), 200)
        self.assertEqual(save(), 409)
        self.client.post("/recommend/input/", {"request_text": "내 추천 요청"})
        self.assertContains(self.client.get("/account/"), "내 추천 요청")
        self.client.post("/account/", {"action": "logout"})
        self.assertEqual(save(), 401)
        self.client.force_login(User.objects.create_user("other"))
        self.assertNotContains(self.client.get("/account/"), "내 추천 요청")
        self.assertEqual(self.client.get("/").context["reader"]["books"], [])
        self.client.logout()
        self.client.post("/account/", {"username": "reader", "password": password})
        self.assertEqual(self.client.get("/").context["reader"]["samples"], [2])

    def test_ranking(self):
        books = [dict(title="책", authors=["저자"], genre=g, topic=g,
                      mood="위로", isbn=str(i), contents="오늘 하루")
                 for i, g in enumerate(["소설", "에세이", "여행"])]
        result = TestClient(app).post("/api/v1/recommend", json={
            "text": "소설 말고 위로가 되는 에세이", "books": books}).json()
        self.assertEqual([row["isbn"] for row in result], ["1", "2"])
        self.assertIn("위로", result[0]["tags"])
        self.assertGreater(result[0]["score"], result[1]["score"])
