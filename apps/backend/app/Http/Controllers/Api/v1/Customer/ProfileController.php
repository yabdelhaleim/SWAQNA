<?php

namespace App\Http\Controllers\Api\v1\Customer;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\CustomerAddress;
use App\Models\ReelSave;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /**
     * GET /api/v1/customer/profile
     * استرجاع الملف الشخصي للعميل مع الإحصائيات
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        $ordersCount = Order::where('customer_id', $user->id)->count();
        $addressesCount = CustomerAddress::where('user_id', $user->id)->count();
        $favoritesCount = ReelSave::where('user_id', $user->id)->count();

        return response()->json([
            'success' => true,
            'data'    => [
                'id'                   => $user->id,
                'full_name'            => $user->full_name,
                'phone_number'         => $user->phone_number,
                'email'                => $user->email,
                'avatar_url'           => $user->avatar_url,
                'role'                 => $user->role,
                'orders_count'         => $ordersCount,
                'saved_addresses_count'=> $addressesCount,
                'favorites_count'      => $favoritesCount,
                'member_since'         => $user->created_at?->translatedFormat('F Y') ?? $user->created_at?->format('Y-m'),
            ],
        ]);
    }

    /**
     * PUT /api/v1/customer/profile
     * تحديث بيانات الملف الشخصي (الاسم، البريد الإلكتروني، الصورة)
     */
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'full_name'  => 'required|string|min:2|max:150',
            'email'      => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'avatar_url' => 'nullable|string|max:1000',
        ], [
            'full_name.required' => 'الاسم مطلوب',
            'full_name.min'      => 'يجب أن يتكون الاسم من حرفين على الأقل',
            'email.email'        => 'صيغة البريد الإلكتروني غير صالحة',
            'email.unique'       => 'البريد الإلكتروني مسجل بالفعل لمستخدم آخر',
        ]);

        $user->update([
            'full_name'  => $validated['full_name'],
            'email'      => $validated['email'] ?? null,
            'avatar_url' => $validated['avatar_url'] ?? $user->avatar_url,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث بيانات ملفك الشخصي بنجاح ✨',
            'data'    => [
                'id'           => $user->id,
                'full_name'    => $user->full_name,
                'phone_number' => $user->phone_number,
                'email'        => $user->email,
                'avatar_url'   => $user->avatar_url,
            ],
        ]);
    }

    /**
     * DELETE /api/v1/customer/account
     * حذف حساب العميل وإخفاء بياناته الشخصية مع الإبقاء على سجلات الطلبات والفواتير لأغراض قانونية
     */
    public function destroy(Request $request): JsonResponse
    {
        $this->anonymizeUser($request->user());

        return response()->json([
            'success' => true,
            'message' => 'تم حذف حسابك وبياناتك الشخصية بنجاح. يتم الاحتفاظ بسجلات الطلبات السابقة بشكل مجهول الهوية لأغراض قانونية ومالية.',
        ]);
    }

    /**
     * POST /api/v1/account-deletion-request
     * مسار عام لاستقبال طلبات حذف الحساب من صفحة الويب (/delete-account) بعد التحقق من ملكية الرقم بـ OTP
     */
    public function requestDeletionPublic(Request $request, OtpService $otpService): JsonResponse
    {
        $validated = $request->validate([
            'phone_number' => ['required', 'string', 'regex:/^(010|011|012|015)[0-9]{8}$/'],
            'otp'          => 'required|string|min:4|max:8',
            'reason'       => 'nullable|string|max:500',
        ], [
            'phone_number.regex' => 'من فضلك أدخل رقم موبايل مصري صحيح مكون من 11 رقم.',
            'otp.required'       => 'رمز التحقق (OTP) مطلوب لتأكيد ملكية الحساب.',
        ]);

        try {
            $otpService->verifyOtp($validated['phone_number'], $validated['otp']);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'رمز التحقق غير صحيح أو منتهي الصلاحية.',
            ], 422);
        }

        $user = User::where('phone_number', $validated['phone_number'])->first();
        if ($user) {
            $this->anonymizeUser($user);
            Log::info('Public account deletion executed via OTP', ['user_id' => $user->id]);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم التحقق من ملكية الحساب وحذف بياناتك الشخصية بنجاح.',
        ]);
    }

    private function anonymizeUser(User $user): void
    {
        DB::transaction(function () use ($user) {
            CustomerAddress::where('user_id', $user->id)->delete();
            ReelSave::where('user_id', $user->id)->delete();
            $user->tokens()->delete();

            $user->update([
                'full_name'    => 'حساب محذوف',
                'email'        => null,
                'avatar_url'   => null,
                'fcm_token'    => null,
                'phone_number' => 'del_' . substr((string) $user->id, 0, 8) . '_' . time(),
            ]);
        });
    }

    /**
     * POST /api/v1/customer/fcm-token
     */
    public function saveFcmToken(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fcm_token' => 'required|string|max:512',
        ]);

        $request->user()->update([
            'fcm_token' => $validated['fcm_token'],
        ]);

        return response()->json(['success' => true]);
    }
}
