from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Conversation, Message
from .serializers import ConversationCreateSerializer, ConversationSerializer, MessageSerializer
from .services import mark_conversation_read, send_message, unread_count_for_user


class ConversationViewSet(viewsets.ModelViewSet):
    """Диалоги и сообщения."""

    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post"]

    def get_queryset(self):
        user = self.request.user
        return (
            Conversation.objects.filter(Q(buyer=user) | Q(seller=user))
            .select_related("listing", "buyer", "seller")
            .prefetch_related("listing__images")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return ConversationCreateSerializer
        return ConversationSerializer

    def create(self, request, *args, **kwargs):
        ser = ConversationCreateSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        conv = ser.save()
        return Response(ConversationSerializer(conv, context={"request": request}).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["get", "post"])
    def messages(self, request, pk=None):
        conv = self.get_object()
        if request.method == "GET":
            msgs = conv.messages.select_related("sender").all()
            return Response(MessageSerializer(msgs, many=True).data)
        body = request.data.get("body", "").strip()
        if not body:
            return Response({"detail": "Текст сообщения пуст."}, status=status.HTTP_400_BAD_REQUEST)
        msg = send_message(conv, request.user, body)
        return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def read(self, request, pk=None):
        """Отметить сообщения диалога прочитанными."""
        conv = self.get_object()
        updated = mark_conversation_read(conv, request.user)
        return Response({"marked_read": updated})

    @action(detail=False, methods=["get"])
    def unread_count(self, request):
        """Количество непрочитанных сообщений."""
        return Response({"count": unread_count_for_user(request.user)})
