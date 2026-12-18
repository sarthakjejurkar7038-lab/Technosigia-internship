
from django.utils import timezone

from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Offer
from .serializers import OfferSerializer


class OfferViewSet(viewsets.ModelViewSet):

    serializer_class = OfferSerializer

    def get_queryset(self):

        if self.request.user.is_staff:
            return Offer.objects.all()

        return Offer.objects.filter(
            active=True,
            validity__gte=timezone.localdate()
        )

    def get_permissions(self):

        if self.action in ['list', 'retrieve']:
            return [AllowAny()]

        return [IsAdminUser()]
