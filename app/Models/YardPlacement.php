<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class YardPlacement extends Model
{
    public const STATUSES = ['in_yard', 'on_hold', 'departed'];

    protected $fillable = [
        'container_id',
        'yard_block',
        'tier_level',
        'dwell_days',
        'demurrage_fee',
        'yard_status',
        'placed_at',
    ];

    protected $casts = [
        'tier_level' => 'integer',
        'dwell_days' => 'integer',
        'demurrage_fee' => 'decimal:2',
        'placed_at' => 'datetime',
    ];

    public function container(): BelongsTo
    {
        return $this->belongsTo(Container::class);
    }
}