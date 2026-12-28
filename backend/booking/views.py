from django.contrib.auth.models import User
from django.db.models import Q
from django.db.models.deletion import ProtectedError
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Service, Booking
from .serializers import RegisterSerializer, ServiceSerializer, BookingSerializer
from .permissions import IsStaffOrReadOnly

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request):
        return Response({
            "id": request.user.id, "username": request.user.username,
            "email": request.user.email, "is_staff": request.user.is_staff
        })

class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [IsStaffOrReadOnly]
    def get_queryset(self):
        queryset = Service.objects.all()
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            queryset = queryset.filter(is_available=True)
        category = self.request.query_params.get("category")
        if category in ["barber", "hotel", "hall"]:
            queryset = queryset.filter(category=category)
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(location__icontains=search) | Q(description__icontains=search)
            )
        return queryset
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Cannot delete this service because existing bookings reference it. Mark it unavailable instead."},
                status=status.HTTP_400_BAD_REQUEST,
            )

class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "patch", "head", "options"]
    def get_queryset(self):
        qs = Booking.objects.select_related("user", "service")
        if self.request.user.is_staff:
            return qs
        return qs.filter(user=self.request.user)
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    def partial_update(self, request, *args, **kwargs):
        booking = self.get_object()
        new_status = request.data.get("status")
        if request.user.is_staff:
            if new_status not in dict(Booking.STATUS_CHOICES):
                return Response({"status": "Invalid booking status."}, status=status.HTTP_400_BAD_REQUEST)
            booking.status = new_status
        else:
            if booking.status == "cancelled":
                return Response({"detail": "This booking is already cancelled."}, status=status.HTTP_400_BAD_REQUEST)
            if new_status != "cancelled":
                return Response({"detail": "Customers can only cancel their own booking."}, status=status.HTTP_403_FORBIDDEN)
            booking.status = "cancelled"
        booking.save(update_fields=["status"])
        return Response(self.get_serializer(booking).data)
