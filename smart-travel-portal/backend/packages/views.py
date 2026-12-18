from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAdminUser, SAFE_METHODS

from .models import Package
from .serializers import PackageSerializer


class PackageViewSet(viewsets.ModelViewSet):
    serializer_class = PackageSerializer

    def get_queryset(self):
        queryset = Package.objects.select_related('destination')

        if self.request.user.is_staff:
            return queryset

        return queryset.filter(is_active=True)

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]

        return [IsAdminUser()]