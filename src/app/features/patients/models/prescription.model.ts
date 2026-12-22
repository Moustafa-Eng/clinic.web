/** روشتة كاملة زي ما بترجع من GET /prescriptions/{id} أو /prescriptions/patient/{id}. */
export interface Prescription {
  id: number;
  patientId: number;
  medication: string;
  dose: string | null;
  notes: string | null;
  createdAt: string;
}

/**
 * الروشتة جوه GET /patients/{id} بترجع بشكل مختصر (من غير patientId)،
 * فالنوع ده بيمثل اللي الصفحة بتستلمه فعلاً بدل ما نكذب على الكومبايلر.
 */
export interface PatientPrescription {
  id: number;
  medication: string;
  dose: string | null;
  notes: string | null;
  createdAt: string;
}

/** جسم POST /prescriptions. */
export interface CreatePrescriptionRequest {
  patientId: number;
  medication: string;
  dose: string | null;
  notes: string | null;
}
