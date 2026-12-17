<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    /** @return array<string|int, mixed> */
    private function categories(): array
    {
        return Product::query()->where('is_active', true)->distinct()->orderBy('category')->pluck('category')->all();
    }

    public function home(): Response
    {
        return Inertia::render('shop/home', ['products' => Product::query()->where('is_active', true)->with('variants')->latest('id')->limit(4)->get()->map->card(), 'categories' => $this->categories()]);
    }

    public function index(Request $request): Response
    {
        $filters = ['q' => $request->string('q')->toString(), 'category' => $request->string('category')->toString(), 'sort' => $request->string('sort', 'newest')->toString()];
        $query = Product::query()->where('is_active', true)->with('variants');
        if ($filters['q'] !== '') {
            $query->where('name', 'like', '%'.$filters['q'].'%');
        }
        if ($filters['category'] !== '') {
            $query->where('category', $filters['category']);
        }
        match ($filters['sort']) {
            'price-asc' => $query->orderBy('price'),
            'price-desc' => $query->orderByDesc('price'),
            default => $query->latest('id'),
        };

        return Inertia::render('shop/products', ['products' => $query->get()->map->card(), 'categories' => $this->categories(), 'filters' => $filters]);
    }

    public function show(Product $product): Response
    {
        abort_unless($product->is_active, 404);
        $product->load('variants');

        return Inertia::render('shop/product', ['product' => [...$product->card(), 'description' => $product->description, 'variants' => $product->variants->map->only(['id', 'size', 'color', 'stock'])]]);
    }
}
