from django.urls import path
from . import views, kakao

app_name = "recommend"
urlpatterns = [
    path("account/", views.account, name="account"),
    path("shelf/", views.shelf, name="shelf"),
    path('books/discover/', kakao.discover, name='discover'),
    path('books/search/', kakao.search, name='books'),
    path("", views.home, name="home"),
    path("recommend/input/", views.recommend_form, name="input"),
]
