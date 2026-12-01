<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContainerMovement extends Model
{
    protected $fillable = [
        'container_id',
        'action',
        'from_status',
        'to_status',
        'yard_block',
        'tier_level',
    ];

    public function container(): BelongsTo
    {
        return $this->belongsTo(Container::class);
    }
}
