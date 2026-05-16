from django.urls import path

from .views import UserPreferenceView

urlpatterns = [
    path("me/", UserPreferenceView.as_view(), name="user-preferences"),
]
