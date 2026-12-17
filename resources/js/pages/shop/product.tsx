import { useForm } from '@inertiajs/react';
import * as cart from '@/routes/shop/cart';
import {
    Page,
    button,
    isSamplePhoto,
    money,
    Errors,
    type Product,
    type Variant,
} from '@/components/shop/common';
export default function ProductPage({
    product,
}: {
    product: Product & { description: string; variants: Variant[] };
}) {
    const form = useForm({
        variant_id: product.variants.find((v) => v.stock > 0)?.id ?? 0,
        quantity: 1,
    });
    const selected = product.variants.find(
        (v) => v.id === form.data.variant_id,
    );
    const available = Math.min(selected?.stock ?? 0, 100);

    return (
        <Page title={product.name}>
            <div className="grid gap-10 md:grid-cols-2 lg:gap-20">
                <figure>
                    <div className="aspect-[3/4] bg-[#e8eadf]">
                        {product.image_url && (
                            <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-cover"
                            />
                        )}
                    </div>
                    {isSamplePhoto(product.image_url) && (
                        <figcaption className="mt-3 text-sm text-[#4e5c4b]">
                            Ảnh chụp minh họa cho sản phẩm mẫu.
                        </figcaption>
                    )}
                </figure>
                <div className="py-3">
                    <p className="text-sm text-[#788573]">{product.category}</p>
                    <p className="mt-3 text-2xl">{money(product.price)}</p>
                    <p className="mt-7 text-sm leading-7 whitespace-pre-line text-[#687669]">
                        {product.description}
                    </p>
                    <form
                        className="mt-8 space-y-5"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post(cart.store.url(), {
                                preserveScroll: true,
                            });
                        }}
                    >
                        <fieldset>
                            <legend className="mb-3 text-sm font-medium">
                                Chọn màu và kích cỡ
                            </legend>
                            <div className="flex flex-wrap gap-2">
                                {product.variants.map((v) => (
                                    <button
                                        type="button"
                                        key={v.id}
                                        disabled={v.stock === 0}
                                        aria-pressed={
                                            v.id === form.data.variant_id
                                        }
                                        onClick={() =>
                                            form.setData({
                                                variant_id: v.id,
                                                quantity: Math.min(
                                                    form.data.quantity,
                                                    v.stock,
                                                ),
                                            })
                                        }
                                        className={`border px-4 py-3 text-sm disabled:opacity-35 ${v.id === form.data.variant_id ? 'border-[#303d30] bg-[#e6eadf]' : 'border-[#d9d8cd]'}`}
                                    >
                                        {v.color} / {v.size}
                                    </button>
                                ))}
                            </div>
                        </fieldset>
                        <label className="block text-sm">
                            Số lượng{' '}
                            <input
                                type="number"
                                min="1"
                                max={available || 1}
                                disabled={available === 0}
                                required
                                value={form.data.quantity}
                                onChange={(e) =>
                                    form.setData(
                                        'quantity',
                                        Number(e.target.value),
                                    )
                                }
                                className="ml-3 w-20 border border-[#d9d8cd] bg-white p-2"
                            />
                        </label>
                        <Errors errors={form.errors} />
                        <button
                            disabled={available === 0 || form.processing}
                            className={button}
                        >
                            {form.processing
                                ? 'Đang thêm...'
                                : available > 0
                                  ? 'Thêm vào giỏ hàng'
                                  : 'Hết hàng'}
                        </button>
                        {form.recentlySuccessful && (
                            <p role="status" className="text-sm">
                                Đã thêm vào giỏ hàng.
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </Page>
    );
}
