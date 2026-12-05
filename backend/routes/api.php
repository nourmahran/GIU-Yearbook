<?php

use App\Http\Controllers\StudentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// STEP 1: one line creates five routes. PUT and PATCH both point to update.
Route::apiResource('students', StudentController::class);

// Step 4: photo upload is a sub-resource with its own endpoint.
Route::post('students/{student}/photo', [StudentController::class, 'uploadPhoto']);
