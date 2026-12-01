<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vessel extends Model
{
    protected $fillable = ['vessel_name', 'shipping_line'];

    public function containers(): HasMany
    {
        return $this->hasMany(Container::class);
    }
}