<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CampusResource;
use App\Models\AcademicGroup;
use App\Services\GradeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AcademicGroupController extends CampusResourceController
{
    protected const MODEL = AcademicGroup::class;

    public function close(Request $request, int $id, GradeService $gradeService): JsonResponse
    {
        $group = AcademicGroup::findOrFail($id);
        $this->authorize('update', $group);

        $validated = $request->validate([
            'stage' => ['required', 'in:closed_regular,closed_final'],
        ]);

        $updated = $gradeService->closeGroup($group, $validated['stage'], $request->user());

        return response()->json([
            'message' => $validated['stage'] === 'closed_final'
                ? 'Grupo cerrado definitivamente y promedios calculados.'
                : 'Cierre ordinario registrado; segunda oportunidad habilitada según calendario.',
            'data' => new CampusResource($updated),
        ]);
    }
}