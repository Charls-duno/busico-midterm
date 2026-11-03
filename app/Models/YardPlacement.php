<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

class YardPlacement extends Model
{
    public const ACTIVE_STATUSES = ['in_yard', 'on_hold'];

    protected $fillable = [
        'container_id',
        'yard_block',
        'tier_level',
        'yard_status',
        'dwell_days',
        'demurrage_fee',
        'released_at',
    ];

    protected $casts = [
        'tier_level' => 'integer',
        'dwell_days' => 'integer',
        'demurrage_fee' => 'decimal:2',
        'released_at' => 'datetime',
    ];

    public function container(): BelongsTo
    {
        return $this->belongsTo(Container::class);
    }

    public function vessel(): HasOneThrough
    {
        return $this->hasOneThrough(
            Vessel::class, Container::class,
            'id', 'id', 'container_id', 'vessel_id'
        );
    }
}
