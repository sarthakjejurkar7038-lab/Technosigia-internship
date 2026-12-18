
from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):

    package_title = serializers.CharField(
        source='package.title',
        read_only=True
    )

    package_duration = serializers.CharField(
        source='package.duration',
        read_only=True
    )

    total_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Booking
        fields = '__all__'

        read_only_fields = (
            'user',
            'total_amount',
            'payment_status',
            'payment_method',
            'created_at',
            'updated_at',
        )

    def get_fields(self):
        fields = super().get_fields()

        request = self.context.get('request')

        # Only admin can update booking status
        if not request or not request.user.is_staff:
            fields['status'].read_only = True

        return fields
