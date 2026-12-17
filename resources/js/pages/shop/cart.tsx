import { Form, Link } from '@inertiajs/react';
import * as cartRoutes from '@/routes/shop/cart';
import * as checkout from '@/routes/shop/checkout';
import * as products from '@/routes/shop/products';
import {
    Errors,
    Page,
    button,
    money,
    type Cart,
} from '@/components/shop/common';

export default function CartPage({ cart }: { cart: Cart }) {
    const hasUnavailableItems = cart.items.some(
        (item) => item.stock < item.quantity,
    );

    return (
        <Page title="Giỏ hàng">
            {cart.items.length === 0 ? (
                <div className="py-12 text-center">
                    <p>Giỏ hàng của bạn đang trống.</p>
                    <Link className={`mt-6 ${button}`} href={products.index()}>
                        Khám phá sản phẩm
                    </Link>
                </div>
            ) : (
                <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
                    <div>
                        {cart.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex gap-5 border-b border-[#dedfd3] py-5"
                            >
                                <Link
                                    href={products.show(item.product.slug)}
                                    className="h-32 w-24 shrink-0 bg-[#e8eadf]"
                                >
                                    {item.product.image_url && (
                                        <img
                                            src={item.product.image_url}
                                            alt={item.product.name}
                                            className="h-full w-full object-cover"
                                        />
                                    )}
                                </Link>
                                <div className="flex flex-1 flex-col items-start gap-2">
                                    <Link
                                        href={products.show(item.product.slug)}
                                        className="font-medium"
                                    >
                                        {item.product.name}
                                    </Link>
                                    <p className="text-sm text-[#788573]">
                                        {item.color} / {item.size}
                                    </p>
                                    <p className="text-sm">
                                        {money(item.product.price)}
                                    </p>
                                    <div className="flex flex-wrap items-start gap-4">
                                        {item.stock > 0 && (
                                            <Form
                                                {...cartRoutes.update.form(
                                                    item.id,
                                                )}
                                                errorBag={`cart-${item.id}`}
                                                options={{
                                                    preserveScroll: true,
                                                }}
                                                className="flex flex-wrap items-center gap-2"
                                            >
                                                {({ errors, processing }) => (
                                                    <>
                                                        <label className="text-sm">
                                                            Số lượng
                                                            <input
                                                                key={
                                                                    item.quantity
                                                                }
                                                                name="quantity"
                                                                type="number"
                                                                min="1"
                                                                max={Math.min(
                                                                    100,
                                                                    item.stock,
                                                                )}
                                                                defaultValue={
                                                                    item.quantity
                                                                }
                                                                required
                                                                className="ml-2 w-16 border p-1"
                                                            />
                                                        </label>
                                                        <button
                                                            disabled={
                                                                processing
                                                            }
                                                            className="text-sm underline"
                                                        >
                                                            Cập nhật
                                                        </button>
                                                        <Errors
                                                            errors={errors}
                                                        />
                                                    </>
                                                )}
                                            </Form>
                                        )}
                                        <Form
                                            {...cartRoutes.destroy.form(
                                                item.id,
                                            )}
                                            options={{ preserveScroll: true }}
                                        >
                                            {({ processing }) => (
                                                <button
                                                    disabled={processing}
                                                    className="text-sm underline"
                                                >
                                                    Xóa
                                                </button>
                                            )}
                                        </Form>
                                    </div>
                                    {item.stock < item.quantity && (
                                        <p className="text-sm text-red-800">
                                            {item.stock === 0
                                                ? 'Sản phẩm đã hết hàng.'
                                                : `Chỉ còn ${item.stock} sản phẩm.`}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <aside className="h-fit bg-[#eef0e6] p-6">
                        <h2 className="font-shop-heading text-2xl">
                            Tổng giỏ hàng
                        </h2>
                        <div className="my-6 flex justify-between text-sm">
                            <span>Tạm tính</span>
                            <span>{money(cart.subtotal)}</span>
                        </div>
                        <p className="mb-6 text-sm text-[#788573]">
                            Phí vận chuyển được tính khi đặt hàng.
                        </p>
                        {hasUnavailableItems ? (
                            <p className="text-sm text-red-800">
                                Điều chỉnh các sản phẩm thiếu hàng để tiếp tục.
                            </p>
                        ) : (
                            <Link
                                href={checkout.show()}
                                className={`w-full ${button}`}
                            >
                                Tiến hành đặt hàng
                            </Link>
                        )}
                    </aside>
                </div>
            )}
        </Page>
    );
}
