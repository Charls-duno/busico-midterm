<?php
use App\Models\User;
User::where('name', 'Admin')->update(['role' => 'admin']);
dump(User::all(['id','name','email','role','shipping_line_id'])->toArray());
