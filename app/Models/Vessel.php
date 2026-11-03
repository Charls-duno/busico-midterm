<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Vessel extends Model
{
    protected $fillable = ['vessel_name', 'shipping_line'];

    public function containers(): HasMany
    {
        return $this->hasMany(Container::class);
    }

    public function yardPlacements(): HasManyThrough
    {
        return $this->hasManyThrough(YardPlacement::class, Container::class);
    }
}
