from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.utils import timezone
import uuid
import qrcode
from io import BytesIO
from django.core.files import File

from .models import Patient, Appointment, Vital, Queue, ScanLog, Bed, Department, Equipment, Doctor
from .serializers import (
    PatientSerializer, PatientListSerializer,
    AppointmentSerializer, VitalSerializer,
    QueueSerializer, ScanLogSerializer, BedSerializer, EquipmentSerializer
)


# ─── PATIENTS ────────────────────────────────────────────────────────────────

# @api_view(['GET', 'POST'])
# def patients(request):
#     """
#     GET  /api/patients/     → list all patients (lightweight)
#     POST /api/patients/     → create a new patient + generate QR code
#     """

#     if request.method == 'GET':
#         qs = Patient.objects.all().order_by('-created_at')
#         serializer = PatientListSerializer(qs, many=True, context={'request': request})
#         return Response(serializer.data, status=status.HTTP_200_OK)

#     if request.method == 'POST':
#         name = request.data.get('name', '').strip()
#         age = request.data.get('age')
#         gender = request.data.get('gender', '')
#         phone = request.data.get('phone', '')
#         email = request.data.get('email', '')
#         blood_type = request.data.get('blood_type', '')
#         allergies = request.data.get('allergies', '')  # comma-separated string
#         emergency_contact_name = request.data.get('emergency_contact_name', '')
#         emergency_contact_phone = request.data.get('emergency_contact_phone', '')
#         emergency_contact_relationship = request.data.get('emergency_contact_relationship', '')
#         insurance_id = request.data.get('insurance_id', '')

#         # Validate required fields
#         if not name:
#             return Response({'error': 'Name is required'}, status=status.HTTP_400_BAD_REQUEST)
#         if not age:
#             return Response({'error': 'Age is required'}, status=status.HTTP_400_BAD_REQUEST)

#         # Generate unique patient ID
#         patient_id = "P" + uuid.uuid4().hex[:6].upper()

#         patient = Patient.objects.create(
#             patient_id=patient_id,
#             name=name,
#             age=age,
#             gender=gender,
#             phone=phone,
#             email=email,
#             blood_type=blood_type,
#             allergies=allergies,
#             emergency_contact_name=emergency_contact_name,
#             emergency_contact_phone=emergency_contact_phone,
#             emergency_contact_relationship=emergency_contact_relationship,
#             insurance_id=insurance_id,
#         )

#         # Generate QR code pointing to the scan endpoint
#         qr_data = f"http://localhost:3000/scan/{patient.qr_token}"
#         qr_img = qrcode.make(qr_data)
#         buffer = BytesIO()
#         qr_img.save(buffer, format='PNG')
#         buffer.seek(0)
#         patient.qr_image.save(f"{patient.patient_id}.png", File(buffer), save=True)

#         serializer = PatientSerializer(patient, context={'request': request})
#         return Response(serializer.data, status=status.HTTP_201_CREATED)



@csrf_exempt
@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def departments_data(request):
    data = []
    departments = Department.objects.all()
    today = timezone.now().date()

    for dept in departments:
        total_beds = dept.total_beds
        occupied_beds = Appointment.objects.filter(department=dept).count()
        doctors_count = dept.doctors.count()

        # Real dynamic data based on active today's patients instead of fake nurse metrics
        today_patients = Appointment.objects.filter(department=dept, date__date=today).count()

        waiting = Queue.objects.filter(department=dept.name, status="waiting").count()
        avg_wait = 10 + (waiting * 2)

        data.append({
            "id": dept.id,
            "name": dept.name,
            "head": dept.head,
            "totalBeds": total_beds,
            "occupiedBeds": min(occupied_beds, total_beds),
            "doctors": doctors_count,
            "todayPatients": today_patients,
            "averageWaitTime": avg_wait,
            "waitingPatients": waiting
        })

    return Response(data)

