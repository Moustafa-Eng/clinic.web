export interface Prescription {
  id: number;
  patientId: number;
  medication: string;
  dose: string | null;
  notes: string | null;
  createdAt: string;
}

export interface PatientPrescription {
  id: number;
  medication: string;
  dose: string | null;
  notes: string | null;
  createdAt: string;
}
export interface CreatePrescriptionRequest {
  patientId: number;
  medication: string;
  dose: string | null;
  notes: string | null;
}
