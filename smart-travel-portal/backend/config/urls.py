
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/destinations/', include('destinations.urls')),
    path('api/packages/', include('packages.urls')),
    path('api/bookings/', include('bookings.urls')),
    path('api/reviews/', include('reviews.urls')),
    path('api/enquiries/', include('enquiries.urls')),
    path('api/accounts/', include('accounts.urls')),
    path('api/offers/', include('travel_offers.urls')),
]
