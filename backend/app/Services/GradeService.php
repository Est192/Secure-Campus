<?php

namespace App\Services;

use App\Models\AcademicGroup;
use App\Models\Grade;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class GradeService
{
    public function save(array $attributes, ?Grade $grade = null, bool $forceFinalPublish = false): Grade
    {
        $grade ??= new Grade();

        foreach (['enrollment_id', 'subject_id', 'opportunity', 'attempt_number'] as $key) {
            if (array_key_exists($key, $attributes)) {
                $grade->{$key} = $attributes[$key];
            }
        }

        $subject = $grade->subject_id ? Subject::find($grade->subject_id) : $grade->subject;
        $group = $grade->enrollment?->academicGroup;

        if (($subject?->closure_status === 'closed_final' || $group?->closure_status === 'closed_final') && !$forceFinalPublish) {
            throw ValidationException::withMessages([
                'subject' => 'El acta de esta materia ya fue cerrada definitivamente y no admite modificaciones.',
            ]);
        }

        $unitsCount = max(1, min(9, (int) ($subject?->units_count ?? 5)));

        $legacyMap = ['first_partial' => 'u1', 'second_partial' => 'u2', 'third_partial' => 'u3'];
        foreach ($legacyMap as $legacy => $unit) {
            if (array_key_exists($legacy, $attributes) && !array_key_exists($unit, $attributes)) {
                $attributes[$unit] = $attributes[$legacy];
            }
        }

        for ($i = 1; $i <= 9; $i++) {
            $col = "u{$i}";
            if (array_key_exists($col, $attributes)) {
                $raw = $attributes[$col];
                if ($raw === null || $raw === '') {
                    $grade->{$col} = null;
                } else {
                    $num = (float) $raw;
                    if ($num < 0 || $num > 100) {
                        throw ValidationException::withMessages([
                            $col => "La calificación de la Unidad {$i} debe estar entre 0 y 100.",
                        ]);
                    }
                    $grade->{$col} = $num < 70 ? 0 : round($num, 0);
                }
            }
        }

        $grade->first_partial = $grade->u1;
        $grade->second_partial = $grade->u2;
        $grade->third_partial = $grade->u3;

        $activeScores = [];
        $allCaptured = true;
        $allPassed = true;

        for ($i = 1; $i <= $unitsCount; $i++) {
            $val = $grade->{"u{$i}"};
            if ($val === null) {
                $allCaptured = false;
                $allPassed = false;
            } else {
                $activeScores[] = (float) $val;
                if ((float) $val < 70) {
                    $allPassed = false;
                }
            }
        }

        $isClosed = $forceFinalPublish
            || $subject?->closure_status === 'closed_final'
            || $group?->closure_status === 'closed_final';

        if ($isClosed && $allCaptured && $allPassed && count($activeScores) === $unitsCount) {
            $avg = round(array_sum($activeScores) / $unitsCount, 0);
            $grade->final_grade = $avg;
            $grade->average_grade = $avg;
        } elseif ($isClosed) {
            $grade->final_grade = 0;
            $grade->average_grade = 0;
        } else {
            $grade->final_grade = null;
            $grade->average_grade = null;
        }

        $grade->save();
        return $grade->fresh(['enrollment.student', 'enrollment.academicGroup.degreeProgram', 'enrollment.academicGroup.teacher', 'subject.teacher']);
    }

    public function closeSubject(Subject $subject, string $stage, User $actor): Subject
    {
        $subject->closure_status = $stage;
        $subject->save();

        $grades = Grade::where('subject_id', $subject->id)->get();
        foreach ($grades as $g) {
            $this->save([], $g, $stage === 'closed_final');
        }

        return $subject->fresh(['teacher']);
    }

    public function closeGroup(AcademicGroup $group, string $stage, User $actor): AcademicGroup
    {
        $group->closure_status = $stage;
        $group->save();

        if ($stage === 'closed_final') {
            $grades = Grade::whereHas('enrollment', fn ($q) => $q->where('academic_group_id', $group->id))->get();
            foreach ($grades as $g) {
                $this->save([], $g, true);
            }
        }

        return $group->fresh(['degreeProgram', 'teacher']);
    }
}