
from rest_framework import generics, viewsets
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Enquiry
from .serializers import EnquirySerializer, AdminEnquirySerializer


# Public API: Customers can submit enquiries.
class EnquiryCreateView(generics.CreateAPIView):

    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer
    permission_classes = [AllowAny]


# Admin API: Manage customer enquiries.
class AdminEnquiryViewSet(viewsets.ModelViewSet):

    queryset = Enquiry.objects.all().order_by('-created_at')
    serializer_class = AdminEnquirySerializer
    permission_classes = [IsAdminUser]

    http_method_names = [
        'get',
        'put',
        'patch',
        'delete',
        'head',
        'options',
    ]
