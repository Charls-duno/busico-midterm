<?php
use App\Models\ShippingLine;
use App\Models\User;

$line = ShippingLine::first() ?? ShippingLine::forceCreate(['name' => 'Maersk']);

User::whereNull('shipping_line_id')->update(['shipping_line_id' => $line->id]);
User::where('name', 'charls busico')->update(['role' => 'admin']);

dump(User::all(['id', 'name', 'email', 'role', 'shipping_line_id'])->toArray());
