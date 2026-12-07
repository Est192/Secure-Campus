<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Grade extends Model
{
    use HasFactory;

    protected $fillable = [
        'enrollment_id', 'subject_id', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6',
        'first_partial', 'second_partial', 'third_partial', 'final_grade',
        'average_grade', 'opportunity', 'attempt_number',
    ];

    protected function casts(): array
    {
        return array_fill_keys(
            ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'first_partial', 'second_partial', 'third_partial', 'final_grade', 'average_grade'],
            'decimal:2'
        );
    }

    public function enrollment(): BelongsTo { return $this->belongsTo(Enrollment::class); }
    public function subject(): BelongsTo { return $this->belongsTo(Subject::class); }
}