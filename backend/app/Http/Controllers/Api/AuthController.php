<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CampusResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['sometimes', 'string', 'max:100'],
        ]);

        $user = User::where('email', $credentials['email'])->first();
        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => ['The provided credentials are incorrect.']]);
        }

        $previousLogin = $user->last_login_at;
        $user->forceFill(['last_login_at' => now()])->save();

        // Token con expiración de 8 horas para reforzar seguridad de sesión
        $token = $user->createToken(
            $credentials['device_name'] ?? 'api',
            ['*'],
            now()->addHours(8)
        )->plainTextToken;

        return response()->json([
            'data' => new CampusResource($user->load(['role', 'degreeProgram'])),
            'previous_login_at' => $previousLogin?->toIso8601String(),
            'token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Logged out.']);
    }
}