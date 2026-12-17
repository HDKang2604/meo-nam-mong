<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    private const int SHIPPING_FEE = 30000;

    /** @return array<string|int, mixed> */
    public static function summary(Order $order): array
    {
        return ['id' => $order->id, 'status' => $order->status, 'total' => $order->total, 'created_at' => $order->created_at->toISOString()];
    }

    /** @return array<string|int, mixed> */
    public static function detail(Order $order): array
    {
        return [...self::summary($order), 'recipient_name' => $order->recipient_name, 'phone' => $order->phone, 'address' => $order->address, 'note' => $order->note, 'subtotal' => $order->subtotal, 'shipping' => $order->shipping, 'items' => $order->items->map->only(['id', 'name', 'size', 'color', 'quantity', 'unit_price'])];
    }

    public function show(Request $request): Response
    {
        $cart = CartController::cart($request);
        $prices = $cart['items']->mapWithKeys(fn (array $item): array => [$item['id'] => $item['product']['price']])->all();
        $checkout = $request->session()->get('shop_checkout');
        if ($checkout === null || $checkout['prices'] !== $prices) {
            $checkout = ['token' => (string) Str::uuid(), 'prices' => $prices];
            $request->session()->put('shop_checkout', $checkout);
        }

        return Inertia::render('shop/checkout', [
            'cart' => $cart,
            'shipping' => $cart['count'] > 0 ? self::SHIPPING_FEE : 0,
            'customerName' => $request->user()->name,
            'checkoutToken' => $checkout['token'],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'checkout_token' => ['required', 'uuid'],
            'recipient_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:1000'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);
        $userId = $request->user()->id;
        $token = $data['checkout_token'];
        $checkout = $request->session()->get('shop_checkout');
        $existingOrder = Order::query()->where('user_id', $userId)->where('checkout_token', $token)->first();
        if ($existingOrder !== null) {
            if (($checkout['token'] ?? null) === $token) {
                $request->session()->forget(['cart', 'shop_checkout']);
            }

            return redirect()->route('shop.orders.show', $existingOrder);
        }

        $cart = $request->session()->get('cart', []);
        if ($cart === []) {
            throw ValidationException::withMessages(['cart' => 'Giỏ hàng đang trống.']);
        }
        if (($checkout['token'] ?? null) !== $token) {
            throw ValidationException::withMessages(['cart' => 'Giỏ hàng đã thay đổi. Hãy kiểm tra lại đơn trước khi đặt hàng.']);
        }

        $order = DB::transaction(function () use ($userId, $data, $cart, $checkout) {
            $variants = ProductVariant::query()->with('product')->whereIn('id', array_keys($cart))->orderBy('id')->lockForUpdate()->get();
            if ($variants->count() !== count($cart)) {
                throw ValidationException::withMessages(['cart' => 'Sản phẩm không còn khả dụng.']);
            }
            $subtotal = 0;
            foreach ($variants as $variant) {
                $quantity = (int) $cart[$variant->id];
                if (! $variant->product->is_active || $quantity < 1 || $variant->stock < $quantity) {
                    throw ValidationException::withMessages(['cart' => 'Sản phẩm không còn đủ số lượng.']);
                }
                if (($checkout['prices'][$variant->id] ?? null) !== $variant->product->price) {
                    throw ValidationException::withMessages(['cart' => 'Giá sản phẩm đã thay đổi. Hãy kiểm tra lại đơn trước khi đặt hàng.']);
                }
                $updated = ProductVariant::whereKey($variant->id)->where('stock', '>=', $quantity)->decrement('stock', $quantity);
                if (! $updated) {
                    throw ValidationException::withMessages(['cart' => 'Sản phẩm không còn đủ số lượng.']);
                }
                $subtotal += $variant->product->price * $quantity;
            }
            $order = Order::create([
                ...$data,
                'user_id' => $userId,
                'subtotal' => $subtotal,
                'shipping' => self::SHIPPING_FEE,
                'total' => $subtotal + self::SHIPPING_FEE,
            ]);
            foreach ($variants as $variant) {
                $order->items()->create(['product_variant_id' => $variant->id, 'name' => $variant->product->name, 'size' => $variant->size, 'color' => $variant->color, 'quantity' => $cart[$variant->id], 'unit_price' => $variant->product->price]);
            }

            return $order;
        });
        $request->session()->forget(['cart', 'shop_checkout']);

        return redirect()->route('shop.orders.show', $order);
    }

    public function index(Request $request): Response
    {
        return Inertia::render('shop/orders', ['orders' => Order::where('user_id', $request->user()->id)->latest('id')->get()->map(fn ($order) => self::summary($order))]);
    }

    public function order(Request $request, Order $order): Response
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        return Inertia::render('shop/order', ['order' => self::detail($order->load('items'))]);
    }
}
