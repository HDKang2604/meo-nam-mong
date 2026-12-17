<?php

namespace App\Http\Controllers;

use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    /** @return array<string|int, mixed> */
    public static function cart(Request $request): array
    {
        $cart = $request->session()->get('cart', []);
        $variants = ProductVariant::query()->with('product.variants')->whereIn('id', array_keys($cart))->get();
        $items = $variants->filter(fn ($variant) => $variant->product && $variant->product->is_active)->map(fn ($variant) => [
            'id' => $variant->id, 'quantity' => (int) $cart[$variant->id], 'stock' => $variant->stock,
            'size' => $variant->size, 'color' => $variant->color, 'product' => $variant->product->card(),
        ])->values();

        $availableCart = $items->mapWithKeys(fn ($item) => [$item['id'] => $item['quantity']])->all();
        if ($availableCart != $cart) {
            $request->session()->put('cart', $availableCart);
            $request->session()->forget('shop_checkout');
        }

        return ['items' => $items, 'subtotal' => $items->sum(fn ($item) => $item['quantity'] * $item['product']['price']), 'count' => $items->sum('quantity')];
    }

    public function index(Request $request): Response
    {
        return Inertia::render('shop/cart', ['cart' => self::cart($request)]);
    }

    public function store(Request $request): RedirectResponse
    {
        /** @var array<string, mixed> $data */
        $data = $request->validate(['variant_id' => ['required', 'integer', 'exists:product_variants,id'], 'quantity' => ['required', 'integer', 'min:1', 'max:100']]);
        $variant = ProductVariant::with('product')->whereKey($data['variant_id'])->firstOrFail();
        $cart = $request->session()->get('cart', []);
        $quantity = ($cart[$variant->id] ?? 0) + $data['quantity'];
        if (! $variant->product->is_active || $quantity > 100 || $quantity > $variant->stock) {
            return back()->withErrors(['quantity' => 'Số lượng vượt quá tồn kho.']);
        }
        $cart[$variant->id] = $quantity;
        $request->session()->put('cart', $cart);
        $request->session()->forget('shop_checkout');

        return back();
    }

    public function update(Request $request, ProductVariant $variant): RedirectResponse
    {
        /** @var array<string, mixed> $data */
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:1', 'max:100']]);
        if ($data['quantity'] > $variant->stock || ! $variant->product->is_active) {
            return back()->withErrors(['quantity' => 'Số lượng vượt quá tồn kho.']);
        }
        $cart = $request->session()->get('cart', []);
        if (isset($cart[$variant->id]) && (int) $cart[$variant->id] !== (int) $data['quantity']) {
            $cart[$variant->id] = $data['quantity'];
            $request->session()->put('cart', $cart);
            $request->session()->forget('shop_checkout');
        }

        return back();
    }

    public function destroy(Request $request, ProductVariant $variant): RedirectResponse
    {
        $cart = $request->session()->get('cart', []);
        unset($cart[$variant->id]);
        $request->session()->put('cart', $cart);
        $request->session()->forget('shop_checkout');

        return back();
    }
}
