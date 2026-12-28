from django.contrib import admin
from .models import Service, Booking

@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "location", "is_available")
    list_filter = ("category", "is_available")
    search_fields = ("name", "location", "description")

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("user", "service", "booking_date", "booking_time", "guests", "status")
    list_filter = ("status", "booking_date", "service__category")
    search_fields = ("user__username", "service__name")
    list_editable = ("status",)
