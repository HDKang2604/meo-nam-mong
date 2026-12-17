<?php

use App\Http\Controllers\AdminOrderController;
use App\Http\Controllers\AdminProductController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ShopController;
use Illuminate\Support\Facades\Route;

Route::get('/', [ShopController::class, 'home'])->name('home');
Route::get('/san-pham', [ShopController::class, 'index'])->name('shop.products.index');
Route::get('/san-pham/{product:slug}', [ShopController::class, 'show'])->name('shop.products.show');
Route::get('/gio-hang', [CartController::class, 'index'])->name('shop.cart.index');
Route::post('/gio-hang', [CartController::class, 'store'])->name('shop.cart.store');
Route::patch('/gio-hang/{variant}', [CartController::class, 'update'])->name('shop.cart.update');
Route::delete('/gio-hang/{variant}', [CartController::class, 'destroy'])->name('shop.cart.destroy');
Route::middleware('auth')->group(function () {
    Route::get('/dat-hang', [CheckoutController::class, 'show'])->name('shop.checkout.show');
    Route::post('/dat-hang', [CheckoutController::class, 'store'])->block()->name('shop.checkout.store');
    Route::get('/don-hang', [CheckoutController::class, 'index'])->name('shop.orders.index');
    Route::get('/don-hang/{order}', [CheckoutController::class, 'order'])->name('shop.orders.show');
    Route::middleware('can:manage-shop')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/san-pham', [AdminProductController::class, 'index'])->name('products.index');
        Route::get('/san-pham/tao', [AdminProductController::class, 'create'])->name('products.create');
        Route::post('/san-pham', [AdminProductController::class, 'store'])->name('products.store');
        Route::get('/san-pham/{product}/sua', [AdminProductController::class, 'edit'])->name('products.edit');
        Route::put('/san-pham/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::get('/don-hang', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('/don-hang/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
        Route::patch('/don-hang/{order}', [AdminOrderController::class, 'update'])->name('orders.update');
    });
});
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});
require __DIR__.'/settings.php';
