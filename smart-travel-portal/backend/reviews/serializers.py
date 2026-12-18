
from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    package_title = serializers.CharField(
        source='package.title',
        read_only=True
    )

    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Review

        fields = (
            'id',
            'user',
            'username',
            'is_owner',
            'package',
            'package_title',
            'rating',
            'title',
            'comment',
            'is_approved',
            'created_at',
            'updated_at',
        )

        read_only_fields = (
            'user',
            'username',
            'is_owner',
            'package_title',
            'created_at',
            'updated_at',
        )

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get('request')

        # Only admin can change approval status.
        if not request or not request.user.is_staff:
            fields['is_approved'].read_only = True

        return fields

    def get_is_owner(self, obj):
        request = self.context.get('request')

        return (
            request
            and request.user.is_authenticated
            and obj.user_id == request.user.id
        )

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return value

    def validate(self, attrs):
        request = self.context.get('request')

        if request and request.user.is_authenticated:
            package = attrs.get(
                'package',
                self.instance.package if self.instance else None
            )

            existing_reviews = Review.objects.filter(
                user=request.user,
                package=package
            )

            if self.instance:
                existing_reviews = existing_reviews.exclude(
                    pk=self.instance.pk
                )

            if existing_reviews.exists():
                raise serializers.ValidationError({
                    'package': 'You have already reviewed this package.'
                })

        return attrs
