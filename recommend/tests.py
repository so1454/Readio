from django.test import TestCase, Client
from django.urls import reverse
from .models import Recommendation


class InputTests(TestCase):
    url = reverse("recommend:input")

    def test_empty_form(self):
        response = self.client.get(self.url)
        self.assertContains(response, 'maxlength="300"')
        self.assertFalse(response.context["form"].is_bound)

    def test_invalid(self):
        for data in [{}, {"request_text": "   "}, {"request_text": "책" * 301}]:
            response = self.client.post(self.url, data)
            self.assertIn("request_text", response.context["form"].errors)
            self.assertEqual(self.client.post(self.url, data, HTTP_ACCEPT="application/json").status_code, 400)
        self.assertFalse(Recommendation.objects.exists())

    def test_boundary(self):
        text = "책" * 300
        response = self.client.post(self.url, {"request_text": text})
        self.assertContains(response, text)
        self.assertEqual(Recommendation.objects.get().request_text, text)

    def test_csrf_and_json(self):
        c = Client(enforce_csrf_checks=True)
        c.get("/")
        data = {"request_text": "  성장  "}
        self.assertEqual(c.post(self.url, data).status_code, 403)
        r = c.post(self.url, data, HTTP_X_CSRFTOKEN=c.cookies["csrftoken"].value,
                   HTTP_ACCEPT="application/json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["request_text"], "성장")
        self.assertEqual(Recommendation.objects.count(), 1)

    def test_private_files(self):
        for url in ["/db.sqlite3", "/.env", "/config/settings.py"]:
            self.assertEqual(self.client.get(url).status_code, 404)
