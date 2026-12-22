import { PatientPrescription } from './prescription.model';

/** المريض زي ما بيرجع في GET /patients (كيان Patient من غير الـnavigation properties المحمّلة). */
export interface Patient {
  id: number;
  doctorId: number;
  name: string;
  age: number | null;
  address: string | null;
  complaint: string | null;
  diagnosis: string | null;
}

/** رد GET /patients/{id}: نفس المريض + الروشتات بتاعته. */
export interface PatientDetails {
  id: number;
  name: string;
  age: number | null;
  address: string | null;
  complaint: string | null;
  diagnosis: string | null;
  prescriptions: PatientPrescription[];
}

/** جسم POST /patients و PUT /patients/{id} (نفس الحقول، عشان كده نوع واحد). */
export interface SavePatientRequest {
  name: string;
  age: number | null;
  address: string | null;
  complaint: string | null;
  diagnosis: string | null;
}
