<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminProductController extends Controller
{
    /** @return array<string|int, mixed> */
    private function summary(Product $product): array
    {
        return [...$product->card(), 'is_active' => $product->is_active, 'stock' => $product->variants->sum('stock')];
    }

    public function index(): Response
    {
        return Inertia::render('shop/admin/products', ['products' => Product::with('variants')->latest('id')->get()->map(fn ($product) => $this->summary($product))]);
    }

    public function create(): Response
    {
        return Inertia::render('shop/admin/product-form', ['product' => null]);
    }

    public function edit(Product $product): Response
    {
        $product->load('variants');

        return Inertia::render('shop/admin/product-form', ['product' => [...$this->summary($product), 'description' => $product->description, 'variants' => $product->variants->map->only(['id', 'size', 'color', 'stock'])]]);
    }

    private function save(Request $request, ?Product $product = null): void
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'], 'category' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'], 'price' => ['required', 'integer', 'min:0', 'max:100000000'],
            'image_url' => ['nullable', 'string', 'max:2048', function ($attribute, $value, $fail) {
                if (! str_starts_with($value, '/images/shop/') && ! preg_match('#^https?://#i', $value)) {
                    $fail('Đường dẫn ảnh không hợp lệ.');
                }
            }],
            'is_active' => ['required', 'boolean'], 'variants' => ['required', 'array', 'list', 'min:1', 'max:100'],
            'variants.*.id' => ['nullable', 'integer', 'min:1', 'distinct'], 'variants.*.original_stock' => ['required_with:variants.*.id', 'nullable', 'integer', 'min:0'], 'variants.*.size' => ['required', 'string', 'max:50'],
            'variants.*.color' => ['required', 'string', 'max:100'], 'variants.*.stock' => ['required', 'integer', 'min:0', 'max:1000000'],
        ]);
        DB::transaction(function () use ($data, $product) {
            $attributes = Arr::except($data, ['variants']);
            if (! $product) {
                $product = Product::create([...$attributes, 'slug' => Str::slug(Str::limit($data['name'], 200, '')).'-'.Str::lower(Str::random(6))]);
            } else {
                $product->update($attributes);
            }
            $existing = $product->variants()->get()->keyBy('id');
            $combinations = [];
            foreach ($existing as $existingVariant) {
                $combinations[mb_strtolower($existingVariant->size)][mb_strtolower($existingVariant->color)] = true;
            }
            foreach ($data['variants'] as $variant) {
                if (isset($variant['id'])) {
                    $current = $existing->get($variant['id']);
                    if ($current === null) {
                        throw ValidationException::withMessages(['variants' => 'Phiên bản sản phẩm không hợp lệ.']);
                    }
                    if ($current->size !== $variant['size'] || $current->color !== $variant['color']) {
                        throw ValidationException::withMessages(['variants' => 'Màu và kích cỡ của phiên bản đã lưu không thể chỉnh sửa.']);
                    }
                    if ((int) $variant['stock'] !== (int) $variant['original_stock']) {
                        $updated = $product->variants()->whereKey($variant['id'])->where('stock', $variant['original_stock'])->update(['stock' => $variant['stock']]);
                        if (! $updated) {
                            throw ValidationException::withMessages(['variants' => 'Tồn kho đã thay đổi. Hãy tải lại sản phẩm trước khi cập nhật.']);
                        }
                    }
                } else {
                    $size = mb_strtolower($variant['size']);
                    $color = mb_strtolower($variant['color']);
                    if (isset($combinations[$size][$color])) {
                        throw ValidationException::withMessages(['variants' => 'Mỗi cặp kích cỡ và màu sắc chỉ được xuất hiện một lần.']);
                    }
                    $combinations[$size][$color] = true;
                    $product->variants()->create(Arr::only($variant, ['size', 'color', 'stock']));
                }
            }
        });
    }

    public function store(Request $request): RedirectResponse
    {
        $this->save($request);

        return redirect()->route('admin.products.index');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $this->save($request, $product);

        return redirect()->route('admin.products.index');
    }
}
