"""Вспомогательные функции."""
import hashlib


def hash_ip(ip_address: str | None) -> str:
    """Хэш IP для аналитики без хранения сырого адреса."""
    if not ip_address:
        return ""
    return hashlib.sha256(ip_address.encode("utf-8")).hexdigest()[:32]
