from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAdminUser, SAFE_METHODS

from .models import Destination
from .serializers import DestinationSerializer


class DestinationViewSet(viewsets.ModelViewSet):
    serializer_class = DestinationSerializer

    def get_queryset(self):
        if self.request.user.is_staff:
            return Destination.objects.all()

        return Destination.objects.filter(is_active=True)

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]

        return [IsAdminUser()]