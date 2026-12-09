<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCampusRecordRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'first_name' => ['sometimes', 'string', 'max:255'],
            'last_name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255'],
            'password' => ['sometimes', 'string', 'min:8'],
            'role_id' => ['sometimes', 'integer', 'exists:roles,id'],
            'degree_program_id' => ['sometimes', 'nullable', 'integer', 'exists:degree_programs,id'],
            'academic_group_id' => ['sometimes', 'nullable', 'integer', 'exists:academic_groups,id'],
            'teacher_id' => ['sometimes', 'nullable', 'integer', 'exists:users,id'],
            'student_id' => ['sometimes', 'integer', 'exists:users,id'],
            'enrollment_id' => ['sometimes', 'integer', 'exists:enrollments,id'],
            'subject_id' => ['sometimes', 'integer', 'exists:subjects,id'],
            'code' => ['sometimes', 'string', 'max:50'],
            'description' => ['sometimes', 'nullable', 'string'],
            'credits' => ['sometimes', 'integer', 'min:1', 'max:20'],
            'units_count' => ['sometimes', 'integer', 'min:1', 'max:9'],
            'academic_year' => ['sometimes', 'string', 'max:20'],
            'semester' => ['sometimes', 'string', 'max:20'],
            'status' => ['sometimes', 'string', 'max:50'],
            'enrolled_at' => ['sometimes', 'nullable', 'date'],
            'student_number' => ['sometimes', 'nullable', 'string', 'max:50'],
            'employee_number' => ['sometimes', 'nullable', 'string', 'max:50'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'department' => ['sometimes', 'nullable', 'string', 'max:100'],
            'u1' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u2' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u3' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u4' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u5' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u6' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u7' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u8' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'u9' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'first_partial' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'second_partial' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'third_partial' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'final_grade' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'opportunity' => ['sometimes', 'string', 'max:50'],
            'attempt_number' => ['sometimes', 'integer', 'min:1', 'max:5'],
        ];
    }
}