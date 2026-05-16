"""Сервис модерации объявлений."""
from django.utils import timezone

from apps.audit.services import log_action
from apps.listings.models import Listing

from .models import ModerationAction, ModerationQueue


def enqueue_listing(listing: Listing, priority: str = ModerationQueue.Priority.NORMAL) -> ModerationQueue:
    """Добавить объявление в очередь модерации."""
    item, _ = ModerationQueue.objects.update_or_create(
        listing=listing,
        defaults={
            "priority": priority,
            "state": ModerationQueue.State.PENDING,
        },
    )
    return item


def approve_listing(listing: Listing, moderator, comment: str = "") -> Listing:
    """Одобрить объявление."""
    prev = listing.status
    listing.status = Listing.Status.ACTIVE
    if not listing.published_at:
        listing.published_at = timezone.localdate()
    listing.save(update_fields=["status", "published_at", "updated_at"])
    _record_action(listing, moderator, ModerationAction.Action.APPROVE, prev, listing.status, comment)
    _close_queue(listing)
    log_action(
        "moderate",
        "listing",
        listing.pk,
        actor=moderator,
        message=f"Одобрено: {comment}",
        changes={"status": {"from": prev, "to": listing.status}},
    )
    return listing


def reject_listing(listing: Listing, moderator, comment: str = "") -> Listing:
    """Отклонить объявление."""
    prev = listing.status
    listing.status = Listing.Status.REJECTED
    listing.save(update_fields=["status", "updated_at"])
    _record_action(listing, moderator, ModerationAction.Action.REJECT, prev, listing.status, comment)
    _close_queue(listing)
    log_action(
        "moderate",
        "listing",
        listing.pk,
        actor=moderator,
        message=f"Отклонено: {comment}",
        changes={"status": {"from": prev, "to": listing.status}},
    )
    return listing


def assign_next(moderator) -> ModerationQueue | None:
    """Взять следующий элемент очереди."""
    item = (
        ModerationQueue.objects.filter(state=ModerationQueue.State.PENDING)
        .select_related("listing")
        .order_by("-priority", "created_at")
        .first()
    )
    if not item:
        return None
    item.state = ModerationQueue.State.IN_PROGRESS
    item.assigned_to = moderator
    item.save(update_fields=["state", "assigned_to", "updated_at"])
    return item


def _record_action(listing, moderator, action, prev, new, comment):
    ModerationAction.objects.create(
        listing=listing,
        moderator=moderator,
        action=action,
        previous_status=prev,
        new_status=new,
        comment=comment,
    )


def _close_queue(listing):
    ModerationQueue.objects.filter(listing=listing).update(state=ModerationQueue.State.DONE)
