export interface Grade {
  id: number;
  enrollment_id: number;
  subject_id: number;
  u1: string | null;
  u2: string | null;
  u3: string | null;
  u4: string | null;
  u5: string | null;
  u6: string | null;
  u7: string | null;
  u8: string | null;
  u9: string | null;
  final_grade: string | null;
  average_grade: string | null;
  opportunity?: string | null;
  attempt_number?: number | null;
  subject?: {
    id: number;
    name: string;
    code: string;
    credits: number;
    units_count?: number;
    teacher_id?: number | null;
    closure_status?: string;
    teacher?: {
      id: number;
      name: string;
    } | null;
  } | null;
  enrollment?: {
    id: number;
    student_id: number;
    academic_group_id: number;
    status: string;
    student?: {
      id: number;
      name: string;
      student_number?: string | null;
      email: string;
    } | null;
    academic_group?: {
      id: number;
      name: string;
      semester: string;
      academic_year: string;
      closure_status?: string;
      degree_program?: {
        id: number;
        name: string;
        code: string;
      } | null;
      teacher?: {
        id: number;
        name: string;
      } | null;
    } | null;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface GradeListQuery {
  page?: number;
  per_page?: number;
  search?: string;
  student_id?: number;
  academic_group_id?: number;
  subject_id?: number;
}

export interface GradeInput {
  enrollment_id?: number;
  subject_id?: number;
  u1?: string | null;
  u2?: string | null;
  u3?: string | null;
  u4?: string | null;
  u5?: string | null;
  u6?: string | null;
  u7?: string | null;
  u8?: string | null;
  u9?: string | null;
  final_grade?: string | null;
  opportunity?: string | null;
}