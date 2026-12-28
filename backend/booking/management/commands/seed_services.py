from django.core.management.base import BaseCommand
from booking.models import Service

SAMPLES = [
    ("The Gentlemen's Studio", "barber", "Premium cuts, beard styling and grooming in a relaxed studio.", 450, "Coimbatore", "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85", 4.8),
    ("Urban Fade Lounge", "barber", "Modern fades, classic haircuts and expert grooming.", 350, "Salem", "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=1000&q=85", 4.6),
    ("The Grand Fern", "hotel", "Boutique stay with elegant rooms, breakfast and attentive service.", 3200, "Coimbatore", "https://images.unsplash.com/photo-1566073771259-6a8506099945", 4.9),
    ("Lakeview Retreat", "hotel", "A calm getaway with scenic views and comfortable suites.", 4800, "Ooty", "https://images.unsplash.com/photo-1571896349842-33c89424de2d", 4.7),
    ("The Ivory Pavilion", "hall", "Elegant function venue for weddings, receptions and celebrations.", 55000, "Salem", "https://images.unsplash.com/photo-1519167758481-83f550bb49b3", 4.8),
    ("Orchid Celebration Hall", "hall", "Flexible event space with catering-ready facilities.", 38000, "Erode", "https://images.unsplash.com/photo-1519167758481-83f550bb49b3", 4.5),
]
class Command(BaseCommand):
    help = "Insert sample services if the catalogue is empty."
    def handle(self, *args, **options):
        if Service.objects.exists():
            self.stdout.write(self.style.WARNING("Services already exist; no sample rows added."))
            return
        for name, category, description, price, location, image_url, rating in SAMPLES:
            Service.objects.create(name=name, category=category, description=description,
                price=price, location=location, image_url=image_url, rating=rating)
        self.stdout.write(self.style.SUCCESS(f"Added {len(SAMPLES)} demo services."))
