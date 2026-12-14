<?php

namespace App\Http\Controllers\Api\v1\Customer;

use App\Http\Controllers\Controller;
use App\Models\PlatformSetting;
use App\Models\Wallet;
use App\Models\WalletTopupRequest;
use App\Models\WalletTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerWalletController extends Controller
{
    /**
     * GET /api/v1/customer/wallet
     * عرض رصيد محفظة العميل، طلبات الشحن، وآخر المعاملات
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $wallet = Wallet::firstOrCreate(
            ['user_id' => $user->id],
            ['balance' => 0, 'pending_balance' => 0, 'total_earned' => 0, 'total_withdrawn' => 0]
        );

        $topups = WalletTopupRequest::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(20)
            ->get();

        $transactions = WalletTransaction::where('wallet_id', $wallet->id)
            ->orderByDesc('created_at')
            ->limit(30)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'balance' => (float) $wallet->balance,
                'vodafone_cash_number' => PlatformSetting::getValue('vodafone_cash_number', env('SWAQNA_VODAFONE_CASH', '')),
                'instapay_address' => PlatformSetting::getValue('instapay_address', env('SWAQNA_INSTAPAY', '')),
                'topup_requests' => $topups,
                'transactions' => $transactions,
            ],
        ]);
    }

    /**
     * POST /api/v1/customer/wallet/topup
     * إرسال طلب شحن محفظة (فودافون كاش أو إنستاباي)
     */
    public function storeTopup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:10|max:20000',
            'method' => 'required|in:VODAFONE_CASH,INSTAPAY',
            'sender_phone_or_ref' => 'required|string|min:4|max:100',
        ], [
            'amount.min' => 'أقل مبلغ للشحن هو 10 جنيه',
            'sender_phone_or_ref.required' => 'من فضلك أدخل رقم الموبايل المحوّل منه أو رقم العملية',
        ]);

        $topup = WalletTopupRequest::create([
            'user_id' => $request->user()->id,
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'sender_phone_or_ref' => trim($validated['sender_phone_or_ref']),
            'status' => 'PENDING',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم إرسال طلب الشحن بنجاح! سيتم مراجعته وإضافة الرصيد لمحفظتك قريباً.',
            'data' => $topup,
        ], 201);
    }
}
