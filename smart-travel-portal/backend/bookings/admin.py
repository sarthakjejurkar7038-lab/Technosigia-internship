
from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'full_name',
        'email',
        'package',
        'travel_date',
        'travellers',
        'total_amount',
        'status',
        'payment_status',
    )

    list_filter = (
        'status',
        'payment_status',
        'travel_date',
    )

    search_fields = (
        'full_name',
        'email',
        'mobile_number',
    )

    readonly_fields = ('created_at', 'updated_at')
