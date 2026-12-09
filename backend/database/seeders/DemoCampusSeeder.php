<?php

namespace Database\Seeders;

use App\Models\AcademicGroup;
use App\Models\DegreeProgram;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Role;
use App\Models\Subject;
use App\Models\User;
use App\Services\GradeService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoCampusSeeder extends Seeder
{
    public function run(): void
    {
        $gradeService = app(GradeService::class);
        $adminRole = Role::where('name', 'Administrator')->firstOrFail();
        $headRole = Role::where('name', 'Department Head')->firstOrFail();
        $teacherRole = Role::where('name', 'Teacher')->firstOrFail();
        $studentRole = Role::where('name', 'Student')->firstOrFail();

        $tic = DegreeProgram::firstOrCreate(
            ['code' => 'TIC'],
            ['name' => 'Ingeniería en TIC', 'description' => 'Tecnologías de la Información y Comunicaciones']
        );

        $ind = DegreeProgram::firstOrCreate(
            ['code' => 'IND'],
            ['name' => 'Ingeniería Industrial', 'description' => 'Procesos Industriales y Calidad']
        );

        User::updateOrCreate(
            ['email' => 'admin@securecampus.edu.mx'],
            [
                'name' => 'Administrador General',
                'first_name' => 'Administrador',
                'last_name' => 'General',
                'password' => Hash::make('AdminPassword123!'),
                'role_id' => $adminRole->id,
                'degree_program_id' => null,
                'employee_number' => 'ADM-001',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['email' => 'jefe.tic@securecampus.edu.mx'],
            [
                'name' => 'Laura Mendoza',
                'first_name' => 'Laura',
                'last_name' => 'Mendoza',
                'password' => Hash::make('JefePassword123!'),
                'role_id' => $headRole->id,
                'degree_program_id' => $tic->id,
                'employee_number' => 'EMP-101',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['email' => 'jefe.ind@securecampus.edu.mx'],
            [
                'name' => 'Roberto Vargas',
                'first_name' => 'Roberto',
                'last_name' => 'Vargas',
                'password' => Hash::make('JefePassword123!'),
                'role_id' => $headRole->id,
                'degree_program_id' => $ind->id,
                'employee_number' => 'EMP-102',
                'status' => 'active',
            ]
        );

        $teacher1 = User::updateOrCreate(
            ['email' => 'profe.seguridad@securecampus.edu.mx'],
            [
                'name' => 'Carlos Ramírez',
                'first_name' => 'Carlos',
                'last_name' => 'Ramírez',
                'password' => Hash::make('ProfePassword123!'),
                'role_id' => $teacherRole->id,
                'degree_program_id' => $tic->id,
                'employee_number' => 'DOC-201',
                'status' => 'active',
            ]
        );

        $teacher2 = User::updateOrCreate(
            ['email' => 'profe.moviles@securecampus.edu.mx'],
            [
                'name' => 'Sofía Herrera',
                'first_name' => 'Sofía',
                'last_name' => 'Herrera',
                'password' => Hash::make('ProfePassword123!'),
                'role_id' => $teacherRole->id,
                'degree_program_id' => $tic->id,
                'employee_number' => 'DOC-202',
                'status' => 'active',
            ]
        );

        $teacher3 = User::updateOrCreate(
            ['email' => 'profe.ia@securecampus.edu.mx'],
            [
                'name' => 'Miguel Ángel Torres',
                'first_name' => 'Miguel Ángel',
                'last_name' => 'Torres',
                'password' => Hash::make('ProfePassword123!'),
                'role_id' => $teacherRole->id,
                'degree_program_id' => $tic->id,
                'employee_number' => 'DOC-203',
                'status' => 'active',
            ]
        );

        $teacherInd = User::updateOrCreate(
            ['email' => 'profe.calidad@securecampus.edu.mx'],
            [
                'name' => 'Elena Morales',
                'first_name' => 'Elena',
                'last_name' => 'Morales',
                'password' => Hash::make('ProfePassword123!'),
                'role_id' => $teacherRole->id,
                'degree_program_id' => $ind->id,
                'employee_number' => 'DOC-301',
                'status' => 'active',
            ]
        );

        $student1 = User::updateOrCreate(
            ['email' => 'alumno.rafael@securecampus.edu.mx'],
            [
                'name' => 'Rafael David Mota López',
                'first_name' => 'Rafael David',
                'last_name' => 'Mota López',
                'password' => Hash::make('AlumnoPassword123!'),
                'role_id' => $studentRole->id,
                'degree_program_id' => $tic->id,
                'student_number' => '22280355',
                'status' => 'active',
            ]
        );

        $student2 = User::updateOrCreate(
            ['email' => 'alumno.andrea@securecampus.edu.mx'],
            [
                'name' => 'Andrea Gómez Castillo',
                'first_name' => 'Andrea',
                'last_name' => 'Gómez Castillo',
                'password' => Hash::make('AlumnoPassword123!'),
                'role_id' => $studentRole->id,
                'degree_program_id' => $tic->id,
                'student_number' => '22280410',
                'status' => 'active',
            ]
        );

        $studentInd = User::updateOrCreate(
            ['email' => 'alumno.industrial@securecampus.edu.mx'],
            [
                'name' => 'Luis Fernando Ortiz',
                'first_name' => 'Luis Fernando',
                'last_name' => 'Ortiz',
                'password' => Hash::make('AlumnoPassword123!'),
                'role_id' => $studentRole->id,
                'degree_program_id' => $ind->id,
                'student_number' => '23280112',
                'status' => 'active',
            ]
        );

        $groupTic = AcademicGroup::updateOrCreate(
            ['name' => 'TIC-901'],
            [
                'degree_program_id' => $tic->id,
                'teacher_id' => $teacher1->id,
                'academic_year' => '2026',
                'semester' => '9',
                'closure_status' => 'open',
            ]
        );

        $groupInd = AcademicGroup::updateOrCreate(
            ['name' => 'IND-401'],
            [
                'degree_program_id' => $ind->id,
                'teacher_id' => $teacherInd->id,
                'academic_year' => '2026',
                'semester' => '4',
                'closure_status' => 'open',
            ]
        );

        $enr1 = Enrollment::firstOrCreate(
            ['student_id' => $student1->id, 'academic_group_id' => $groupTic->id],
            ['status' => 'active', 'enrolled_at' => now()->toDateString()]
        );

        $enr2 = Enrollment::firstOrCreate(
            ['student_id' => $student2->id, 'academic_group_id' => $groupTic->id],
            ['status' => 'active', 'enrolled_at' => now()->toDateString()]
        );

        $enrInd = Enrollment::firstOrCreate(
            ['student_id' => $studentInd->id, 'academic_group_id' => $groupInd->id],
            ['status' => 'active', 'enrolled_at' => now()->toDateString()]
        );

        $ticSubjects = [
            ['code' => 'DAM-901', 'name' => 'DES APLI MOV', 'credits' => 5, 'units_count' => 4, 'teacher_id' => $teacher2->id, 's1' => ['u1' => 91, 'u2' => 100, 'u3' => 100, 'u4' => 95], 's2' => ['u1' => 85, 'u2' => 90, 'u3' => 88]],
            ['code' => 'SO2-902', 'name' => 'SIST OPE II', 'credits' => 5, 'units_count' => 4, 'teacher_id' => $teacher2->id, 's1' => ['u1' => 78, 'u2' => 78, 'u3' => 70, 'u4' => 70], 's2' => ['u1' => 72, 'u2' => 0, 'u3' => 80]],
            ['code' => 'ICO-903', 'name' => 'ING CONOC', 'credits' => 4, 'units_count' => 4, 'teacher_id' => $teacher3->id, 's1' => ['u1' => 100, 'u2' => 76, 'u3' => 82, 'u4' => 82], 's2' => ['u1' => 95, 'u2' => 92]],
            ['code' => 'FAA-904', 'name' => 'FUND APR AUT', 'credits' => 5, 'units_count' => 4, 'teacher_id' => $teacher3->id, 's1' => ['u1' => 75], 's2' => ['u1' => 84]],
            ['code' => 'DSG-905', 'name' => 'DES SEG', 'credits' => 5, 'units_count' => 5, 'teacher_id' => $teacher1->id, 's1' => ['u1' => 100, 'u2' => 100], 's2' => ['u1' => 90, 'u2' => 94]],
            ['code' => 'CNU-906', 'name' => 'COM NUB (OPT)', 'credits' => 5, 'units_count' => 4, 'teacher_id' => $teacher1->id, 's1' => [], 's2' => []],
        ];

        $indSubject = Subject::updateOrCreate(
            ['code' => 'CAL-401'],
            ['name' => 'CONTROL ESTADISTICO', 'credits' => 5, 'units_count' => 4, 'teacher_id' => $teacherInd->id, 'closure_status' => 'open']
        );

        $validCodes = array_merge(array_column($ticSubjects, 'code'), ['CAL-401']);
        $obsoleteIds = Subject::whereNotIn('code', $validCodes)->pluck('id');
        if ($obsoleteIds->isNotEmpty()) {
            Grade::whereIn('subject_id', $obsoleteIds)->delete();
            Subject::whereIn('id', $obsoleteIds)->delete();
        }

        foreach ($ticSubjects as $item) {
            $subject = Subject::updateOrCreate(
                ['code' => $item['code']],
                [
                    'name' => $item['name'],
                    'credits' => $item['credits'],
                    'units_count' => $item['units_count'],
                    'teacher_id' => $item['teacher_id'],
                    'closure_status' => 'open',
                ]
            );

            $g1 = Grade::where('enrollment_id', $enr1->id)->where('subject_id', $subject->id)->first();
            $gradeService->save(array_merge(['enrollment_id' => $enr1->id, 'subject_id' => $subject->id, 'opportunity' => 'Primera oportunidad'], $item['s1']), $g1);

            $g2 = Grade::where('enrollment_id', $enr2->id)->where('subject_id', $subject->id)->first();
            $gradeService->save(array_merge(['enrollment_id' => $enr2->id, 'subject_id' => $subject->id, 'opportunity' => 'Primera oportunidad'], $item['s2']), $g2);
        }

        $gInd = Grade::where('enrollment_id', $enrInd->id)->where('subject_id', $indSubject->id)->first();
        $gradeService->save(['enrollment_id' => $enrInd->id, 'subject_id' => $indSubject->id, 'u1' => 88, 'u2' => 91], $gInd);
    }
}