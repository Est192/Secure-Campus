<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subjects', function (Blueprint $table): void {
            if (!Schema::hasColumn('subjects', 'units_count')) {
                $table->unsignedTinyInteger('units_count')->default(5);
            }
        });

        Schema::table('academic_groups', function (Blueprint $table): void {
            if (!Schema::hasColumn('academic_groups', 'closure_status')) {
                $table->string('closure_status')->default('open');
            }
            if (!Schema::hasColumn('academic_groups', 'regular_close_deadline')) {
                $table->timestamp('regular_close_deadline')->nullable();
            }
            if (!Schema::hasColumn('academic_groups', 'second_chance_start')) {
                $table->timestamp('second_chance_start')->nullable();
            }
            if (!Schema::hasColumn('academic_groups', 'second_chance_end')) {
                $table->timestamp('second_chance_end')->nullable();
            }
            if (!Schema::hasColumn('academic_groups', 'final_close_deadline')) {
                $table->timestamp('final_close_deadline')->nullable();
            }
        });

        Schema::table('grades', function (Blueprint $table): void {
            for ($i = 1; $i <= 9; $i++) {
                if (!Schema::hasColumn('grades', "u{$i}")) {
                    $table->decimal("u{$i}", 5, 2)->nullable();
                }
            }
            if (!Schema::hasColumn('grades', 'opportunity')) {
                $table->string('opportunity')->default('Primera oportunidad');
            }
            if (!Schema::hasColumn('grades', 'attempt_number')) {
                $table->unsignedTinyInteger('attempt_number')->default(1);
            }
        });
    }

    public function down(): void
    {
        Schema::table('grades', function (Blueprint $table): void {
            $cols = array_filter(['u1','u2','u3','u4','u5','u6','u7','u8','u9','opportunity','attempt_number'], fn($c) => Schema::hasColumn('grades', $c));
            if ($cols) $table->dropColumn($cols);
        });
        Schema::table('academic_groups', function (Blueprint $table): void {
            $cols = array_filter(['closure_status','regular_close_deadline','second_chance_start','second_chance_end','final_close_deadline'], fn($c) => Schema::hasColumn('academic_groups', $c));
            if ($cols) $table->dropColumn($cols);
        });
        Schema::table('subjects', function (Blueprint $table): void {
            if (Schema::hasColumn('subjects', 'units_count')) $table->dropColumn('units_count');
        });
    }
};