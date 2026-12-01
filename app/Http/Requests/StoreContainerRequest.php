<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreContainerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    protected function prepareForValidation(): void
    {
        // Only so the unique check ignores case; the Service does the real sanitizing.
        $this->merge([
            'container_id' => strtoupper(trim((string) $this->container_id)),
            'iso_code' => strtoupper(trim((string) $this->iso_code)),
        ]);
    }

    public function rules(): array
    {
        return [
            'container_id' => ['required', 'regex:/^[A-Z]{4}[0-9]{7}$/', 'unique:containers,container_id'],
            'iso_code' => ['required', 'regex:/^[0-9]{2}[A-Z][0-9]$/'],
            'shipping_line' => ['required', 'string', 'max:100'],
            'vessel_name' => ['required', 'string', 'max:100'],
            'cargo_description' => ['nullable', 'string', 'max:255'],
<<<<<<< HEAD
            'gross_weight_tons' => ['required', 'numeric', 'min:0.01', 'max:40'],
            'arrival_timestamp' => ['required', 'date'],
=======
            'gross_weight_tons' => ['required', 'numeric', 'min:0.1', 'max:99999'],
            'arrival_timestamp' => ['required', 'date', 'before_or_equal:now'],
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
        ];
    }

    public function messages(): array
    {
        return [
            'container_id.required' => 'Container ID is required.',
            'container_id.regex' => 'Container ID must be 4 letters followed by 7 digits (e.g. MSCU1234567).',
            'container_id.unique' => 'This container ID is already registered.',
            'iso_code.required' => 'ISO code is required.',
            'iso_code.regex' => 'ISO code must be 2 digits, 1 letter, 1 digit (e.g. 22G1).',
            'shipping_line.required' => 'Shipping line is required.',
            'vessel_name.required' => 'Vessel name is required.',
            'gross_weight_tons.required' => 'Gross weight is required.',
            'gross_weight_tons.numeric' => 'Gross weight must be a number.',
            'gross_weight_tons.min' => 'Gross weight must be greater than zero.',
            'arrival_timestamp.required' => 'Arrival date and time is required.',
            'arrival_timestamp.before_or_equal' => 'Arrival time cannot be in the future.',
        ];
    }
}