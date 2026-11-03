<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Container extends Model
{
    protected $fillable = [
        'container_number',
        'iso_code',
        'vessel_id',
        'cargo_description',
        'gross_weight_tons',
        'arrival_timestamp',
    ];

    protected $casts = [
        'gross_weight_tons' => 'decimal:2',
        'arrival_timestamp' => 'datetime',
    ];

    public function vessel(): BelongsTo
    {
        return $this->belongsTo(Vessel::class);
    }

    public function yardPlacements(): HasMany
    {
        return $this->hasMany(YardPlacement::class);
    }

    public function currentPlacement(): HasOne
    {
        return $this->hasOne(YardPlacement::class)
            ->whereIn('yard_status', ['in_yard', 'on_hold'])
            ->latestOfMany();
    }
}