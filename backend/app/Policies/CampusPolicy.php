<?php

namespace App\Policies;

use App\Models\AcademicGroup;
use App\Models\CampusRequest;
use App\Models\Document;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Role;
use App\Models\Subject;
use App\Models\User;

class CampusPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    private function sameProgramOrAdmin(User $user, ?int $programId): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }
        if ($user->hasRole('Department Head')) {
            return $user->degree_program_id !== null && $user->degree_program_id === $programId;
        }
        return false;
    }

    private function isSubjectOrGroupTeacher(User $user, Grade $grade): bool
    {
        if ($grade->subject?->teacher_id !== null) {
            return $grade->subject->teacher_id === $user->id;
        }
        return $grade->enrollment?->academicGroup?->teacher_id === $user->id;
    }

    public function view(User $user, object $record): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }
        if ($record instanceof User) {
            return $record->is($user) || $this->sameProgramOrAdmin($user, $record->degree_program_id);
        }
        if ($record instanceof Subject) {
            return true;
        }
        if ($record instanceof AcademicGroup) {
            return $this->sameProgramOrAdmin($user, $record->degree_program_id)
                || $record->teacher_id === $user->id
                || $record->enrollments()->where('student_id', $user->id)->exists();
        }
        if ($record instanceof Enrollment) {
            return $this->sameProgramOrAdmin($user, $record->academicGroup?->degree_program_id)
                || $record->student_id === $user->id
                || $record->academicGroup?->teacher_id === $user->id;
        }
        if ($record instanceof Grade) {
            $group = $record->enrollment?->academicGroup;
            return $this->sameProgramOrAdmin($user, $group?->degree_program_id)
                || $record->enrollment?->student_id === $user->id
                || $this->isSubjectOrGroupTeacher($user, $record);
        }
        if ($record instanceof Document || $record instanceof CampusRequest) {
            return $record->user_id === $user->id;
        }
        return true;
    }

    public function create(User $user): bool
    {
        return $user->canManageAcademicRecords();
    }

    public function update(User $user, object $record): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }
        if ($record instanceof User) {
            return $record->is($user)
                || ($this->sameProgramOrAdmin($user, $record->degree_program_id) && !$record->isAdministrator());
        }
        if ($record instanceof Role) {
            return false;
        }
        if ($record instanceof Subject) {
            return $user->hasRole('Department Head') || $record->teacher_id === $user->id;
        }
        if ($record instanceof AcademicGroup) {
            return $this->sameProgramOrAdmin($user, $record->degree_program_id);
        }
        if ($record instanceof Enrollment) {
            return $this->sameProgramOrAdmin($user, $record->academicGroup?->degree_program_id);
        }
        if ($record instanceof Grade) {
            $group = $record->enrollment?->academicGroup;
            return $this->sameProgramOrAdmin($user, $group?->degree_program_id)
                || $this->isSubjectOrGroupTeacher($user, $record);
        }
        if ($record instanceof Document || $record instanceof CampusRequest) {
            return $record->user_id === $user->id;
        }
        return false;
    }

    public function delete(User $user, object $record): bool
    {
        if ($user->isAdministrator()) {
            return true;
        }
        if ($record instanceof AcademicGroup) {
            return $this->sameProgramOrAdmin($user, $record->degree_program_id);
        }
        if ($record instanceof Enrollment) {
            return $this->sameProgramOrAdmin($user, $record->academicGroup?->degree_program_id);
        }
        if ($record instanceof Grade) {
            return $this->sameProgramOrAdmin($user, $record->enrollment?->academicGroup?->degree_program_id);
        }
        if ($record instanceof Document) {
            return $record->user_id === $user->id;
        }
        return false;
    }
}