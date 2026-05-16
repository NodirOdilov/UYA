"""API аутентификации и профиля."""
from django.contrib.auth import get_user_model
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .jwt import EmailTokenObtainPairSerializer
from .serializers import (
    ChangePasswordSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    UserPublicSerializer,
)
from .services import deactivate_user, get_user_dashboard

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """Регистрация нового пользователя."""

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    """Просмотр и редактирование своего профиля."""

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    """Смена пароля."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        ser = ChangePasswordSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        request.user.set_password(ser.validated_data["new_password"])
        request.user.save()
        return Response({"detail": "Пароль успешно изменён."})


class UserPublicDetailView(generics.RetrieveAPIView):
    """Публичный профиль по id."""

    queryset = User.objects.filter(is_active=True)
    serializer_class = UserPublicSerializer
    permission_classes = [AllowAny]


class UserDashboardView(APIView):
    """Сводка личного кабинета."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(get_user_dashboard(request.user))


class DeactivateAccountView(APIView):
    """Деактивация аккаунта."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        deactivate_user(request.user)
        return Response({"detail": "Аккаунт деактивирован."})


class CustomTokenObtainPairView(TokenObtainPairView):
    """JWT login — расширяет ответ данными пользователя."""

    serializer_class = EmailTokenObtainPairSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            email = request.data.get("email") or request.data.get("username")
            try:
                user = User.objects.get(email__iexact=email)
                response.data["user"] = UserProfileSerializer(user).data
            except User.DoesNotExist:
                pass
        return response
