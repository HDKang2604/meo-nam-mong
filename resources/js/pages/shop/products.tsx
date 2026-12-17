import { Head, router } from '@inertiajs/react';
import * as routes from '@/routes/shop/products';
import {
    Page,
    ProductGrid,
    input,
    type Product,
} from '@/components/shop/common';
export default function Products({
    products,
    categories,
    filters,
}: {
    products: Product[];
    categories: string[];
    filters: { category: string; q: string; sort: string };
}) {
    return (
        <Page title="Tất cả sản phẩm">
            <Head title="Sản phẩm" />
            <form
                className="mb-8 flex flex-wrap gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    router.get(
                        routes.index.url(),
                        Object.fromEntries(data.entries()),
                        { preserveState: true },
                    );
                }}
            >
                <input
                    className={`${input} sm:max-w-xs`}
                    name="q"
                    defaultValue={filters.q}
                    placeholder="Tìm sản phẩm..."
                    aria-label="Tìm sản phẩm"
                />
                <select
                    className={`${input} sm:w-auto`}
                    name="category"
                    defaultValue={filters.category}
                    aria-label="Danh mục"
                >
                    <option value="">Tất cả danh mục</option>
                    {categories.map((c) => (
                        <option key={c}>{c}</option>
                    ))}
                </select>
                <select
                    className={`${input} sm:w-auto`}
                    name="sort"
                    defaultValue={filters.sort}
                    aria-label="Sắp xếp"
                >
                    <option value="newest">Mới nhất</option>
                    <option value="price-asc">Giá tăng dần</option>
                    <option value="price-desc">Giá giảm dần</option>
                </select>
                <button className="border border-[#303d30] px-6 py-3 text-sm">
                    Áp dụng
                </button>
            </form>
            <ProductGrid products={products} />
        </Page>
    );
}
