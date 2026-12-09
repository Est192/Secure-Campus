<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CampusResource;
use App\Models\Subject;
use App\Services\GradeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubjectController extends CampusResourceController
{
    protected const MODEL = Subject::class;

    public function close(Request $request, int $id, GradeService $gradeService): JsonResponse
    {
        $subject = Subject::findOrFail($id);
        $this->authorize('update', $subject);

        $validated = $request->validate([
            'stage' => ['required', 'in:open,second_chance,closed_final'],
        ]);

        $updated = $gradeService->closeSubject($subject, $validated['stage'], $request->user());

        return response()->json([
            'message' => match ($validated['stage']) {
                'closed_final' => 'Acta de materia cerrada definitivamente y calificaciones finales publicadas en boleta.',
                'second_chance' => 'Semana de segundas oportunidades habilitada para esta materia.',
                default => 'Acta reabierta en periodo ordinario.',
            },
            'data' => new CampusResource($updated),
        ]);
    }
}