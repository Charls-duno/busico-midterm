<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateContainerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'container_id' => strtoupper(trim((string) $this->container_id)),
            'iso_code' => strtoupper(trim((string) $this->iso_code)),
        ]);
    }

    public function rules(): array
    {
        // Works with both a bound model and a plain id in the route.
        $current = $this->route('container') ?? $this->route('id');

        return [
            'container_id' => [
                'required',
                'regex:/^[A-Z]{4}[0-9]{7}$/',
                Rule::unique('containers', 'container_id')->ignore($current),
            ],
            'iso_code' => ['required', 'regex:/^[0-9]{2}[A-Z][0-9]$/'],
            'shipping_line' => ['required', 'string', 'max:100'],
            'vessel_name' => ['required', 'string', 'max:100'],
            'cargo_description' => ['nullable', 'string', 'max:255'],
            'gross_weight_tons' => ['required', 'numeric', 'min:0.1', 'max:99999'],
            'arrival_timestamp' => ['required', 'date', 'before_or_equal:now'],
        ];
    }

    public function messages(): array
    {
        return (new StoreContainerRequest)->messages();
    }
}
