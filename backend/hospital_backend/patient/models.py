from django.db import models
import uuid


class Patient(models.Model):
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]

    patient_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    phone = models.CharField(max_length=15, blank=True)
    email = models.EmailField(blank=True)
    blood_type = models.CharField(max_length=5, blank=True)
    allergies = models.TextField(blank=True, help_text="Comma-separated list of allergies")

    # QR Code fields
    qr_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    qr_image = models.ImageField(upload_to='qr_codes/', blank=True, null=True)

    # Emergency contact
    emergency_contact_name = models.CharField(max_length=100, blank=True)
    emergency_contact_phone = models.CharField(max_length=15, blank=True)
    emergency_contact_relationship = models.CharField(max_length=50, blank=True)

    insurance_id = models.CharField(max_length=50, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.patient_id})"
# models.py

class Department(models.Model):
    name = models.CharField(max_length=100)
    head = models.CharField(max_length=100)
    total_beds = models.IntegerField()

    def __str__(self):
        return self.name


class Doctor(models.Model):
    name = models.CharField(max_length=100)
    specialization = models.CharField(max_length=100)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name="doctors")
    max_patients = models.IntegerField(default=20)
    experience = models.IntegerField(default=5)

    def __str__(self):
        return self.name

class Appointment(models.Model):
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('checked-in', 'Checked In'),
        ('called', 'Called'),
        ('in-progress', 'In Progress'),
        ('completed', 'Completed'),
        ('no-show', 'No Show'),
        ('cancelled', 'Cancelled'),
    ]

    TYPE_CHOICES = [
        ('consultation', 'Consultation'),
        ('follow-up', 'Follow-Up'),
        ('emergency', 'Emergency'),
        ('routine', 'Routine'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='appointments')
    doctor = models.ForeignKey('Doctor', on_delete=models.CASCADE)
    department = models.ForeignKey('Department', on_delete=models.CASCADE)
    date = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    called_at = models.DateTimeField(null=True, blank=True)
    appointment_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='consultation')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"{self.patient.name} - {self.doctor} ({self.date})"

class Vital(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE)

    appointment = models.ForeignKey(
        Appointment,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    heart_rate = models.IntegerField()
    bp_systolic = models.IntegerField()
    bp_diastolic = models.IntegerField()
    temperature = models.FloatField()
    oxygen = models.IntegerField()
    respiratory_rate = models.IntegerField(default=16, help_text="Breaths per minute")
    pain_score = models.IntegerField(default=0, help_text="0-10 pain scale")

    sugar = models.FloatField(default=0)
    weight = models.FloatField(null=True, blank=True)
    height = models.FloatField(null=True, blank=True)

    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-recorded_at']

    def __str__(self):
        return f"Vitals for {self.patient.name} at {self.recorded_at}"


class Queue(models.Model):
    PRIORITY_CHOICES = [
        ('normal', 'Normal'),
        ('urgent', 'Urgent'),
        ('emergency', 'Emergency'),
    ]

    STATUS_CHOICES = [
        ('waiting', 'Waiting'),
        ('called', 'Called'),
        ('in-progress', 'In Progress'),
        ('completed', 'Completed'),
        ('no-show', 'No Show'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='queue_entries')
    appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='queue_entry')
    department = models.CharField(max_length=100, blank=True)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='normal')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='waiting')
    position = models.IntegerField()
    check_in_time = models.DateTimeField(auto_now_add=True)
    called_at = models.DateTimeField(null=True, blank=True)
    stress_index = models.IntegerField(default=0, help_text="0-10 scale")

    class Meta:
        ordering = ['position']

    def __str__(self):
        return f"{self.patient.name} - Position {self.position}"


class ScanLog(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='scan_logs')
    scanned_at = models.DateTimeField(auto_now_add=True)
    device_info = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ['-scanned_at']

    def __str__(self):
        return f"Scan - {self.patient.name} at {self.scanned_at}"


class Bed(models.Model):
    BED_TYPE_CHOICES = [
        ('icu', 'ICU'),
        ('general', 'General Ward'),
        ('pediatric', 'Child Ward'),
        ('maternity', 'Women Ward'),
        ('private', 'Private Ward'),
        ('emergency', 'Emergency'),
    ]

    STATUS_CHOICES = [
        ('available', 'Available'),
        ('occupied', 'Occupied'),
        ('maintenance', 'Under Maintenance'),
    ]

    bed_number   = models.CharField(max_length=20, unique=True)
    bed_type     = models.CharField(max_length=20, choices=BED_TYPE_CHOICES, default='general')
    department   = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True, related_name='beds')
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    patient      = models.ForeignKey(Patient, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_beds')
    appointment  = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='bed')
    assigned_at  = models.DateTimeField(null=True, blank=True)
    notes        = models.TextField(blank=True)

    class Meta:
        ordering = ['bed_number']

    def __str__(self):
        return f"Bed {self.bed_number} ({self.get_bed_type_display()}) - {self.status}"


class Equipment(models.Model):
    EQUIPMENT_TYPE_CHOICES = [
        ('x-ray', 'X-Ray'),
        ('mri', 'MRI'),
        ('ct', 'CT Scanner'),
        ('ultrasound', 'Ultrasound'),
        ('ecg', 'ECG'),
        ('ventilator', 'Ventilator'),
    ]

    STATUS_CHOICES = [
        ('available', 'Available'),
        ('busy', 'Busy'),
        ('maintenance', 'Under Maintenance'),
    ]

    name         = models.CharField(max_length=100)
    equipment_type = models.CharField(max_length=20, choices=EQUIPMENT_TYPE_CHOICES)
    department   = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True, related_name='equipment')
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    current_patient = models.ForeignKey(Patient, on_delete=models.SET_NULL, null=True, blank=True)
    last_maintained = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.name} ({self.get_equipment_type_display()}) - {self.status}"