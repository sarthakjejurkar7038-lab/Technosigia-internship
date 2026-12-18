
from rest_framework import serializers
from .models import Offer


class OfferSerializer(serializers.ModelSerializer):

    class Meta:
        model = Offer
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )

    def validate_discount(self, value):
        if value < 1 or value > 100:
            raise serializers.ValidationError(
                "Discount must be between 1 and 100."
            )
        return value

    def validate_validity(self, value):
        from datetime import date

        if value < date.today():
            raise serializers.ValidationError(
                "Validity date cannot be in the past."
            )
        return value
