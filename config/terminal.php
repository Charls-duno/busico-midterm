<?php

return [
    'free_days' => 5,
    'tier1_limit' => 10,
    'tier1_rate' => 50.00,
    'tier2_rate' => 100.00,

    'statuses' => [
        'in_yard' => 'in_yard',
        'on_hold' => 'on_hold',
        'loaded' => 'loaded',
        'departed' => 'gated_out',
    ],

    'released_statuses' => ['loaded', 'gated_out'],

    'block_capacity' => 20,
    'per_page' => 15,
];
