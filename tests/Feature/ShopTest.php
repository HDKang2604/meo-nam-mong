<?php

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

test('customers can place an order and stock is reduced', function () {
    $user = User::factory()->create();
    $product = Product::factory()->create(['price' => 100000]);
    $variant = $product->variants()->create(['size' => 'M', 'color' => 'Kem', 'stock' => 2]);
    $token = (string) Str::uuid();
    $this->actingAs($user)->withSession(['cart' => [$variant->id => 2], 'shop_checkout' => ['token' => $token, 'prices' => [$variant->id => $product->price]]])
        ->post(route('shop.checkout.store'), ['checkout_token' => $token, 'recipient_name' => 'An', 'phone' => '0900000000', 'address' => 'Hanoi'])
        ->assertRedirect();
    $this->assertDatabaseHas('orders', ['user_id' => $user->id, 'subtotal' => 200000, 'total' => 230000]);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 0]);
});
test('checkout rejects insufficient stock without creating an order', function () {
    $user = User::factory()->create();
    $product = Product::factory()->create(['price' => 100000]);
    $variant = $product->variants()->create(['size' => 'M', 'color' => 'Kem', 'stock' => 1]);
    $token = (string) Str::uuid();
    $this->actingAs($user)->withSession(['cart' => [$variant->id => 2], 'shop_checkout' => ['token' => $token, 'prices' => [$variant->id => $product->price]]])
        ->post(route('shop.checkout.store'), ['checkout_token' => $token, 'recipient_name' => 'An', 'phone' => '0900000000', 'address' => 'Hanoi'])
        ->assertSessionHasErrors('cart');
    $this->assertDatabaseCount('orders', 0);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 1]);
});
test('ordinary users cannot access admin', function () {
    $this->actingAs(User::factory()->create())->get(route('admin.products.index'))->assertForbidden();
});
test('customers cannot view another customers order', function () {
    $owner = User::factory()->create();
    $order = Order::create(['user_id' => $owner->id, 'recipient_name' => 'An', 'phone' => '0900000000', 'address' => 'Hanoi', 'subtotal' => 1, 'shipping' => 1, 'total' => 2]);
    $this->actingAs(User::factory()->create())->get(route('shop.orders.show', $order))->assertNotFound();
});

test('retrying checkout returns the existing order without reducing stock again', function () {
    $user = User::factory()->create();
    $variant = ProductVariant::factory()->create(['stock' => 2]);
    $token = (string) Str::uuid();
    $session = ['cart' => [$variant->id => 1], 'shop_checkout' => ['token' => $token, 'prices' => [$variant->id => $variant->product->price]]];
    $details = ['checkout_token' => $token, 'recipient_name' => 'An', 'phone' => '0900000000', 'address' => 'Hanoi'];
    $this->actingAs($user)->withSession($session)->post(route('shop.checkout.store'), $details)->assertRedirect();
    $order = Order::query()->sole();

    $response = $this->withSession($session)->post(route('shop.checkout.store'), $details);

    $response->assertRedirect(route('shop.orders.show', $order))->assertSessionMissing('cart');
    $this->assertDatabaseCount('orders', 1);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 1]);
});

test('customers must review a changed price before checkout creates an order', function () {
    $product = Product::factory()->create(['price' => 390000]);
    $variant = ProductVariant::factory()->for($product)->create(['stock' => 2]);
    $this->actingAs(User::factory()->create())->withSession(['cart' => [$variant->id => 1]])
        ->get(route('shop.checkout.show'))->assertOk();
    $token = session('shop_checkout.token');
    $product->update(['price' => 420000]);

    $response = $this->from(route('shop.checkout.show'))->post(route('shop.checkout.store'), [
        'checkout_token' => $token, 'recipient_name' => 'An', 'phone' => '0900000000', 'address' => 'Hanoi',
    ]);

    $response->assertSessionHasErrors('cart');
    $this->assertDatabaseCount('orders', 0);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 2]);
    $this->get(route('shop.checkout.show'))->assertInertia(fn (Assert $page) => $page
        ->where('cart.subtotal', 420000)
        ->where('checkoutToken', fn (string $newToken): bool => $newToken !== $token));
});

test('guests must sign in before checkout', function () {
    $this->get(route('shop.checkout.show'))->assertRedirect(route('login'));
});

test('adding more than the cart limit is rejected', function () {
    $variant = ProductVariant::factory()->create(['stock' => 200]);
    $this->withSession(['cart' => [$variant->id => 90]])->post(route('shop.cart.store'), ['variant_id' => $variant->id, 'quantity' => 11])->assertSessionHasErrors('quantity');
});

test('an archived product is removed from the cart without removing active items', function () {
    $archived = Product::factory()->create(['is_active' => false]);
    $archivedVariant = ProductVariant::factory()->for($archived)->create();
    $activeVariant = ProductVariant::factory()->create();

    $response = $this->withSession(['cart' => [$archivedVariant->id => 1, $activeVariant->id => 2]])
        ->get(route('shop.cart.index'));

    $response->assertSessionHas('cart', [$activeVariant->id => 2]);
    $response->assertInertia(fn (Assert $page) => $page
        ->component('shop/cart')
        ->where('shopCartCount', 2)
        ->has('cart.items', 1)
        ->where('cart.items.0.id', $activeVariant->id));
});

test('duplicate size and color combinations are rejected without creating a product', function () {
    $admin = User::factory()->create(['is_admin' => true]);

    $response = $this->actingAs($admin)->post(route('admin.products.store'), [
        'name' => 'Áo cổ ren',
        'category' => 'Áo kiểu',
        'description' => 'Áo cotton dáng rộng',
        'price' => 390000,
        'is_active' => true,
        'variants' => [
            ['size' => 'S', 'color' => 'Kem', 'stock' => 5],
            ['size' => 'S', 'color' => 'kem', 'stock' => 8],
        ],
    ]);

    $response->assertSessionHasErrors('variants');
    $this->assertDatabaseCount('products', 0);
    $this->assertDatabaseCount('product_variants', 0);
});

test('stale stock updates are rejected', function () {
    $admin = User::factory()->create();
    $admin->forceFill(['is_admin' => true])->save();
    $product = Product::factory()->create();
    $variant = $product->variants()->create(['size' => 'M', 'color' => 'Kem', 'stock' => 9]);
    $this->actingAs($admin)->put(route('admin.products.update', $product), ['name' => $product->name, 'category' => $product->category, 'description' => $product->description, 'price' => $product->price, 'is_active' => true, 'variants' => [['id' => $variant->id, 'size' => 'M', 'color' => 'Kem', 'stock' => 15, 'original_stock' => 10]]])->assertSessionHasErrors('variants');
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 9]);
});

test('cancelling an order restores stock once', function () {
    $admin = User::factory()->create();
    $admin->forceFill(['is_admin' => true])->save();
    $variant = ProductVariant::factory()->create(['stock' => 2]);
    $order = Order::factory()->create();
    $order->items()->create(['product_variant_id' => $variant->id, 'name' => 'Ao', 'size' => 'M', 'color' => 'Kem', 'quantity' => 2, 'unit_price' => 100000]);
    $this->actingAs($admin)->patch(route('admin.orders.update', $order), ['status' => 'cancelled'])->assertRedirect();
    $this->patch(route('admin.orders.update', $order), ['status' => 'cancelled'])->assertSessionHasErrors('status');
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 4]);
});
