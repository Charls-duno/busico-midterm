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

    public function rules(): array
    {
        $id = $this->route('container');

        return [
            'container_number' => ['required', 'string', 'regex:/^[A-Za-z]{4}\d{7}$/',
                                    Rule::unique('containers', 'container_number')->ignore($id)],
            'iso_code' => ['required', 'string', 'regex:/^[A-Za-z0-9]{4}$/'],
            'vessel_name' => ['required', 'string', 'max:100'],
            'shipping_line' => ['required', 'string', 'max:100'],
            'cargo_description' => ['nullable', 'string', 'max:255'],
            'gross_weight_tons' => ['required', 'numeric', 'min:0.01', 'max:40'],
            'arrival_timestamp' => ['required', 'date', 'before_or_equal:now'],
        ];
    }

    public function messages(): array
    {
        return [
            'container_number.required' => 'The container number is required.',
            'container_number.regex' => 'Container number must be 4 letters followed by 7 digits (e.g. MSCU1234567).',
            'container_number.unique' => 'Another container already uses this number.',
            'iso_code.regex' => 'ISO type code must be exactly 4 alphanumeric characters (e.g. 22G1).',
            'vessel_name.required' => 'The vessel name is required.',
            'shipping_line.required' => 'The shipping line is required.',
            'gross_weight_tons.max' => 'Gross weight cannot exceed 40 tons.',
            'arrival_timestamp.before_or_equal' => 'Arrival time cannot be in the future.',
        ];
    }
}