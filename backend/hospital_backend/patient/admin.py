from django.contrib import admin
from .models import Patient, Appointment, Vital, Queue, ScanLog, Department, Doctor

admin.site.register(Patient)
admin.site.register(Appointment)
admin.site.register(Vital)
admin.site.register(Queue)
admin.site.register(ScanLog)

# 🔥 ADD THESE (IMPORTANT)
admin.site.register(Department)
admin.site.register(Doctor)