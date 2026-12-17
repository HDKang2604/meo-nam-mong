import { Link } from '@inertiajs/react';
import * as routes from '@/routes/admin/products';
import {
    Page,
    AdminNav,
    button,
    money,
    type Product,
} from '@/components/shop/common';
export type AdminProduct = Product & { is_active: boolean; stock: number };
export default function AdminProducts({
    products,
}: {
    products: AdminProduct[];
}) {
    return (
        <Page title="Quản lý sản phẩm">
            <AdminNav />
            <Link href={routes.create()} className={button}>
                Thêm sản phẩm
            </Link>
            <div className="mt-6 divide-y divide-[#dedfd3]">
                {products.map((product) => (
                    <Link
                        key={product.id}
                        href={routes.edit(product.id)}
                        className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
                    >
                        <span className="font-medium">{product.name}</span>
                        <span>{money(product.price)}</span>
                        <span>Còn {product.stock}</span>
                        <span>{product.is_active ? 'Đang bán' : 'Đã ẩn'}</span>
                        <span className="underline">Chỉnh sửa</span>
                    </Link>
                ))}
            </div>
            {!products.length && (
                <p className="py-10 text-sm">Chưa có sản phẩm.</p>
            )}
        </Page>
    );
}
