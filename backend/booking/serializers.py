from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Service, Booking

class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]
    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower()
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class ServiceSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    class Meta:
        model = Service
        fields = "__all__"
        read_only_fields = ["id", "created_at"]
    def validate_rating(self, value):
        if value < 0 or value > 5:
            raise serializers.ValidationError("Rating must be between 0 and 5.")
        return value

class BookingSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.username", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    service_category = serializers.CharField(source="service.get_category_display", read_only=True)
    class Meta:
        model = Booking
        fields = "__all__"
        read_only_fields = ["id", "user", "status", "created_at"]
    def validate_booking_date(self, value):
        from django.utils import timezone
        if value < timezone.localdate():
            raise serializers.ValidationError("Booking date cannot be in the past.")
        return value
    def validate_service(self, value):
        if not value.is_available:
            raise serializers.ValidationError("This service is currently unavailable.")
        return value
