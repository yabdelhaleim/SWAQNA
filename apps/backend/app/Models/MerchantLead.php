<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MerchantLead extends Model
{
    use HasUuids;

    protected $fillable = [
        'owner_name',
        'store_name',
        'phone',
        'merchant_type',
        'city',
        'notes',
        'status',
        'admin_notes',
    ];
}
