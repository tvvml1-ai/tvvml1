<?php

namespace App\Http\Controllers;

/**
 * @OA\Info(
 *     title="Hotel Booking API",
 *     version="1.0.0",
 *     description="REST API for Hotel Booking System",
 *     @OA\Contact(
 *         email="support@hotelbooking.com"
 *     )
 * )
 * @OA\Server(
 *     url="http://localhost:8080/api",
 *     description="Local Development Server"
 * )
 * @OA\Server(
 *     url="http://localhost:8000/api",
 *     description="Local Development Server (without Docker)"
 * )
 * @OA\SecurityScheme(
 *     type="http",
 *     securityScheme="bearerAuth",
 *     scheme="bearer",
 *     bearerFormat="JWT"
 * )
 */
abstract class Controller
{
    //
}
