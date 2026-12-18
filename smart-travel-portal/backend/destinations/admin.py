
from django.contrib import admin
from .models import Destination


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'country',
        'state',
        'is_featured',
        'is_active',
        'created_at'
    )

    list_filter = ('country', 'is_featured', 'is_active')
    search_fields = ('name', 'country', 'state')
    list_editable = ('is_featured', 'is_active')
