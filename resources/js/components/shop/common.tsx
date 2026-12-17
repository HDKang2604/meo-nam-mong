import { Head, Link, usePage } from '@inertiajs/react';
import { ShoppingBag, UserRound, ArrowRight } from 'lucide-react';
import { home, login } from '@/routes';
import { edit as editProfile } from '@/routes/profile';
import * as products from '@/routes/shop/products';
import * as cart from '@/routes/shop/cart';
import * as orders from '@/routes/shop/orders';
import * as adminProducts from '@/routes/admin/products';
import * as adminOrders from '@/routes/admin/orders';
import type { ReactNode } from 'react';

export type Product = {
    id: number;
    slug: string;
    name: string;
    category: string;
    price: number;
    image_url: string | null;
    in_stock: boolean;
};
export type Variant = {
    id: number;
    size: string;
    color: string;
    stock: number;
};
export type Cart = {
    items: {
        id: number;
        quantity: number;
        stock: number;
        size: string;
        color: string;
        product: Product;
    }[];
    subtotal: number;
    count: number;
};
export type Order = {
    id: number;
    status: string;
    total: number;
    created_at: string;
    recipient_name: string;
    phone: string;
    address: string;
    note: string | null;
    subtotal: number;
    shipping: number;
    items: {
        id: number;
        name: string;
        size: string;
        color: string;
        quantity: number;
        unit_price: number;
    }[];
};
export const money = (amount: number) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(amount);
export const statuses: Record<string, string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    shipping: 'Đang giao',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
};
export const button =
    'inline-flex items-center justify-center gap-2 bg-[#303d30] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#53634d] disabled:opacity-50';
export const input =
    'w-full border border-[#d9d8cd] bg-white px-4 py-3 text-sm outline-none focus:border-[#53634d]';

const samplePhotoPaths = new Set([
    '/images/shop/blouse.webp',
    '/images/shop/cardigan.webp',
    '/images/shop/dress.webp',
    '/images/shop/skirt.webp',
]);

export function isSamplePhoto(path: string | null) {
    return path !== null && samplePhotoPaths.has(path);
}

export function Layout({ children }: { children: ReactNode }) {
    const { auth, shopCartCount } = usePage<{
        auth: { user: { name: string; is_admin?: boolean } | null };
        shopCartCount: number;
    }>().props;
    return (
        <div
            lang="vi"
            className="flex min-h-screen flex-col bg-[#f8f7ef] text-[#29342b]"
        >
            <header className="border-b border-[#dedfd3] bg-[#f8f8f2]">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-10">
                    <Link
                        href={home()}
                        className="font-shop-heading text-xl font-semibold tracking-tight sm:text-2xl"
                    >
                        mèo nằm mộng<span className="text-[#899e7d]">.</span>
                    </Link>
                    <nav className="hidden items-center gap-8 text-sm md:flex">
                        <Link href={home()}>Trang chủ</Link>
                        <Link href={products.index()}>Sản phẩm</Link>
                        {auth.user && (
                            <Link href={orders.index()}>Đơn hàng</Link>
                        )}
                        {auth.user?.is_admin && (
                            <Link href={adminProducts.index()}>Quản lý</Link>
                        )}
                    </nav>
                    <div className="flex items-center gap-5">
                        <Link
                            href={auth.user ? editProfile() : login()}
                            aria-label="Tài khoản"
                        >
                            <UserRound size={20} />
                        </Link>
                        <Link
                            href={cart.index()}
                            aria-label={`Giỏ hàng, ${shopCartCount ?? 0} sản phẩm`}
                            className="flex items-center gap-1"
                        >
                            <ShoppingBag size={20} />
                            <span className="text-xs">
                                {shopCartCount ?? 0}
                            </span>
                        </Link>
                    </div>
                </div>
                <nav className="flex gap-6 overflow-x-auto px-5 pb-4 text-sm md:hidden">
                    <Link href={home()}>Trang chủ</Link>
                    <Link href={products.index()}>Sản phẩm</Link>
                    {auth.user && <Link href={orders.index()}>Đơn hàng</Link>}
                    {auth.user?.is_admin && (
                        <Link href={adminProducts.index()}>Quản lý</Link>
                    )}
                </nav>
            </header>
            {children}
            <footer className="mt-auto bg-[#303d30] px-5 py-9 text-[#eef0e7]">
                <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row">
                    <div>
                        <p className="font-shop-heading text-2xl">
                            mèo nằm mộng.
                        </p>
                    </div>
                    <Link
                        href={products.index()}
                        className="flex items-center gap-2 text-sm"
                    >
                        Khám phá sản phẩm <ArrowRight size={16} />
                    </Link>
                </div>
            </footer>
        </div>
    );
}
export function AdminNav() {
    return (
        <nav className="mb-8 flex gap-6 border-b border-[#dedfd3] pb-4 text-sm">
            <Link href={adminProducts.index()}>Sản phẩm</Link>
            <Link href={adminOrders.index()}>Đơn hàng</Link>
        </nav>
    );
}
export function ProductGrid({ products: items }: { products: Product[] }) {
    return items.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-6">
            {items.map((product) => (
                <Link
                    href={products.show(product.slug)}
                    key={product.id}
                    className="group"
                >
                    <div className="aspect-[3/4] overflow-hidden bg-[#e8eadf]">
                        {product.image_url && (
                            <img
                                src={product.image_url}
                                alt={
                                    isSamplePhoto(product.image_url)
                                        ? `Ảnh minh họa cho ${product.name}`
                                        : product.name
                                }
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        )}
                    </div>
                    <div className="mt-4 flex justify-between gap-2">
                        <div>
                            <p className="text-xs text-[#788573]">
                                {product.category}
                            </p>
                            <h3 className="mt-1 text-sm font-medium">
                                {product.name}
                            </h3>
                        </div>
                        {!product.in_stock && (
                            <span className="text-xs text-[#8a6e61]">
                                Hết hàng
                            </span>
                        )}
                    </div>
                    <p className="mt-2 text-sm">{money(product.price)}</p>
                </Link>
            ))}
            {items.some((product) => isSamplePhoto(product.image_url)) && (
                <p className="col-span-full text-sm text-[#4e5c4b]">
                    Ảnh chụp minh họa cho các sản phẩm mẫu.
                </p>
            )}
        </div>
    ) : (
        <p className="py-12 text-center text-sm text-[#788573]">
            Chưa có sản phẩm phù hợp.
        </p>
    );
}
export function Page({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <Layout>
            <Head title={title} />
            <main className="mx-auto w-full max-w-7xl px-5 py-12 lg:px-10 lg:py-16">
                <h1 className="mb-8 font-shop-heading text-4xl">{title}</h1>
                {children}
            </main>
        </Layout>
    );
}
export function Errors({ errors }: { errors: Record<string, string> }) {
    return (
        <>
            {Object.entries(errors).map(([key, value]) => (
                <p key={key} role="alert" className="text-sm text-red-700">
                    {value}
                </p>
            ))}
        </>
    );
}
