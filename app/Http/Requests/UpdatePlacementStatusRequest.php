<?php

namespace App\Http\Requests;

use App\Models\YardPlacement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlacementStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'yard_status' => ['required', Rule::in(YardPlacement::STATUSES)],
        ];
    }

    public function messages(): array
    {
        return [
            'yard_status.required' => 'Yard status is required.',
            'yard_status.in' => 'Yard status must be in_yard, on_hold or departed.',
        ];
    }
}
