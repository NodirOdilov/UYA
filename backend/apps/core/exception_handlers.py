"""Единый обработчик ошибок API."""
import logging

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

from apps.common.exceptions import BusinessRuleError

logger = logging.getLogger(__name__)


def uya_exception_handler(exc, context):
    """Расширенный обработчик исключений DRF."""
    response = exception_handler(exc, context)
    if response is not None:
        request = context.get("request")
        request_id = getattr(request, "request_id", "") if request else ""
        payload = {"detail": response.data}
        if request_id:
            payload["request_id"] = request_id
        if isinstance(response.data, dict) and "detail" not in response.data:
            payload["errors"] = response.data
            payload["detail"] = "Ошибка валидации данных."
        response.data = payload
        return response

    if isinstance(exc, BusinessRuleError):
        return Response({"detail": str(exc.detail)}, status=exc.status_code)

    if isinstance(exc, PermissionError):
        return Response({"detail": str(exc)}, status=status.HTTP_403_FORBIDDEN)

    logger.exception("Необработанная ошибка API: %s", exc)
    return Response(
        {"detail": "Внутренняя ошибка сервера."},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
