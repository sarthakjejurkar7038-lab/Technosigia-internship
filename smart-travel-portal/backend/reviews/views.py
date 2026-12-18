
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.exceptions import PermissionDenied

from .models import Review
from .serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Review.objects.select_related(
            'user', 'package'
        )

        # Admin can see all reviews, including pending reviews.
        if self.request.user.is_staff:
            return queryset

        # Normal users and visitors can see approved reviews only.
        queryset = queryset.filter(is_approved=True)

        package_id = self.request.query_params.get('package')

        if package_id:
            if package_id.isdigit():
                queryset = queryset.filter(package_id=package_id)
            else:
                queryset = queryset.none()

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        review = serializer.instance

        # Admin can approve or reject any review.
        if self.request.user.is_staff:
            serializer.save()
            return

        # Normal users can edit only their own reviews.
        if review.user != self.request.user:
            raise PermissionDenied(
                "You cannot edit another user's review."
            )

        # Edited reviews must be approved again by admin.
        serializer.save(is_approved=False)

    def perform_destroy(self, instance):
        # Admin can delete any review.
        if self.request.user.is_staff:
            instance.delete()
            return

        # Normal users can delete only their own reviews.
        if instance.user != self.request.user:
            raise PermissionDenied(
                "You cannot delete another user's review."
            )

        instance.delete()
