<?php

namespace App\Http\Controllers\Api\v1\Admin;

use App\Http\Controllers\Controller;
use App\Models\PlatformSetting;
use App\Models\Wallet;
use App\Models\WalletTopupRequest;
use App\Models\WalletTransaction;
use App\Services\FcmService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminWalletTopupController extends Controller
{
    public function index(): JsonResponse
    {
        $topups = WalletTopupRequest::with('user:id,full_name,phone_number')
            ->orderByRaw("FIELD(status, 'PENDING', 'APPROVED', 'REJECTED')")
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $topups,
        ]);
    }

    public function approve(Request $request, string $id): JsonResponse
    {
        $topup = WalletTopupRequest::findOrFail($id);
        if ($topup->status !== 'PENDING') {
            return response()->json([
                'success' => false,
                'message' => 'تمت مراجعة هذا الطلب مسبقاً.',
            ], 422);
        }

        DB::transaction(function () use ($topup) {
            $wallet = Wallet::where('user_id', $topup->user_id)->lockForUpdate()->first();
            if (!$wallet) {
                $wallet = Wallet::create([
                    'user_id' => $topup->user_id,
                    'balance' => 0,
                    'pending_balance' => 0,
                    'total_earned' => 0,
                    'total_withdrawn' => 0,
                ]);
            }

            $newBalance = (float) $wallet->balance + (float) $topup->amount;
            $wallet->update(['balance' => $newBalance]);

            WalletTransaction::create([
                'wallet_id' => $wallet->id,
                'type' => 'TOPUP',
                'amount' => $topup->amount,
                'balance_after' => $newBalance,
                'description' => 'شحن محفظة (' . ($topup->method === 'VODAFONE_CASH' ? 'فودافون كاش' : 'إنستاباي') . ') - ' . $topup->sender_phone_or_ref,
            ]);

            $topup->update([
                'status' => 'APPROVED',
                'reviewed_at' => now(),
            ]);
        });

        FcmService::sendToUser(
            $topup->user,
            'تم شحن محفظتك بنجاح 🎉',
            "تم إضافة {$topup->amount} ج.م إلى رصيد محفظتك في سوقنا."
        );

        return response()->json([
            'success' => true,
            'message' => 'تمت الموافقة وإضافة الرصيد لمحفظة العميل بنجاح.',
            'data' => $topup->fresh(),
        ]);
    }

    public function reject(Request $request, string $id): JsonResponse
    {
        $topup = WalletTopupRequest::findOrFail($id);
        if ($topup->status !== 'PENDING') {
            return response()->json([
                'success' => false,
                'message' => 'تمت مراجعة هذا الطلب مسبقاً.',
            ], 422);
        }

        $topup->update([
            'status' => 'REJECTED',
            'admin_notes' => $request->input('reason'),
            'reviewed_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم رفض طلب الشحن.',
            'data' => $topup->fresh(),
        ]);
    }

    public function getPaymentSettings(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'vodafone_cash_number' => PlatformSetting::getValue('vodafone_cash_number', ''),
                'instapay_address' => PlatformSetting::getValue('instapay_address', ''),
                'delivery_fee' => (float) PlatformSetting::getValue('delivery_fee', '15'),
            ],
        ]);
    }

    public function updatePaymentSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vodafone_cash_number' => 'nullable|string|max:30',
            'instapay_address' => 'nullable|string|max:120',
            'delivery_fee' => 'nullable|numeric|min:0|max:500',
        ]);

        PlatformSetting::setValue('vodafone_cash_number', trim($validated['vodafone_cash_number'] ?? ''));
        PlatformSetting::setValue('instapay_address', trim($validated['instapay_address'] ?? ''));
        if (isset($validated['delivery_fee'])) {
            PlatformSetting::setValue('delivery_fee', (string) $validated['delivery_fee']);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم حفظ الإعدادات بنجاح.',
        ]);
    }
}
