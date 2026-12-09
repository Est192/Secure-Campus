<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subjects', function (Blueprint $table): void {
            if (!Schema::hasColumn('subjects', 'closure_status')) {
                $table->string('closure_status')->default('open');
            }
        });
    }

    public function down(): void
    {
        Schema::table('subjects', function (Blueprint $table): void {
            if (Schema::hasColumn('subjects', 'closure_status')) {
                $table->dropColumn('closure_status');
            }
        });
    }
};