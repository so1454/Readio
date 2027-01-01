from unittest.mock import patch
from urllib.error import HTTPError
from django.test import Client, SimpleTestCase
from django.urls import reverse


@patch.dict("os.environ", {"KAKAO_REST_API_KEY": "dummy-test-token"})
class SearchTests(SimpleTestCase):
    url = reverse("recommend:books")

    @patch("recommend.kakao.search_kakao")
    def test_filter_input(self, api):
        for form in ({"query":" "}, {"query":"가"*101}, {"query":"책", "page":"51"}):
            self.assertEqual(self.client.post(self.url, form).status_code, 400)
        api.assert_not_called()

    def test_no_key_in_home(self):
        self.assertNotContains(self.client.get("/"), "dummy-test-token")
        self.assertEqual(Client(enforce_csrf_checks=True).post(self.url, {"query":"책"}).status_code, 403)

    @patch("recommend.kakao.search_kakao")
    def test_search(self, api):
        api.return_value = {"books": [], "more": False}
        response = self.client.post(self.url, {"query":" 한강 ", "page":2})
        self.assertEqual(response.json()["books"], [])
        api.assert_called_once_with("한강", 2, "dummy-test-token")

    @patch("recommend.kakao.search_kakao")
    def test_error(self, api):
        for exc in (TimeoutError(), HTTPError("url", 429, "dummy-test-token", {}, None)):
            api.side_effect = exc
            r = self.client.post(self.url, {"query":"책"})
            self.assertIn(r.status_code, (502,503))
            self.assertNotIn(b"dummy-test-token", r.content)
