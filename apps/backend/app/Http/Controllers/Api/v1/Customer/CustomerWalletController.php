<?php

namespace App\Http\Controllers\Api\v1\Customer;

use App\Enums\WalletType;
use App\Http\Controllers\Controller;
use App\Models\LedgerEntry;
use App\Models\PlatformSetting;
use App\Models\Wallet;
use App\Models\WalletTopupRequest;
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
            ['user_id' => $user->id, 'wallet_type' => WalletType::CUSTOMER],
            ['balance' => 0, 'locked_amount' => 0, 'currency' => 'EGP']
        );

        $topups = WalletTopupRequest::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(20)
            ->get();

        $entries = LedgerEntry::with('transaction')
            ->where('wallet_id', $wallet->id)
            ->orderByDesc('created_at')
            ->limit(30)
            ->get()
            ->map(fn($entry) => [
                'id'            => $entry->id,
                'amount'        => (float) $entry->amount,
                'balance_after' => (float) $entry->balance_after,
                'type'          => $entry->transaction?->transaction_type?->value ?? 'TRANSACTION',
                'description'   => $entry->transaction?->description ?? 'معاملة مالية',
                'created_at'    => $entry->created_at?->toIso8601String(),
            ]);

        return response()->json([
            'success' => true,
            'data' => [
                'balance' => (float) $wallet->balance,
                'vodafone_cash_number' => PlatformSetting::getValue('vodafone_cash_number', ''),
                'instapay_address' => PlatformSetting::getValue('instapay_address', ''),
                'topup_requests' => $topups,
                'transactions' => $entries,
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
