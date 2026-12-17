<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'recipient_name' => fake()->name(), 'phone' => fake()->phoneNumber(), 'address' => fake()->address(), 'subtotal' => 100000, 'shipping' => 30000, 'total' => 130000];
    }
}
