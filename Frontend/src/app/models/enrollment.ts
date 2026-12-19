export type EnrollmentStatus = 'pending' | 'completed' | 'refunded';

export interface ApiEnrollment {
  id: number;
  student_id: number;
  course_id: number;
  amount: number;
  status: EnrollmentStatus;
  created_at: string;
}
