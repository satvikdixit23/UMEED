from django.core.management.base import BaseCommand
from supply_api.models import Supply


SEED_DATA = [
    {'name': 'Bottled Water (1L)',          'category': 'water',     'quantity': 3400, 'min_stock': 500,  'unit': 'bottles', 'status': 'available', 'location': 'Guwahati WH-A'},
    {'name': 'Ready-to-Eat Meals',          'category': 'food',      'quantity': 1200, 'min_stock': 300,  'unit': 'kits',    'status': 'available', 'location': 'Guwahati WH-A'},
    {'name': 'Rice (50kg bags)',             'category': 'food',      'quantity': 180,  'min_stock': 100,  'unit': 'bags',    'status': 'available', 'location': 'Jorhat WH-2'},
    {'name': 'First Aid Kits',               'category': 'medical',   'quantity': 42,   'min_stock': 80,   'unit': 'kits',    'status': 'low',      'location': 'Guwahati WH-A'},
    {'name': 'Tarpaulin Sheets',             'category': 'shelter',   'quantity': 210,  'min_stock': 150,  'unit': 'sheets',  'status': 'available', 'location': 'Dibrugarh WH'},
    {'name': 'Life Jackets',                 'category': 'equipment', 'quantity': 65,   'min_stock': 120,  'unit': 'units',   'status': 'low',      'location': 'Jorhat WH-2'},
    {'name': 'Collapsible Stretchers',       'category': 'medical',   'quantity': 14,   'min_stock': 30,   'unit': 'units',   'status': 'critical', 'location': 'Dibrugarh WH'},
    {'name': 'Disinfectant (5L cans)',       'category': 'medical',   'quantity': 90,   'min_stock': 50,   'unit': 'cans',    'status': 'available', 'location': 'Guwahati WH-A'},
    {'name': 'ORS Packets (box)',            'category': 'medical',   'quantity': 0,    'min_stock': 200,  'unit': 'boxes',   'status': 'critical', 'location': 'Jorhat WH-2'},
    {'name': 'Portable Water Pumps',         'category': 'equipment', 'quantity': 8,    'min_stock': 15,   'unit': 'units',   'status': 'critical', 'location': 'Guwahati WH-A'},
    {'name': 'Family Shelter Kits',          'category': 'shelter',   'quantity': 320,  'min_stock': 100,  'unit': 'kits',    'status': 'available', 'location': 'Dibrugarh WH'},
    {'name': 'Mosquito Nets',                'category': 'shelter',   'quantity': 560,  'min_stock': 200,  'unit': 'units',   'status': 'available', 'location': 'Jorhat WH-2'},
    {'name': 'IV Fluids (box)',              'category': 'medical',   'quantity': 28,   'min_stock': 60,   'unit': 'boxes',   'status': 'low',      'location': 'Guwahati WH-A'},
    {'name': 'Emergency Lanterns',           'category': 'equipment', 'quantity': 145,  'min_stock': 80,   'unit': 'units',   'status': 'available', 'location': 'Dibrugarh WH'},
    {'name': 'Flood Rescue Boats',           'category': 'equipment', 'quantity': 12,   'min_stock': 10,   'unit': 'boats',   'status': 'available', 'location': 'Jorhat WH-2'},
    {'name': 'Potable Water Tanks (1000L)',  'category': 'water',     'quantity': 6,    'min_stock': 8,    'unit': 'tanks',   'status': 'low',      'location': 'Dibrugarh WH'},
    {'name': 'Cooking Kits (family)',        'category': 'food',      'quantity': 0,    'min_stock': 150,  'unit': 'kits',    'status': 'critical', 'location': 'Jorhat WH-2'},
    {'name': 'Hygiene Kits',                 'category': 'shelter',   'quantity': 210,  'min_stock': 120,  'unit': 'kits',    'status': 'available', 'location': 'Guwahati WH-A'},
    {'name': 'Water Purification Tablets',   'category': 'water',     'quantity': 80,   'min_stock': 100,  'unit': 'boxes',   'status': 'low',      'location': 'Dibrugarh WH'},
    {'name': 'Diesel (litres)',              'category': 'equipment', 'quantity': 450,  'min_stock': 200,  'unit': 'litres',  'status': 'available', 'location': 'Guwahati WH-A'},
]


class Command(BaseCommand):
    help = 'Seed the database with sample supply data'

    def handle(self, *args, **options):
        Supply.objects.all().delete()
        for item in SEED_DATA:
            Supply.objects.create(**item)
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(SEED_DATA)} supplies.'))
