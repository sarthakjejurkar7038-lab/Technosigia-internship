
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response

from .models import Booking
from .serializers import BookingSerializer


class BookingViewSet(viewsets.ModelViewSet):

    serializer_class = BookingSerializer

    def get_permissions(self):

        if self.action in [
            'list',
            'retrieve',
            'create',
            'demo_payment'
        ]:
            return [IsAuthenticated()]

        return [IsAdminUser()]

    def get_queryset(self):

        queryset = Booking.objects.select_related(
            'user',
            'package',
            'package__destination'
        )

        if self.request.user.is_staff:
            return queryset.all()

        return queryset.filter(user=self.request.user)

    def perform_create(self, serializer):

        package = serializer.validated_data['package']
        travellers = serializer.validated_data['travellers']

        total_amount = package.price * travellers

        serializer.save(
            user=self.request.user,
            total_amount=total_amount
        )

    # ========================================
    # DEMO PAYMENT API
    # ========================================

    @action(
        detail=True,
        methods=['post'],
        url_path='demo-payment'
    )
    def demo_payment(self, request, pk=None):

        booking = self.get_object()

        # Verify booking ownership
        if booking.user_id != request.user.id:
            return Response(
                {'error': 'You cannot pay for another user booking.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Prevent payment for cancelled bookings
        if booking.status == 'Cancelled':
            return Response(
                {'error': 'Payment is not allowed for cancelled bookings.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent duplicate successful payment
        if booking.payment_status == 'Paid':
            return Response(
                {'error': 'Payment has already been completed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        outcome = request.data.get('outcome')

        if outcome == 'success':

            booking.payment_status = 'Paid'
            booking.payment_method = 'Pravasio Demo Payment'

            booking.save(
                update_fields=[
                    'payment_status',
                    'payment_method',
                    'updated_at'
                ]
            )

            return Response({
                'message': 'Demo payment successful.',
                'booking_id': booking.id,
                'payment_status': booking.payment_status,
                'payment_method': booking.payment_method,
                'booking_status': booking.status,
                'total_amount': booking.total_amount,
                'notice': 'Simulation only. No real money was charged.'
            }, status=status.HTTP_200_OK)

        elif outcome == 'failed':

            booking.payment_status = 'Failed'
            booking.payment_method = 'Pravasio Demo Payment'

            booking.save(
                update_fields=[
                    'payment_status',
                    'payment_method',
                    'updated_at'
                ]
            )

            return Response({
                'message': 'Demo payment failed.',
                'booking_id': booking.id,
                'payment_status': booking.payment_status,
                'payment_method': booking.payment_method
            }, status=status.HTTP_200_OK)

        return Response(
            {
                'error': 'Invalid payment outcome. Use success or failed.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )
