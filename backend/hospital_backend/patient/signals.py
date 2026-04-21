from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from .models import Appointment, Queue

@receiver(post_save, sender=Appointment)
def sync_appointment_to_queue(sender, instance, created, **kwargs):
    """
    Automates Queue entry creation and status synchronization when an Appointment is saved.
    """
    
    # 1. AUTO-CREATE QUEUE ENTRY ON APPOINTMENT CREATION
    if created:
        # Determine priority
        priority = 'emergency' if instance.appointment_type == 'emergency' else 'normal'
        
        # Determine department name (Queue uses a CharField for department for historical reasons, 
        # but we should sync it from the Appointment's department object)
        dept_name = instance.department.name if instance.department else "General"
        
        # Calculate position (number of existing waiting/called entries for this dept + 1)
        # For simplicity, we just count all active entries in that dept
        pos = Queue.objects.filter(department=dept_name).count() + 1
        
        Queue.objects.get_or_create(
            appointment=instance,
            defaults={
                'patient': instance.patient,
                'department': dept_name,
                'priority': priority,
                'status': 'waiting',
                'position': pos,
                'check_in_time': timezone.now()
            }
        )
        return # Skip further sync if just created

    # 2. SYNC STATUS UPDATES
    try:
        q_entry = Queue.objects.get(appointment=instance)
        
        # Map Appointment status to Queue status
        # Note: mapping logic is important to keep state consistent
        status_map = {
            'checked-in': 'waiting',
            'called': 'called',
            'in-progress': 'in-progress',
            'completed': 'completed',
            'no-show': 'no-show',
            'cancelled': 'no-show' # Cancelled map to no-show for queue
        }
        
        mapped_status = status_map.get(instance.status)
        if mapped_status and q_entry.status != mapped_status:
            q_entry.status = mapped_status
            if instance.called_at:
                q_entry.called_at = instance.called_at
            q_entry.save()
            
    except Queue.DoesNotExist:
        # If for some reason there's no queue entry but it's checked-in/emergency, create it
        if instance.status in ['checked-in', 'called', 'in-progress'] or instance.appointment_type == 'emergency':
             dept_name = instance.department.name if instance.department else "General"
             pos = Queue.objects.filter(department=dept_name).count() + 1
             Queue.objects.create(
                appointment=instance,
                patient=instance.patient,
                department=dept_name,
                priority='emergency' if instance.appointment_type == 'emergency' else 'normal',
                status='waiting' if instance.status == 'checked-in' else 'in-progress',
                position=pos,
                check_in_time=timezone.now()
             )

@receiver(post_save, sender=Queue)
def sync_queue_to_appointment(sender, instance, created, **kwargs):
    """
    Syncs status and timestamps from Queue back to the linked Appointment.
    """
    if not instance.appointment:
        return

    appt = instance.appointment
    
    # Map Queue status back to Appointment
    status_map = {
        'waiting': 'checked-in',
        'called': 'called',
        'in-progress': 'in-progress',
        'completed': 'completed',
        'no-show': 'no-show'
    }
    
    mapped_status = status_map.get(instance.status)
    
    # Prevent infinite recursion by checking if sync is needed
    if mapped_status and appt.status != mapped_status:
        appt.status = mapped_status
        if instance.called_at:
            appt.called_at = instance.called_at
        appt.save()
