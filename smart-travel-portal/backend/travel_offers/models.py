
from django.db import models


class Offer(models.Model):
    title = models.CharField(max_length=200)

    discount = models.PositiveSmallIntegerField()

    validity = models.DateField()

    active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} - {self.discount}%"

    def save(self, *args, **kwargs):
        if self.discount < 1 or self.discount > 100:
            raise ValueError("Discount must be between 1 and 100.")
        super().save(*args, **kwargs)
