/**
 * api.ts — All backend API calls for MedFlow
 *
 * Uses Next.js rewrites (/api/* → Django) so no CORS issues.
 * Every function throws a typed ApiError on failure.
 */

// ─── TYPES ───────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string
  status: number
}

export interface DashboardStats {
  total_patients: number
  today_appointments: number
  waiting_queue: number
  in_progress_queue: number
  emergency_cases: number
  completed_today: number
}

export interface PatientListItem {
  id: number
  patient_id: string
  name: string
  age: number
  gender: string
  phone: string
  email: string
  blood_type: string
  qr_image: string | null
  created_at: string
}

export interface BloodPressure {
  systolic: number
  diastolic: number
}

export interface VitalRecord {
  id: number
  patient: number
  patient_name: string
  heart_rate: number
  blood_pressure: BloodPressure
  bp_systolic: number
  bp_diastolic: number
  temperature: number
  oxygen: number
  respiratory_rate: number
  weight: number | null
  height: number | null
  recorded_at: string
}

export interface AppointmentRecord {
  id: number
  patient: number
  patient_name: string
  doctor: string
  department: string
  date: string
  status: 'scheduled' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled'
  appointment_type: 'consultation' | 'follow-up' | 'emergency' | 'routine'
  notes: string
  created_at: string
}

export interface EmergencyContact {
  name: string
  phone: string
  relationship: string
}

export interface PatientDetail extends PatientListItem {
  allergies: string
  allergies_list: string[]
  emergency_contact: EmergencyContact
  insurance_id: string
  qr_token: string
  qr_image_url: string | null
  vitals: VitalRecord[]
  appointments: AppointmentRecord[]
  updated_at: string
}

export interface QueueEntry {
  id: number
  patient: number
  patient_name: string
  department: string
  priority: 'normal' | 'urgent' | 'emergency'
  status: 'waiting' | 'in-progress' | 'completed'
  position: number
  check_in_time: string
  stress_index: number
}

export interface CreatePatientPayload {
  name: string
  age: number
  gender?: string
  phone?: string
  email?: string
  blood_type?: string
  allergies?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  emergency_contact_relationship?: string
  insurance_id?: string
}

export interface CreateVitalPayload {
  patient: number
  heart_rate: number
  bp_systolic: number
  bp_diastolic: number
  temperature: number
  oxygen: number
  respiratory_rate?: number
  weight?: number
  height?: number
}

export interface CreateAppointmentPayload {
  patient: number
  doctor: string
  department: string
  date: string
  status?: string
  appointment_type?: string
  notes?: string
}

export interface ScanResult {
  patient: PatientDetail
  message: string
}

// ─── BASE FETCH ──────────────────────────────────────────────────────────────

const BASE = '/api'  // Proxied by Next.js rewrites → http://127.0.0.1:8000/api

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!res.ok) {
    let errorMessage = `Request failed with status ${res.status}`
    try {
      const body = await res.json()
      errorMessage = body.error ?? body.detail ?? errorMessage
    } catch {
      // Response wasn't JSON, use default message
    }
    const err: ApiError = { message: errorMessage, status: res.status }
    throw err
  }

  // Handle 204 No Content (e.g. DELETE)
  if (res.status === 204) {
    return undefined as unknown as T
  }

  return res.json() as Promise<T>
}

// ─── PATIENTS ────────────────────────────────────────────────────────────────

/** Get all patients (lightweight list) */
export const getPatients = (): Promise<PatientListItem[]> =>
  apiFetch<PatientListItem[]>('/patients/')

/** Get full patient detail including vitals & appointments */
export const getPatient = (patientId: string): Promise<PatientDetail> =>
  apiFetch<PatientDetail>(`/patients/${patientId}/`)

/** Create a new patient — also generates QR code automatically */
export const createPatient = (data: CreatePatientPayload): Promise<PatientDetail> =>
  apiFetch<PatientDetail>('/patients/', {
    method: 'POST',
    body: JSON.stringify(data),
  })

/** Update patient fields */
export const updatePatient = (
  patientId: string,
  data: Partial<CreatePatientPayload>
): Promise<PatientDetail> =>
  apiFetch<PatientDetail>(`/patients/${patientId}/`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })

