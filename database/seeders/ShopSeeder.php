<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ShopSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['ao-co-ren-may', 'Áo cổ ren Mây', 'Áo kiểu', 390000, 'blouse.webp', 'Kem', 'Áo cotton dáng rộng, có cổ ren tròn và tay nhún nhẹ. Có thể mặc riêng hoặc phối dưới váy hai dây để lộ viền cổ.'],
            ['vay-linen-dao-rung', 'Váy linen Dạo Rừng', 'Váy', 690000, 'dress.webp', 'Rêu', 'Váy linen dài màu rêu, dáng suông nhẹ với phần chân váy nhún. Phối cùng cardigan nâu khi trời dịu mát.'],
            ['chan-vay-hoa-duong-xi', 'Chân váy hoa Dương Xỉ', 'Chân váy', 490000, 'skirt.webp', 'Nâu hoa nhỏ', 'Chân váy cotton dài với họa tiết hoa nhỏ trên nền nâu. Dáng rộng, dễ phối cùng áo màu kem.'],
            ['cardigan-len-hat-de', 'Cardigan len Hạt Dẻ', 'Áo khoác', 590000, 'cardigan.webp', 'Nâu hạt dẻ', 'Cardigan len dệt cổ chữ V, khuy gỗ và hai túi trước. Dáng vai rơi để khoác ngoài áo hoặc váy.'],
        ] as [$slug, $name, $category, $price, $image, $color, $description]) {
            DB::transaction(function () use ($slug, $name, $category, $price, $image, $color, $description): void {
                $product = Product::firstOrCreate(['slug' => $slug], [
                    'name' => $name,
                    'category' => $category,
                    'description' => $description,
                    'price' => $price,
                    'image_url' => '/images/shop/'.$image,
                    'is_active' => true,
                ]);
                if (! $product->wasRecentlyCreated) {
                    return;
                }

                foreach (['S', 'M', 'L'] as $size) {
                    $product->variants()->create(['size' => $size, 'color' => $color, 'stock' => 10]);
                }
            });
        }
    }
}
