
from django.db import models
from destinations.models import Destination


class Package(models.Model):
    CATEGORY_CHOICES = [
        ('Adventure', 'Adventure'),
        ('Family', 'Family'),
        ('Honeymoon', 'Honeymoon'),
        ('Luxury', 'Luxury'),
        ('Budget', 'Budget'),
        ('Weekend', 'Weekend'),
    ]

    title = models.CharField(max_length=200)
    destination = models.ForeignKey(
        Destination,
        on_delete=models.CASCADE,
        related_name='packages'
    )
    description = models.TextField()
    duration = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default='Budget'
    )
    image = models.URLField(max_length=500, blank=True)
    inclusions = models.TextField(blank=True)
    exclusions = models.TextField(blank=True)
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['title']
