"""API настроек пользователя."""
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import UserPreferenceSerializer
from .services import get_or_create_preferences, update_preferences


class UserPreferenceView(APIView):
    """GET/PATCH настроек текущего пользователя."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        prefs = get_or_create_preferences(request.user)
        return Response(UserPreferenceSerializer(prefs).data)

    def patch(self, request):
        ser = UserPreferenceSerializer(data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        prefs = update_preferences(request.user, ser.validated_data)
        return Response(UserPreferenceSerializer(prefs).data)
