from celery import shared_task

from .services import process_saved_search_alerts


@shared_task(name="subscriptions.process_saved_search_alerts")
def process_saved_search_alerts_task():
    """Периодическая проверка сохранённых поисков."""
    count = process_saved_search_alerts()
    return {"processed": count}
