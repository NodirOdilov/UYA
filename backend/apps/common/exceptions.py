"""Исключения доменного слоя."""
from rest_framework.exceptions import APIException


class BusinessRuleError(APIException):
    """Нарушение бизнес-правила платформы."""

    status_code = 400
    default_detail = "Операция не может быть выполнена."
    default_code = "business_rule_error"
