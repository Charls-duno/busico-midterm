<?php

namespace App\Http\Requests;

use App\Models\YardPlacement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateYardPlacementRequest extends FormRequest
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
            'yard_block' => ['required', 'regex:/^[A-Z][0-9]{1,2}$/'],
            'tier_level' => ['required', 'integer', 'between:1,5'],
            'yard_status' => ['required', Rule::in(YardPlacement::STATUSES)],
        ];
    }

    public function messages(): array
    {
        return (new StoreYardPlacementRequest)->messages();
    }
}
