import { PatientPrescription } from './prescription.model';

export interface Patient {
  id: number;
  doctorId: number;
  name: string;
  age: number | null;
  address: string | null;
  complaint: string | null;
  diagnosis: string | null;
}

export interface PatientDetails {
  id: number;
  name: string;
  age: number | null;
  address: string | null;
  complaint: string | null;
  diagnosis: string | null;
  prescriptions: PatientPrescription[];
}

export interface SavePatientRequest {
  name: string;
  age: number | null;
  address: string | null;
  complaint: string | null;
  diagnosis: string | null;
}
