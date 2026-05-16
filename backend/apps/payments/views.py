"""API тарифов и транзакций."""
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import PaymentPlan, PaymentTransaction
from .serializers import PaymentPlanSerializer, PaymentTransactionSerializer
from .services import create_pending_transaction


class PaymentPlanViewSet(viewsets.ReadOnlyModelViewSet):
    """Публичный каталог тарифов."""

    queryset = PaymentPlan.objects.filter(is_active=True)
    serializer_class = PaymentPlanSerializer
    permission_classes = [AllowAny]


class PaymentTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    """Транзакции текущего пользователя."""

    serializer_class = PaymentTransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PaymentTransaction.objects.filter(user=self.request.user).select_related("plan", "listing")

    @action(detail=False, methods=["post"])
    def initiate(self, request):
        """Создать ожидающую транзакцию (заготовка под Payme/Click)."""
        plan_code = request.data.get("plan_code")
        listing_id = request.data.get("listing_id")
        if not plan_code:
            return Response({"detail": "plan_code обязателен."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            tx = create_pending_transaction(
                user=request.user,
                plan_code=plan_code,
                listing_id=listing_id,
            )
        except PaymentPlan.DoesNotExist:
            return Response({"detail": "Тариф не найден."}, status=status.HTTP_404_NOT_FOUND)
        return Response(PaymentTransactionSerializer(tx).data, status=status.HTTP_201_CREATED)
