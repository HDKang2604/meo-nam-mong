import { Link, Head } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import * as routes from '@/routes/shop/products';
import {
    Layout,
    ProductGrid,
    button,
    type Product,
} from '@/components/shop/common';
export default function Home({
    products,
    categories,
}: {
    products: Product[];
    categories: string[];
}) {
    return (
        <Layout>
            <Head title="Trang chủ" />
            <main className="pb-20">
                <section className="mx-auto grid max-w-7xl md:grid-cols-[0.85fr_1.15fr]">
                    <div className="flex flex-col items-start justify-center bg-[#eeeee1] px-7 py-14 md:px-10 lg:px-16">
                        <p className="mb-6 text-xs font-medium tracking-[0.23em] text-[#4d614b] uppercase">
                            Bộ sưu tập Mori Girl
                        </p>
                        <h1 className="max-w-lg font-shop-heading text-5xl leading-[1.1] lg:text-6xl">
                            Một góc rừng
                            <br />
                            trong tủ đồ.
                        </h1>
                        <p className="mt-6 max-w-sm text-sm leading-7 text-[#4e5c4b]">
                            Váy linen dáng rộng, áo cổ ren và cardigan dệt kim
                            để mặc nhiều lớp theo cách của bạn.
                        </p>
                        <Link
                            href={routes.index()}
                            className={`mt-9 ${button}`}
                        >
                            Khám phá bộ sưu tập <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="relative aspect-[6/5] overflow-hidden bg-[#dce3d7] md:aspect-[7/6]">
                        <img
                            src="/images/shop/hero.webp"
                            alt="Người mặc váy vintage giữa những tán lá lớn"
                            className="absolute inset-0 h-full w-full object-cover"
                            fetchPriority="high"
                        />
                    </div>
                </section>
                <section className="mx-auto max-w-7xl px-5 pt-16 lg:px-10 lg:pt-24">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <h2 className="font-shop-heading text-4xl">
                            Sản phẩm nổi bật
                        </h2>
                        <Link
                            href={routes.index()}
                            className="flex items-center gap-2 text-sm"
                        >
                            Xem tất cả <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="mb-8 flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <Link
                                key={category}
                                href={routes.index({ query: { category } })}
                                className="rounded-full border border-[#cbd0c2] px-4 py-2 text-sm hover:bg-[#e6eadf]"
                            >
                                {category}
                            </Link>
                        ))}
                    </div>
                    <ProductGrid products={products} />
                </section>
            </main>
        </Layout>
    );
}
