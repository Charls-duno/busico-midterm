<?php

namespace App\Http\Requests;

use App\Models\YardPlacement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreYardPlacementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['yard_block' => strtoupper(trim((string) $this->yard_block))]);
    }

    public function rules(): array
    {
        return [
            'container_id' => ['required', 'integer', 'exists:containers,id'],
            'yard_block' => ['required', 'regex:/^[A-Z][0-9]{1,2}$/'],
            'tier_level' => ['required', 'integer', 'between:1,5'],
            'yard_status' => ['required', Rule::in(YardPlacement::STATUSES)],
        ];
    }

    public function messages(): array
    {
        return [
            'container_id.required' => 'Please choose a container.',
            'container_id.exists' => 'The selected container does not exist.',
            'yard_block.required' => 'Yard block is required.',
            'yard_block.regex' => 'Yard block must be a letter plus 1-2 digits (e.g. A2, B10).',
            'tier_level.required' => 'Tier level is required.',
            'tier_level.between' => 'Tier level must be between 1 and 5.',
            'yard_status.required' => 'Yard status is required.',
            'yard_status.in' => 'Yard status must be in_yard, on_hold or departed.',
        ];
    }
}