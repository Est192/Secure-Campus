<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCampusRecordRequest;
use App\Http\Requests\UpdateCampusRecordRequest;
use App\Http\Resources\CampusResource;
use App\Models\AcademicGroup;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Subject;
use App\Models\User;
use App\Services\GradeService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Schema;

abstract class CampusResourceController extends Controller
{
    protected const MODEL = Model::class;

    public function index(Request $request): AnonymousResourceCollection
    {
        $model = static::MODEL;
        $this->authorize('viewAny', $model);
        $user = $request->user();
        $query = $model::query();

        if ($model === User::class) {
            $query->with(['role', 'degreeProgram']);
            if ($user->hasRole('Department Head')) {
                $query->where('degree_program_id', $user->degree_program_id);
            } elseif (!$user->isAdministrator()) {
                $query->whereKey($user->id);
            }
        }

        if ($model === Subject::class) {
            $query->with(['teacher']);
            if ($user->hasRole('Teacher')) {
                $query->where('teacher_id', $user->id);
            }
        }

        if ($model === AcademicGroup::class) {
            $query->with(['degreeProgram', 'teacher']);
            if ($user->hasRole('Department Head')) {
                $query->where('degree_program_id', $user->degree_program_id);
            } elseif (!$user->isAdministrator()) {
                $query->where(function ($groups) use ($user): void {
                    $groups->where('teacher_id', $user->id)
                        ->orWhereHas('enrollments', fn ($e) => $e->where('student_id', $user->id));
                });
            }
        }

        if ($model === Enrollment::class) {
            $query->with(['student', 'academicGroup.degreeProgram']);
            if ($user->hasRole('Department Head')) {
                $query->whereHas('academicGroup', fn ($g) => $g->where('degree_program_id', $user->degree_program_id));
            } elseif (!$user->isAdministrator()) {
                $query->where(function ($builder) use ($user): void {
                    $builder->where('student_id', $user->id)
                        ->orWhereHas('academicGroup', fn ($g) => $g->where('teacher_id', $user->id));
                });
            }
        }

        if ($model === Grade::class) {
            $query->with(['enrollment.student', 'enrollment.academicGroup.degreeProgram', 'enrollment.academicGroup.teacher', 'subject.teacher']);
            if ($user->hasRole('Department Head')) {
                $query->whereHas('enrollment.academicGroup', fn ($g) => $g->where('degree_program_id', $user->degree_program_id));
            } elseif ($user->hasRole('Teacher')) {
                $query->whereHas('subject', fn ($s) => $s->where('teacher_id', $user->id));
            } elseif (!$user->isAdministrator()) {
                $query->whereHas('enrollment', fn ($e) => $e->where('student_id', $user->id));
            }
        }

        if ($request->filled('search')) {
            $search = $request->string('search')->toString();
            $columns = array_values(array_filter(['name', 'code', 'email'], fn (string $column): bool => Schema::hasColumn((new $model())->getTable(), $column)));
            if ($columns !== []) {
                $query->where(function ($builder) use ($search, $columns): void {
                    foreach ($columns as $index => $column) {
                        $method = $index === 0 ? 'where' : 'orWhere';
                        $builder->{$method}($column, 'like', "%{$search}%");
                    }
                });
            }
        }

        foreach (['status', 'degree_program_id', 'academic_group_id', 'student_id', 'subject_id', 'teacher_id'] as $filter) {
            if ($request->filled($filter) && in_array($filter, (new $model())->getFillable(), true)) {
                $query->where($filter, $request->input($filter));
            }
        }

        return CampusResource::collection($query->latest('id')->paginate(min(max((int) $request->input('per_page', 50), 1), 100)));
    }

    public function store(StoreCampusRecordRequest $request, GradeService $grades): \Illuminate\Http\JsonResponse
    {
        $model = static::MODEL;
        $user = $request->user();
        abort_unless(
            in_array($model, [User::class, \App\Models\Role::class], true)
                ? $user->isAdministrator()
                : $user->canManageAcademicRecords(),
            403
        );
        $attributes = $request->validated();

        if ($user->hasRole('Department Head') && isset($attributes['degree_program_id'])) {
            abort_unless((int) $attributes['degree_program_id'] === (int) $user->degree_program_id, 403);
        }

        $record = $model === Grade::class
            ? $grades->save($attributes)
            : $model::create($attributes);
        return (new CampusResource($record))->response()->setStatusCode(201);
    }

    public function show(Request $request, string $id): CampusResource
    {
        $model = static::MODEL;
        $record = $model::findOrFail($id);
        $this->authorize('view', $record);
        return new CampusResource($record);
    }

    public function update(UpdateCampusRecordRequest $request, string $id, GradeService $grades): CampusResource
    {
        $model = static::MODEL;
        $record = $model::findOrFail($id);
        $this->authorize('update', $record);
        $attributes = $request->validated();
        if ($record instanceof Grade) {
            $record = $grades->save($attributes, $record);
        } else {
            if ($record instanceof User && !$request->user()->isAdministrator()) {
                unset($attributes['role_id']);
            }
            $record->update(Arr::except($attributes, ['password']));
            if (isset($attributes['password'])) {
                $record->password = $attributes['password'];
                $record->save();
            }
        }
        return new CampusResource($record->refresh());
    }

    public function destroy(Request $request, string $id): \Illuminate\Http\Response
    {
        $model = static::MODEL;
        $record = $model::findOrFail($id);
        $this->authorize('delete', $record);
        $record->delete();
        return response()->noContent();
    }
}