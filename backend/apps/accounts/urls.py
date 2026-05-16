from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    ChangePasswordView,
    CustomTokenObtainPairView,
    DeactivateAccountView,
    ProfileView,
    RegisterView,
    UserDashboardView,
    UserPublicDetailView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", CustomTokenObtainPairView.as_view(), name="auth-login"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("profile/", ProfileView.as_view(), name="auth-profile"),
    path("dashboard/", UserDashboardView.as_view(), name="auth-dashboard"),
    path("deactivate/", DeactivateAccountView.as_view(), name="auth-deactivate"),
    path("change-password/", ChangePasswordView.as_view(), name="auth-change-password"),
    path("users/<int:pk>/", UserPublicDetailView.as_view(), name="auth-user-public"),
]