@csrf_exempt
@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def doctors_data(request):
    from django.utils import timezone
    today = timezone.now().date()
    doctors = Doctor.objects.all()
    data = []

    for doc in doctors:
        # Dynamic calculation based on REAL active appointments for today
        current_patients = Appointment.objects.filter(
            doctor=doc, 
            date__date=today,
            status__in=['scheduled', 'checked-in', 'in-progress']
        ).count()

        status = "available"
        if current_patients > doc.max_patients * 0.7:
            status = "busy"

        data.append({
            "id": doc.id,
            "name": doc.name,
            "specialization": doc.specialization,
            "status": status,
            "currentPatients": current_patients,
            "maxPatients": doc.max_patients,
            "rating": round(4 + (doc.experience / 20), 1),
            "experience": doc.experience
        })

    return Response(data)
@csrf_exempt
@api_view(['GET', 'POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def patients(request):

    # ─── GET ─────────────────────────────────────
    if request.method == 'GET':
        qs = Patient.objects.all().order_by('-created_at')
        serializer = PatientListSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data, status=200)

    # ─── POST ────────────────────────────────────
    if request.method == 'POST':
        try:
            name = request.data.get('name', '').strip()
            age = request.data.get('age')
            gender = request.data.get('gender', '').lower()
            phone = request.data.get('phone', '')

            email = request.data.get('email', '')
            blood_type = request.data.get('blood_type', '')
            allergies = request.data.get('allergies', '')

            emergency_contact_name = request.data.get('emergency_contact_name', '')
            emergency_contact_phone = request.data.get('emergency_contact_phone', '')
            emergency_contact_relationship = request.data.get('emergency_contact_relationship', '')

            insurance_id = request.data.get('insurance_id', '')

            # ✅ VALIDATION
            if not name:
                return Response({'error': 'Name is required'}, status=400)

            if not age:
                return Response({'error': 'Age is required'}, status=400)

            try:
                age = int(age)
            except:
                return Response({'error': 'Age must be number'}, status=400)

            # ✅ FIX GENDER (IMPORTANT)
            if gender not in ['male', 'female', 'other']:
                gender = ''  # safe fallback

            # ✅ GENERATE PATIENT ID
            patient_id = "P" + uuid.uuid4().hex[:6].upper()

            patient = Patient.objects.create(
                patient_id=patient_id,
                name=name,
                age=age,
                gender=gender,
                phone=phone,
                email=email,
                blood_type=blood_type,
                allergies=allergies,
                emergency_contact_name=emergency_contact_name,
                emergency_contact_phone=emergency_contact_phone,
                emergency_contact_relationship=emergency_contact_relationship,
                insurance_id=insurance_id,
            )

            # ✅ QR CODE GENERATION
            try:
                qr_data = f"http://localhost:3000/scan/{patient.qr_token}"

                qr_img = qrcode.make(qr_data)
                buffer = BytesIO()
                qr_img.save(buffer, format='PNG')
                buffer.seek(0)

                patient.qr_image.save(
                    f"{patient.patient_id}.png",
                    File(buffer),
                    save=True
                )
            except Exception as e:
                print("QR ERROR:", e)

            # ✅ EMERGENCY AUTO-TRIAGE
            if "emergency" in patient.allergies.lower():
                try:
                    # 1. Find Emergency Department
                    dept = Department.objects.filter(name__icontains="emergency").first()
                    if dept:
                        # 2. Assign Doctor (least busy in dept)
                        doctors = Doctor.objects.filter(department=dept)
                        selected_doc = None
                        min_count = 999
                        for doc in doctors:
                            c = Appointment.objects.filter(doctor=doc).count()
                            if c < min_count:
                                min_count = c
                                selected_doc = doc
                        
                        if selected_doc:
                            # 3. Create Live Appointment
                            appt = Appointment.objects.create(
                                patient=patient,
                                doctor=selected_doc,
                                department=dept,
                                date=timezone.now(),
                                status='checked-in',
                                appointment_type='emergency'
                            )
                            # 4. Add to Queue
                            pos = Queue.objects.count() + 1
                            Queue.objects.create(
                                patient=patient,
                                appointment=appt,
                                department=dept.name,
                                priority='emergency',
                                status='waiting',
                                position=pos
                            )
                except Exception as ex:
                    print("AUTO-TRIAGE ERROR:", ex)

            serializer = PatientSerializer(patient, context={'request': request})
            return Response(serializer.data, status=201)

        except Exception as e:
            print("SERVER ERROR:", e)
            return Response({'error': 'Server error'}, status=500)
@api_view(['GET', 'PUT', 'DELETE'])
@authentication_classes([])
@permission_classes([AllowAny])
def patient_detail(request, patient_id):
    """
    GET    /api/patients/<patient_id>/   → full patient detail with vitals & appointments
    PUT    /api/patients/<patient_id>/   → update patient
    DELETE /api/patients/<patient_id>/  → delete patient
    """
    patient = get_object_or_404(Patient, patient_id=patient_id)

    if request.method == 'GET':
        serializer = PatientSerializer(patient, context={'request': request})
        return Response(serializer.data)

    if request.method == 'PUT':
        # Only update fields that are sent
        allowed_fields = [
            'name', 'age', 'gender', 'phone', 'email', 'blood_type',
            'allergies', 'emergency_contact_name', 'emergency_contact_phone',
            'emergency_contact_relationship', 'insurance_id'
        ]
        for field in allowed_fields:
            if field in request.data:
                setattr(patient, field, request.data[field])
        patient.save()
        serializer = PatientSerializer(patient, context={'request': request})
        return Response(serializer.data)

    if request.method == 'DELETE':
        patient.delete()
        return Response({'message': 'Patient deleted'}, status=status.HTTP_204_NO_CONTENT)

    


# ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET', 'POST', 'PUT'])
@authentication_classes([])
@permission_classes([AllowAny])
def appointments(request):

    # ───────────── UPDATE APPOINTMENT STATUS ─────────────
    if request.method == 'PUT':
        appointment_id = request.data.get('id')
        status_val = request.data.get('status')
        try:
            appointment = Appointment.objects.get(id=appointment_id)
            if status_val:
                appointment.status = status_val
                if status_val == 'called' and not appointment.called_at:
                    appointment.called_at = timezone.now()
                
                appointment.save()

                # ✅ SYNC TO QUEUE
                queue_entry = Queue.objects.filter(appointment=appointment).first()
                if queue_entry:
                    queue_entry.status = status_val
                    if status_val == 'called' and not queue_entry.called_at:
                        queue_entry.called_at = timezone.now()
                    queue_entry.save()
                
                # ✅ RELEASE RESOURCES ON COMPLETION
                if status_val == 'completed':
                    Bed.objects.filter(patient=appointment.patient).update(status='available', patient=None, assigned_at=None)
                    Equipment.objects.filter(current_patient=appointment.patient).update(status='available', current_patient=None)
            
            return Response({'message': 'Appointment and Queue updated', 'status': status_val})
        except Appointment.DoesNotExist:
            return Response({'error': 'Appointment not found'}, status=404)

    # ───────────── GET ALL APPOINTMENTS ─────────────
    if request.method == 'GET':
        appointments = Appointment.objects.all().select_related('patient', 'doctor', 'department')

        data = []
        for a in appointments:
            data.append({
                "id": a.id,
                "patient_id": a.patient.patient_id,
                "patient_name": a.patient.name,
                "doctor": a.doctor.name,
                "department": a.department.name,
                "date": a.date,
                "status": a.status
            })

        return Response(data)

    # ───────────── CREATE APPOINTMENT ─────────────
    if request.method == 'POST':
        try:
            patient_id = request.data.get("patient_id")
            department_name = request.data.get("department")
            date = request.data.get("date")

            # ✅ GET PATIENT
            patient = Patient.objects.get(patient_id=patient_id)

            # ✅ GET DEPARTMENT (IMPORTANT FIX)
            department = Department.objects.get(name=department_name)

            # ✅ GET DOCTORS IN THAT DEPT
            doctors = Doctor.objects.filter(department=department)

            if not doctors.exists():
                return Response({"error": "No doctors available"}, status=400)

            # ✅ FIND LEAST BUSY DOCTOR
            selected_doctor = None
            min_count = 999

            for doc in doctors:
                count = Appointment.objects.filter(doctor=doc).count()
                if count < min_count:
                    min_count = count
                    selected_doctor = doc

            # ✅ CREATE APPOINTMENT
            appointment = Appointment.objects.create(
                patient=patient,
                doctor=selected_doctor,
                department=department,
                date=date
            )

            return Response({
                "message": "Appointment created successfully",
                "doctor": selected_doctor.name
            }, status=201)

        except Exception as e:
            print("ERROR:", e)
            return Response({"error": "Server error"}, status=500)


# ─── VITALS ───────────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET', 'POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def vitals(request):

    # ===================== GET =====================
    if request.method == 'GET':
        patient_id = request.query_params.get('patient_id')

        qs = Vital.objects.select_related(
            'patient', 'doctor', 'appointment__department'
        ).all()

        if patient_id:
            qs = qs.filter(patient__patient_id=patient_id)

        data = []
        for v in qs:
            data.append({
                "id": v.id,
                "patient_id": v.patient.patient_id,
                "patient_name": v.patient.name,

                "doctor": v.doctor.name if v.doctor else None,
                "department": v.appointment.department.name if v.appointment else None,
                "appointment_id": v.appointment.id if v.appointment else None,

                "heart_rate": v.heart_rate,
                "bp_systolic": v.bp_systolic,
                "bp_diastolic": v.bp_diastolic,
                "temperature": v.temperature,
                "oxygen": v.oxygen,
                "respiratory_rate": v.respiratory_rate,
                "pain_score": v.pain_score,
                "sugar": v.sugar,
                "weight": v.weight,
                "height": v.height,

                "recorded_at": v.recorded_at,
            })

        return Response(data)


    # ===================== POST =====================
    if request.method == 'POST':
        try:
            patient_code = request.data.get("patient")
            appointment_id = request.data.get("appointment")

            patient = Patient.objects.filter(patient_id=patient_code).first()
            if not patient:
                return Response({"error": "Patient not found"}, status=400)

            appointment = None
            doctor = None

            if appointment_id:
                appointment = Appointment.objects.filter(id=appointment_id).first()

                if not appointment:
                    return Response({"error": "Invalid appointment"}, status=400)

                doctor = appointment.doctor  

            Vital.objects.create(
                patient=patient,
                appointment=appointment,
                doctor=doctor,

                heart_rate=int(request.data.get("heart_rate") or 0),
                bp_systolic=int(request.data.get("bp_systolic") or 0),
                bp_diastolic=int(request.data.get("bp_diastolic") or 0),
                temperature=float(request.data.get("temperature") or 0),
                oxygen=int(request.data.get("oxygen") or 0),
                respiratory_rate=int(request.data.get("respiratory_rate") or 16),
                pain_score=int(request.data.get("pain_score") or 0),
                sugar=float(request.data.get("sugar") or 0),
                weight=float(request.data.get("weight") or 0),
                height=float(request.data.get("height") or 0),
            )

            return Response({
                "message": "Vitals saved successfully",
                "doctor": doctor.name if doctor else None
            }, status=201)

        except Exception as e:
            print("ERROR:", e)
            return Response({"error": str(e)}, status=400)


# ─── QUEUE ────────────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET', 'POST', 'PUT'])
@authentication_classes([])
@permission_classes([AllowAny])
def queue(request):
    """
    GET  /api/queue/          → all queue entries ordered by position
    POST /api/queue/          → add patient to queue
    PUT  /api/queue/          → update queue entry (e.g. change status)
    """
    if request.method == 'GET':
        department = request.query_params.get('department')
        qs = Queue.objects.all().order_by('position')
        if department:
            qs = qs.filter(department=department)
        serializer = QueueSerializer(qs, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = QueueSerializer(data=request.data)
        if serializer.is_valid():
            q_entry = serializer.save()
            
            # ✅ AUTO-LINK TO TODAY'S APPOINTMENT
            today = timezone.now().date()
            appt = Appointment.objects.filter(
                patient=q_entry.patient, 
                date__date=today, 
                status__in=['scheduled', 'checked-in']
            ).first()
            
            if appt:
                q_entry.appointment = appt
                q_entry.save()
                
                # Also mark appt as checked-in
                appt.status = 'checked-in'
                appt.save()

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'PUT':
        try:
            entry_id = request.data.get('id')
            status_val = request.data.get('status')
            
            if not entry_id:
                return Response({'error': 'id is required'}, status=status.HTTP_400_BAD_REQUEST)

            # Explicit int cast to prevent type-related lookup errors
            try:
                entry_id = int(entry_id)
            except (ValueError, TypeError):
                return Response({'error': 'id must be an integer'}, status=status.HTTP_400_BAD_REQUEST)

            entry = Queue.objects.filter(pk=entry_id).first()
            if not entry:
                return Response({'error': f'Queue entry {entry_id} not found'}, status=404)
            
            if status_val:
                entry.status = status_val
                if status_val == 'called' and not entry.called_at:
                    entry.called_at = timezone.now()
                entry.save()

                # ✅ SYNC TO APPOINTMENT
                if entry.appointment:
                    appt = entry.appointment
                    appt.status = status_val
                    if status_val == 'called' and not appt.called_at:
                        appt.called_at = timezone.now()
                    appt.save()

                # ✅ RELEASE RESOURCES ON COMPLETION
                if status_val == 'completed':
                    Bed.objects.filter(patient=entry.patient).update(status='available', patient=None, assigned_at=None)
                    Equipment.objects.filter(current_patient=entry.patient).update(status='available', current_patient=None)

            return Response({'message': 'Queue and Appointment updated', 'status': status_val})
        except Exception as e:
            print("QUEUE UPDATE ERROR:", e)
            return Response({'error': str(e)}, status=500)


# ─── QR SCAN ─────────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def scan_patient(request, token):
    """
    GET /api/scan/<uuid:token>/
    Called when a QR code is scanned. Returns full patient data and logs the scan.
    """
    try:
        patient = Patient.objects.get(qr_token=token)
    except Patient.DoesNotExist:
        return Response({'error': 'Invalid QR code'}, status=status.HTTP_404_NOT_FOUND)

    # Log the scan with device info and IP
    ScanLog.objects.create(
        patient=patient,
        device_info=request.META.get('HTTP_USER_AGENT', ''),
        ip_address=request.META.get('REMOTE_ADDR'),
    )

    serializer = PatientSerializer(patient, context={'request': request})
    return Response({
        'patient': serializer.data,
        'message': 'Scan successful',
    }, status=status.HTTP_200_OK)


# ─── DASHBOARD STATS ─────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def operations_sync(request):
    """
    GET /api/operations/sync/
    Ultra-fast unified endpoint for real-time dashboards.
    Returns Stats, Queue, Appointments, and Resource state in one go.
    """
    from django.utils import timezone
    today = timezone.now().date()

    # 1. Stats
    stats = {
        'total_patients': Patient.objects.count(),
        'today_appointments': Appointment.objects.filter(date__date=today).count(),
        'waiting_queue': Queue.objects.filter(status='waiting').count(),
        'in_progress_queue': Queue.objects.filter(status='in-progress').count(),
        'emergency_cases': Queue.objects.filter(priority='emergency', status__in=['waiting', 'called']).count(),
        'completed_today': Appointment.objects.filter(date__date=today, status='completed').count(),
    }

    # 2. Queue
    queue_qs = Queue.objects.select_related('patient', 'appointment').all().order_by('position')
    queue_data = QueueSerializer(queue_qs, many=True).data

    # 3. Appointments — show ALL active ones + today's completed for history
    from datetime import timedelta
    week_ago = today - timedelta(days=7)

    # Active appointments (any date) — these always show in Live queue
    active_qs = Appointment.objects.filter(
        status__in=['waiting', 'checked-in', 'called', 'in-progress', 'scheduled']
    ).select_related('patient', 'doctor', 'department')

    # Completed ones from today — show in History tab
    completed_qs = Appointment.objects.filter(
        date__date=today, status='completed'
    ).select_related('patient', 'doctor', 'department')

    appt_qs = (active_qs | completed_qs).distinct().order_by('-date')

    appt_data = []
    for a in appt_qs:
        appt_data.append({
            "id": a.id,
            "patient_id": a.patient.patient_id,
            "patient_name": a.patient.name,
            "doctor": a.doctor.name if a.doctor else "Unknown",
            "department": a.department.name if a.department else "General",
            "date": a.date,
            "status": a.status,
            "called_at": a.called_at,
            "appointment_type": a.appointment_type,
        })

    # 4. Resources
    bed_data = BedSerializer(Bed.objects.all(), many=True).data
    equip_data = EquipmentSerializer(Equipment.objects.all(), many=True).data

    return Response({
        'stats': stats,
        'queue': queue_data,
        'appointments': appt_data,
        'beds': bed_data,
        'equipment': equip_data,
        'timestamp': timezone.now()
    })

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def dashboard_stats(request):
    """
    GET /api/stats/
    Quick stats for the dashboard overview cards.
    """
    from django.utils import timezone
    from datetime import timedelta

    today = timezone.now().date()

    stats = {
        'total_patients': Patient.objects.count(),
        'today_appointments': Appointment.objects.filter(date__date=today).count(),
        'waiting_queue': Queue.objects.filter(status='waiting').count(),
        'in_progress_queue': Queue.objects.filter(status='in-progress').count(),
        'emergency_cases': Queue.objects.filter(priority='emergency', status='waiting').count(),
        'completed_today': Appointment.objects.filter(
            date__date=today, status='completed'
        ).count(),
    }

    return Response(stats, status=status.HTTP_200_OK)

# ─── BEDS ───────────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET', 'POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def beds(request):
    if request.method == 'GET':
        beds = Bed.objects.all()
        serializer = BedSerializer(beds, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = BedSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@csrf_exempt
@api_view(['GET', 'PUT', 'DELETE'])
@authentication_classes([])
@permission_classes([AllowAny])
def bed_detail(request, pk):
    bed = get_object_or_404(Bed, pk=pk)
    if request.method == 'GET':
        serializer = BedSerializer(bed)
        return Response(serializer.data)
    elif request.method == 'PUT':
        action = request.data.get('action')
        if action == 'assign':
            patient_id = request.data.get('patient')
            bed.patient = get_object_or_404(Patient, patient_id=patient_id)
            bed.status = 'occupied'
            from django.utils import timezone
            bed.assigned_at = timezone.now()
            bed.save()
        elif action == 'release':
            bed.patient = None
            bed.status = 'available'
            bed.assigned_at = None
            bed.save()
        serializer = BedSerializer(bed, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        bed.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# ─── EQUIPMENT ──────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['GET', 'POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def equipment(request):
    if request.method == 'GET':
        items = Equipment.objects.all()
        serializer = EquipmentSerializer(items, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = EquipmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@csrf_exempt
@api_view(['GET', 'PUT', 'DELETE'])
@authentication_classes([])
@permission_classes([AllowAny])
def equipment_detail(request, pk):
    item = get_object_or_404(Equipment, pk=pk)
    if request.method == 'GET':
        serializer = EquipmentSerializer(item)
        return Response(serializer.data)
    elif request.method == 'PUT':
        action = request.data.get('action')
        if action == 'assign':
            patient_id = request.data.get('patient')
            item.current_patient = get_object_or_404(Patient, patient_id=patient_id)
            item.status = 'busy'
            item.save()
        elif action == 'release':
            item.current_patient = None
            item.status = 'available'
            item.save()
        serializer = EquipmentSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
# --- AUTHENTICATION ----------------------------------------------------------

@csrf_exempt
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def login_view(request):
    """
    POST /api/login/
    Authenticates a user and returns their info.
    """
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'error': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=username, password=password)

    if user is not None:
        return Response({
            'message': 'Login successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_staff': user.is_staff,
            }
        }, status=status.HTTP_200_OK)
    else:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@csrf_exempt
@api_view(['POST', 'GET'])
@permission_classes([AllowAny])
def logout_view(request):
    """
    POST /api/logout/
    Logs out the current user.
    """
    logout(request)
    return Response({'message': 'Logged out successfully'}, status=status.HTTP_200_OK)
