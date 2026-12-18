
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import EnquiryCreateView, AdminEnquiryViewSet


router = DefaultRouter()
router.register(
    'admin',
    AdminEnquiryViewSet,
    basename='admin-enquiry'
)

urlpatterns = [
    path('', EnquiryCreateView.as_view(), name='enquiry-create'),
    path('', include(router.urls)),
]
