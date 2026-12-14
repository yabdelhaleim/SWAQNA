<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmService
{
    public static function sendToUser(?User $user, string $title, string $body, array $data = []): void
    {
        if (!$user || empty($user->fcm_token)) {
            return;
        }

        $saPath = storage_path('app/firebase-service-account.json');
        if (!file_exists($saPath)) {
            return;
        }

        try {
            $sa = json_decode(file_get_contents($saPath), true);
            $projectId = $sa['project_id'] ?? null;
            $clientEmail = $sa['client_email'] ?? null;
            $privateKey = $sa['private_key'] ?? null;
            if (!$projectId || !$clientEmail || !$privateKey) {
                return;
            }

            $now = time();
            $header = self::base64Url(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
            $claim = self::base64Url(json_encode([
                'iss' => $clientEmail,
                'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
                'aud' => 'https://oauth2.googleapis.com/token',
                'iat' => $now,
                'exp' => $now + 3600,
            ]));

            $signature = '';
            openssl_sign("$header.$claim", $signature, $privateKey, OPENSSL_ALGO_SHA256);
            $jwt = "$header.$claim." . self::base64Url($signature);

            $tokenRes = Http::asForm()->post('https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

            $accessToken = $tokenRes->json('access_token');
            if (!$accessToken) {
                return;
            }

            Http::withToken($accessToken)->post(
                "https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send",
                [
                    'message' => [
                        'token' => $user->fcm_token,
                        'notification' => [
                            'title' => $title,
                            'body' => $body,
                        ],
                        'data' => array_map('strval', $data),
                    ],
                ]
            );
        } catch (\Throwable $e) {
            Log::warning('FCM send failed: ' . $e->getMessage());
        }
    }

    private static function base64Url(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
}
