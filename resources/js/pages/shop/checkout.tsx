import { Link, useForm } from '@inertiajs/react';
import * as checkout from '@/routes/shop/checkout';
import * as cartRoutes from '@/routes/shop/cart';
import {
    Page,
    button,
    input,
    money,
    Errors,
    type Cart,
} from '@/components/shop/common';
export default function Checkout({
    cart,
    shipping,
    customerName,
    checkoutToken,
}: {
    cart: Cart;
    shipping: number;
    customerName: string;
    checkoutToken: string;
}) {
    const form = useForm({
        recipient_name: customerName,
        phone: '',
        address: '',
        note: '',
    });
    return (
        <Page title="Đặt hàng">
            <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.transform((data) => ({
                            ...data,
                            checkout_token: checkoutToken,
                        }));
                        form.post(checkout.store.url());
                    }}
                >
                    <h2 className="font-shop-heading text-2xl">
                        Thông tin giao hàng
                    </h2>
                    <label className="block text-sm">
                        Họ và tên
                        <input
                            required
                            className={`mt-2 ${input}`}
                            value={form.data.recipient_name}
                            onChange={(e) =>
                                form.setData('recipient_name', e.target.value)
                            }
                        />
                    </label>
                    <label className="block text-sm">
                        Số điện thoại
                        <input
                            required
                            type="tel"
                            className={`mt-2 ${input}`}
                            value={form.data.phone}
                            onChange={(e) =>
                                form.setData('phone', e.target.value)
                            }
                        />
                    </label>
                    <label className="block text-sm">
                        Địa chỉ giao hàng
                        <textarea
                            required
                            className={`mt-2 ${input}`}
                            value={form.data.address}
                            onChange={(e) =>
                                form.setData('address', e.target.value)
                            }
                        />
                    </label>
                    <label className="block text-sm">
                        Ghi chú
                        <textarea
                            className={`mt-2 ${input}`}
                            value={form.data.note}
                            onChange={(e) =>
                                form.setData('note', e.target.value)
                            }
                        />
                    </label>
                    <Errors errors={form.errors} />
                    <p className="text-sm">Thanh toán khi nhận hàng (COD)</p>
                    <button
                        className={button}
                        disabled={form.processing || !cart.items.length}
                    >
                        {form.processing
                            ? 'Đang đặt hàng...'
                            : 'Xác nhận đặt hàng'}
                    </button>
                </form>
                <aside className="h-fit bg-[#eef0e6] p-6">
                    <h2 className="mb-5 font-shop-heading text-2xl">
                        Đơn hàng của bạn
                    </h2>
                    {cart.items.map((item) => (
                        <div
                            key={item.id}
                            className="mb-4 flex justify-between gap-3 text-sm"
                        >
                            <span>
                                {item.product.name} · {item.color} / {item.size}{' '}
                                × {item.quantity}
                            </span>
                            <span>
                                {money(item.product.price * item.quantity)}
                            </span>
                        </div>
                    ))}
                    <div className="space-y-3 border-t border-[#cbd0c2] pt-4 text-sm">
                        <p className="flex justify-between">
                            <span>Tạm tính</span>
                            <span>{money(cart.subtotal)}</span>
                        </p>
                        <p className="flex justify-between">
                            <span>Phí vận chuyển</span>
                            <span>{money(shipping)}</span>
                        </p>
                        <p className="flex justify-between font-semibold">
                            <span>Tổng cộng</span>
                            <span>{money(cart.subtotal + shipping)}</span>
                        </p>
                    </div>
                    <Link
                        href={cartRoutes.index()}
                        className="mt-5 inline-block text-sm underline"
                    >
                        Chỉnh sửa giỏ hàng
                    </Link>
                </aside>
            </div>
        </Page>
    );
}
