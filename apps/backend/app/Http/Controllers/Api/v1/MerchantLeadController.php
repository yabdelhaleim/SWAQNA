<?php

namespace App\Http\Controllers\Api\v1;

use App\Http\Controllers\Controller;
use App\Models\MerchantLead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MerchantLeadController extends Controller
{
    /**
     * Public endpoint: submit a merchant join request from the landing page.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'owner_name' => 'required|string|max:120',
            'store_name' => 'required|string|max:150',
            'phone' => ['required', 'string', 'regex:/^(010|011|012|015)[0-9]{8}$/'],
            'merchant_type' => 'nullable|in:HOME_KITCHEN,RESTAURANT,RETAIL_SHOP',
            'city' => 'required|string|max:120',
            'notes' => 'nullable|string|max:1000',
        ], [
            'phone.regex' => 'من فضلك أدخل رقم موبايل مصري صحيح مكون من 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015.',
            'city.required' => 'من فضلك اختر المحافظة.',
        ]);

        $lead = MerchantLead::create([
            'owner_name' => $validated['owner_name'],
            'store_name' => $validated['store_name'],
            'phone' => $validated['phone'],
            'merchant_type' => $validated['merchant_type'] ?? 'RESTAURANT',
            'city' => $validated['city'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'status' => 'NEW',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم استلام طلبك بنجاح! سيتواصل معك فريق سوقنا قريباً.',
            'data' => $lead,
        ], 201);
    }

    /**
     * Admin endpoint: list all merchant leads.
     */
    public function index(Request $request): JsonResponse
    {
        $query = MerchantLead::query()->orderByDesc('created_at');

        if ($request->filled('status') && $request->status !== 'ALL') {
            $query->where('status', $request->status);
        }

        $leads = $query->get();

        return response()->json([
            'success' => true,
            'data' => $leads,
        ]);
    }

    /**
     * Admin endpoint: update lead status or admin notes.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $lead = MerchantLead::findOrFail($id);

        $validated = $request->validate([
            'status' => 'nullable|in:NEW,CONTACTED,APPROVED,REJECTED',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $lead->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث حالة الطلب بنجاح',
            'data' => $lead->fresh(),
        ]);
    }
}
