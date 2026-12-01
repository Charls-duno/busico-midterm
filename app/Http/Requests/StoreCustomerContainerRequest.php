<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCustomerContainerRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user?->role === 'customer' && filled($user->shipping_line);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'container_number' => strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) $this->input('container_number'))),
            'iso_code' => strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) $this->input('iso_code'))),
        ]);
    }

    public function rules(): array
    {
        return [
            'vessel_name' => ['required', 'string', 'max:100'],
            'container_number' => ['required', 'string', 'max:20', 'unique:containers,container_number'],
            'iso_code' => ['required', 'string', 'max:10'],
            'cargo_description' => ['nullable', 'string', 'max:255'],
            'gross_weight_tons' => ['required', 'numeric', 'min:0.01', 'max:100'],
            'arrival_timestamp' => ['required', 'date'],
            'expected_dwell_days' => ['nullable', 'integer', 'min:0', 'max:365'],
        ];
    }

    public function messages(): array
    {
        return [
            'vessel_name.required' => 'Enter the vessel name.',
            'container_number.required' => 'Enter the container number.',
            'container_number.unique' => 'That container number is already registered.',
            'iso_code.required' => 'Enter the ISO code.',
            'gross_weight_tons.required' => 'Enter the gross weight in tons.',
            'gross_weight_tons.max' => 'Gross weight cannot be more than 100 tons.',
            'arrival_timestamp.required' => 'Enter the arrival date and time.',
            'expected_dwell_days.integer' => 'Planned dwell days must be a whole number.',
        ];
    }
}
