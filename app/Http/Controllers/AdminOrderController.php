<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminOrderController extends Controller
{
    /** @return array<string|int, mixed> */
    private function allowed(Order $order): array
    {
        return match ($order->status) {
            'pending' => ['confirmed', 'cancelled'],
            'confirmed' => ['shipping', 'cancelled'],
            'shipping' => ['completed'],
            default => [],
        };
    }

    public function index(): Response
    {
        return Inertia::render('shop/admin/orders', ['orders' => Order::latest('id')->get()->map(fn ($order) => [...CheckoutController::summary($order), 'recipient_name' => $order->recipient_name])]);
    }

    public function show(Order $order): Response
    {
        return Inertia::render('shop/admin/order', ['order' => CheckoutController::detail($order->load('items')), 'allowedStatuses' => $this->allowed($order)]);
    }

    public function update(Request $request, Order $order): RedirectResponse
    {
        /** @var array<string, mixed> $data */
        $data = $request->validate(['status' => ['required', 'string']]);
        DB::transaction(function () use ($order, $data) {
            $order = Order::whereKey($order->id)->lockForUpdate()->firstOrFail();
            if (! in_array($data['status'], $this->allowed($order), true)) {
                throw ValidationException::withMessages(['status' => 'Trạng thái không hợp lệ.']);
            }
            $updated = Order::whereKey($order->id)->where('status', $order->status)->update(['status' => $data['status']]);
            if (! $updated) {
                throw ValidationException::withMessages(['status' => 'Trạng thái đơn vừa thay đổi. Hãy tải lại đơn trước khi cập nhật.']);
            }
            if ($data['status'] === 'cancelled') {
                foreach ($order->items as $item) {
                    ProductVariant::whereKey($item->product_variant_id)->increment('stock', $item->quantity);
                }
            }
        });

        return back();
    }
}
