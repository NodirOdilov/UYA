"""Сервис аудита."""
from .models import AuditLog


def log_action(
    action: str,
    entity_type: str,
    entity_id: str = "",
    *,
    actor=None,
    changes: dict | None = None,
    ip_address: str | None = None,
    user_agent: str = "",
    message: str = "",
) -> AuditLog:
    """Создать запись в журнале аудита."""
    return AuditLog.objects.create(
        actor=actor,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id else "",
        changes=changes or {},
        ip_address=ip_address,
        user_agent=user_agent[:500],
        message=message,
    )
