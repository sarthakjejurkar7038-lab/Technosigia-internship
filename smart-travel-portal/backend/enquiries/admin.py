
from django.contrib import admin
from .models import Enquiry


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):

    list_display = (
        'full_name',
        'email',
        'subject',
        'status',
        'created_at',
    )

    list_filter = ('status', 'created_at')
    search_fields = ('full_name', 'email', 'subject')
    list_editable = ('status',)
    readonly_fields = ('created_at', 'updated_at')
