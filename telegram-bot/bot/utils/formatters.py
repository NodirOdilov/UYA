"""Форматирование объявлений для Telegram."""
from __future__ import annotations


def format_listing_short(item: dict, web_base: str) -> str:
    """Краткая карточка для списка."""
    title = item.get("title") or "—"
    price = item.get("price_display") or item.get("price") or "—"
    district = item.get("district") or item.get("province") or ""
    rooms = item.get("rooms")
    area = item.get("area")
    lid = item.get("id")
    purpose = "аренда" if item.get("purpose") == "ijara" else "продажа"
    meta = []
    if rooms:
        meta.append(f"{rooms} комн.")
    if area:
        meta.append(f"{area} м²")
    meta_s = " · ".join(meta) if meta else ""
    link = f"{web_base.rstrip('/')}/listing.html?id={lid}" if lid else web_base
    lines = [
        f"<b>{_esc(title)}</b>",
        f"{_esc(price)} · {purpose}",
    ]
    if district:
        lines.append(_esc(district))
    if meta_s:
        lines.append(_esc(meta_s))
    lines.append(f'<a href="{link}">Открыть на сайте</a>')
    return "\n".join(lines)


def format_listing_detail(item: dict, web_base: str) -> str:
    """Детальная карточка."""
    short = format_listing_short(item, web_base)
    desc = (item.get("description") or "")[:400]
    views = item.get("views")
    extra = []
    if desc:
        extra.append(f"\n{_esc(desc)}{'…' if len(item.get('description') or '') > 400 else ''}")
    if views is not None:
        extra.append(f"\nПросмотров: {views}")
    owner = item.get("owner_name") or ""
    if owner:
        extra.append(f"\nВладелец: {_esc(owner)}")
    return short + "".join(extra)


def _esc(text: str) -> str:
    return (
        str(text)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )
