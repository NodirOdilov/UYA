"""Общие классы прав доступа."""
from rest_framework.permissions import BasePermission, SAFE_METHODS

from apps.accounts.models import User


class IsOwnerOrReadOnly(BasePermission):
    """Запись только владельцу объекта (поле owner или user)."""

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        owner = getattr(obj, "owner", None) or getattr(obj, "user", None)
        return owner == request.user


class IsModeratorOrAdmin(BasePermission):
    """Доступ для модераторов и администраторов."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.is_staff or request.user.role in (
            User.Role.MODERATOR,
            User.Role.ADMIN,
        )


class IsAdminRole(BasePermission):
    """Только роль admin."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (request.user.role == User.Role.ADMIN or request.user.is_superuser)
        )
