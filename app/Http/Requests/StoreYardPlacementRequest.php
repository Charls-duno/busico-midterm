<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreYardPlacementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'container_id' => ['required', 'integer', 'exists:containers,id'],
            'yard_block' => ['required', 'string', 'regex:/^[A-Za-z][0-9]{1,2}$/'],
            'tier_level' => ['required', 'integer', 'between:1,5'],
            'yard_status' => ['required', Rule::in(['in_yard', 'on_hold', 'loaded', 'gated_out'])],
        ];
    }

    public function messages(): array
    {
        return [
            'container_id.required' => 'Select the container to place in the yard.',
            'container_id.exists' => 'The selected container does not exist.',
            'yard_block.regex' => 'Yard block must look like A1, B12, etc.',
            'tier_level.between' => 'Tier level must be between 1 and 5.',
            'yard_status.in' => 'Status must be in_yard, on_hold, loaded or gated_out.',
        ];
    }
}
