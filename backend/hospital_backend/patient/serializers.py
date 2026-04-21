from rest_framework import serializers
from .models import Patient, Appointment, Vital, Queue, ScanLog, Bed, Equipment


# =========================
# VITALS
# =========================
class VitalSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = Vital
        fields = [
            'id',
            'patient',
            'patient_name',
            'heart_rate',
            'bp_systolic',
            'bp_diastolic',
            'temperature',
            'oxygen',
            'sugar',
            'weight',
            'height',
            'recorded_at',
        ]
        read_only_fields = ['recorded_at']


# =========================
# APPOINTMENTS
# =========================
class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id',
            'patient',
            'patient_name',
            'doctor',
            'department',
            'date',
            'status',
            'called_at',
            'appointment_type',
            'notes',
            'created_at'
        ]
        read_only_fields = ['created_at', 'called_at']


# =========================
# QUEUE
# =========================
class QueueSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    patient_id_str = serializers.CharField(source='patient.patient_id', read_only=True)

    class Meta:
        model = Queue
        fields = [
            'id',
            'patient',
            'patient_name',
            'patient_id_str',
            'appointment',
            'department',
            'priority',
            'status',
            'position',
            'check_in_time',
            'called_at',
            'stress_index'
        ]
        read_only_fields = ['check_in_time', 'called_at']


# =========================
# BED
# =========================
class BedSerializer(serializers.ModelSerializer):
    patient_name   = serializers.CharField(source='patient.name', read_only=True)
    patient_id_str = serializers.CharField(source='patient.patient_id', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    bed_type_display = serializers.CharField(source='get_bed_type_display', read_only=True)

    class Meta:
        model = Bed
        fields = [
            'id',
            'bed_number',
            'bed_type',
            'bed_type_display',
            'department',
            'department_name',
            'status',
            'patient',
            'patient_name',
            'patient_id_str',
            'appointment',
            'assigned_at',
            'notes',
        ]
        read_only_fields = ['assigned_at']


# =========================
# EQUIPMENT
# =========================
class EquipmentSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    equipment_type_display = serializers.CharField(source='get_equipment_type_display', read_only=True)
    current_patient_name = serializers.CharField(source='current_patient.name', read_only=True)

    class Meta:
        model = Equipment
        fields = [
            'id',
            'name',
            'equipment_type',
            'equipment_type_display',
            'department',
            'department_name',
            'status',
            'current_patient',
            'current_patient_name',
            'last_maintained',
        ]


# =========================
# SCAN LOG
# =========================
class ScanLogSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = ScanLog
        fields = [
            'id',
            'patient',
            'patient_name',
            'scanned_at',
            'device_info',
            'ip_address'
        ]
        read_only_fields = ['scanned_at']


# =========================
# FULL PATIENT (DETAIL)
# =========================
class PatientSerializer(serializers.ModelSerializer):

    vitals = VitalSerializer(many=True, read_only=True)
    appointments = AppointmentSerializer(many=True, read_only=True)

    qr_image_url = serializers.SerializerMethodField()
    allergies_list = serializers.SerializerMethodField()
    emergency_contact = serializers.SerializerMethodField()

    class Meta:
        model = Patient
        fields = [
            'id',
            'patient_id',
            'name',
            'age',
            'gender',
            'phone',
            'email',
            'blood_type',
            'allergies',
            'allergies_list',
            'emergency_contact',
            'insurance_id',
            'qr_token',
            'qr_image',
            'qr_image_url',
            'vitals',
            'appointments',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'patient_id',
            'qr_token',
            'qr_image',
            'created_at',
            'updated_at'
        ]

    def get_qr_image_url(self, obj):
        request = self.context.get('request')
        if obj.qr_image and request:
            return request.build_absolute_uri(obj.qr_image.url)
        return None

    def get_allergies_list(self, obj):
        if not obj.allergies:
            return []
        return [a.strip() for a in obj.allergies.split(',') if a.strip()]

    def get_emergency_contact(self, obj):
        return {
            'name': obj.emergency_contact_name,
            'phone': obj.emergency_contact_phone,
            'relationship': obj.emergency_contact_relationship,
        }


# =========================
# PATIENT LIST (FAST)
# =========================
class PatientListSerializer(serializers.ModelSerializer):

    class Meta:
        model = Patient
        fields = [
            'id',
            'patient_id',
            'name',
            'age',
            'gender',
            'phone',
            'email',
            'blood_type',
            'qr_image',
            'created_at'
        ]