/** Delete a patient */
export const deletePatient = (patientId: string): Promise<void> =>
  apiFetch<void>(`/patients/${patientId}/`, { method: 'DELETE' })

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

/** Get all appointments. Pass patientId to filter by patient. */
export const getAppointments = (patientId?: string): Promise<AppointmentRecord[]> => {
  const query = patientId ? `?patient_id=${patientId}` : ''
  return apiFetch<AppointmentRecord[]>(`/appointments/${query}`)
}

/** Create a new appointment */
export const createAppointment = (data: CreateAppointmentPayload): Promise<AppointmentRecord> =>
  apiFetch<AppointmentRecord>('/appointments/', {
    method: 'POST',
    body: JSON.stringify(data),
  })

// ─── VITALS ───────────────────────────────────────────────────────────────────

/** Get all vitals. Pass patientId to filter. */
export const getVitals = (patientId?: string): Promise<VitalRecord[]> => {
  const query = patientId ? `?patient_id=${patientId}` : ''
  return apiFetch<VitalRecord[]>(`/vitals/${query}`)
}

/** Record new vitals for a patient */
export const createVital = (data: CreateVitalPayload): Promise<VitalRecord> =>
  apiFetch<VitalRecord>('/vitals/', {
    method: 'POST',
    body: JSON.stringify(data),
  })

// ─── QUEUE ────────────────────────────────────────────────────────────────────

/** Get queue entries. Pass department to filter. */
export const getQueue = (department?: string): Promise<QueueEntry[]> => {
  const query = department ? `?department=${encodeURIComponent(department)}` : ''
  return apiFetch<QueueEntry[]>(`/queue/${query}`)
}

/** Add patient to queue */
export const addToQueue = (data: {
  patient: number
  department: string
  priority?: string
  position: number
}): Promise<QueueEntry> =>
  apiFetch<QueueEntry>('/queue/', {
    method: 'POST',
    body: JSON.stringify(data),
  })

/** Update queue entry (e.g. mark in-progress, completed) */
export const updateQueueEntry = (
  id: number,
  data: Partial<QueueEntry>
): Promise<QueueEntry> =>
  apiFetch<QueueEntry>('/queue/', {
    method: 'PUT',
    body: JSON.stringify({ id, ...data }),
  })

// ─── QR SCAN ─────────────────────────────────────────────────────────────────

/** Called when a QR code is scanned. Returns full patient data. */
export const scanPatient = (token: string): Promise<ScanResult> =>
  apiFetch<ScanResult>(`/scan/${token}/`)

// ─── DASHBOARD STATS ─────────────────────────────────────────────────────────

/** Quick stats for the dashboard overview cards */
export const getDashboardStats = (): Promise<DashboardStats> =>
  apiFetch<DashboardStats>('/stats/')

// ─── USER SETTINGS ───────────────────────────────────────────────────────────

export interface UserSettings {
  // Profile
  first_name: string
  last_name: string
  email: string
  username: string
  is_staff: boolean
  phone: string
  department: string
  // Notifications
  notif_email: boolean
  notif_push: boolean
  notif_sms: boolean
  notif_critical: boolean
  notif_queue: boolean
  notif_staff: boolean
  // Appearance
  theme: string
  layout: string
  // System
  timezone: string
  date_format: string
  language: string
  refresh_rate: number
  auto_logout: string
}

/** Fetch all saved settings for a user */
export const getSettings = (username: string): Promise<UserSettings> =>
  apiFetch<UserSettings>(`/settings/?username=${encodeURIComponent(username)}`)

/** Save all settings for a user */
export const saveSettings = (
  data: Partial<UserSettings> & { username: string }
): Promise<UserSettings & { message: string }> =>
  apiFetch<UserSettings & { message: string }>('/settings/', {
    method: 'PUT',
    body: JSON.stringify(data),
  })

/** Change the user's password */
export const changePassword = (payload: {
  username: string
  current_password: string
  new_password: string
}): Promise<{ message: string }> =>
  apiFetch<{ message: string }>('/change-password/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })