
from django.contrib import admin
from .models import Package


@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'destination',
        'price',
        'duration',
        'category',
        'is_featured',
        'is_active',
    )

    list_filter = ('category', 'is_featured', 'is_active')
    search_fields = ('title', 'destination__name')
    list_editable = ('is_featured', 'is_active')
