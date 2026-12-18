
from rest_framework import serializers
from .models import Enquiry


class EnquirySerializer(serializers.ModelSerializer):

    class Meta:
        model = Enquiry
        fields = '__all__'

        read_only_fields = (
            'status',
            'admin_notes',
            'created_at',
            'updated_at',
        )


class AdminEnquirySerializer(serializers.ModelSerializer):

    class Meta:
        model = Enquiry

        fields = (
            'id',
            'full_name',
            'email',
            'phone',
            'subject',
            'message',
            'status',
            'admin_notes',
            'created_at',
            'updated_at',
        )

        read_only_fields = (
            'id',
            'full_name',
            'email',
            'phone',
            'subject',
            'message',
            'created_at',
            'updated_at',
        )
