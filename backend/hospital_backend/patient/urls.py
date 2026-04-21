from django.urls import path
from . import views

urlpatterns = [
    # Patients
    path('patients/', views.patients, name='patients'),
    path('patients/<str:patient_id>/', views.patient_detail, name='patient-detail'),

    # Appointments
    path('appointments/', views.appointments, name='appointments'),

    # Vitals
    path('vitals/', views.vitals, name='vitals'),

    # Queue
    path('queue/', views.queue, name='queue'),

    # QR Scan
    path('scan/<uuid:token>/', views.scan_patient, name='scan-patient'),

    # Dashboard stats
    path('stats/', views.dashboard_stats, name='dashboard-stats'),
    path('operations/sync/', views.operations_sync),

    path('departments/', views.departments_data),
    path('doctors/', views.doctors_data),

    # Beds
    path('beds/', views.beds, name='beds'),
    path('beds/<int:pk>/', views.bed_detail, name='bed_detail'),

    # Equipment
    path('equipment/', views.equipment, name='equipment'),
    path('equipment/<int:pk>/', views.equipment_detail, name='equipment_detail'),

    # Auth
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
]