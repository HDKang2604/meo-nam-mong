<?php

namespace App\Models;

use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    /** @return HasMany<ProductVariant, $this> */
    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    /** @return array<string, mixed> */
    public function card(): array
    {
        return ['id' => $this->id, 'slug' => $this->slug, 'name' => $this->name, 'category' => $this->category, 'price' => $this->price, 'image_url' => $this->image_url, 'in_stock' => $this->variants->contains(fn ($variant) => $variant->stock > 0)];
    }
}
