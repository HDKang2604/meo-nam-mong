import { useForm } from '@inertiajs/react';
import * as routes from '@/routes/admin/products';
import {
    Page,
    AdminNav,
    button,
    input,
    Errors,
    type Variant,
} from '@/components/shop/common';
import type { AdminProduct } from './products';
export default function ProductForm({
    product,
}: {
    product:
        | (AdminProduct & { description: string; variants: Variant[] })
        | null;
}) {
    const form = useForm({
        name: product?.name ?? '',
        category: product?.category ?? '',
        description: product?.description ?? '',
        price: product?.price ?? 0,
        image_url: product?.image_url ?? '',
        is_active: product?.is_active ?? true,
        variants: product?.variants.map((variant) => ({
            ...variant,
            original_stock: variant.stock,
        })) ?? [{ id: 0, size: '', color: '', stock: 0, original_stock: 0 }],
    });
    function updateVariant(
        index: number,
        field: 'size' | 'color' | 'stock',
        value: string | number,
    ) {
        form.setData(
            'variants',
            form.data.variants.map((variant, i) =>
                i === index ? { ...variant, [field]: value } : variant,
            ),
        );
    }
    return (
        <Page title={product ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}>
            <AdminNav />
            <form
                className="max-w-2xl space-y-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.transform((data) => ({
                        ...data,
                        variants: data.variants.map((v) =>
                            v.id
                                ? v
                                : {
                                      size: v.size,
                                      color: v.color,
                                      stock: v.stock,
                                  },
                        ),
                    }));
                    if (product) {
                        form.put(routes.update.url(product.id));
                    } else {
                        form.post(routes.store.url());
                    }
                }}
            >
                <label className="block text-sm">
                    Tên sản phẩm
                    <input
                        required
                        className={`mt-2 ${input}`}
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                    />
                </label>
                <label className="block text-sm">
                    Danh mục
                    <input
                        required
                        className={`mt-2 ${input}`}
                        value={form.data.category}
                        onChange={(e) =>
                            form.setData('category', e.target.value)
                        }
                    />
                </label>
                <label className="block text-sm">
                    Mô tả
                    <textarea
                        required
                        className={`mt-2 ${input}`}
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                    />
                </label>
                <label className="block text-sm">
                    Giá (đồng)
                    <input
                        required
                        type="number"
                        min="0"
                        className={`mt-2 ${input}`}
                        value={form.data.price}
                        onChange={(e) =>
                            form.setData('price', Number(e.target.value))
                        }
                    />
                </label>
                <label className="block text-sm">
                    Đường dẫn ảnh
                    <input
                        className={`mt-2 ${input}`}
                        value={form.data.image_url}
                        onChange={(e) =>
                            form.setData('image_url', e.target.value)
                        }
                    />
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) =>
                            form.setData('is_active', e.target.checked)
                        }
                    />{' '}
                    Hiển thị sản phẩm
                </label>
                <fieldset>
                    <legend className="mb-3 font-medium">
                        Màu sắc, kích cỡ và tồn kho
                    </legend>
                    <div className="space-y-2">
                        {form.data.variants.map((variant, i) => (
                            <div key={i} className="grid grid-cols-3 gap-2">
                                <input
                                    aria-label="Màu sắc"
                                    placeholder="Màu sắc"
                                    required
                                    readOnly={variant.id > 0}
                                    className={input}
                                    value={variant.color}
                                    onChange={(e) =>
                                        updateVariant(
                                            i,
                                            'color',
                                            e.target.value,
                                        )
                                    }
                                />
                                <input
                                    aria-label="Kích cỡ"
                                    placeholder="Kích cỡ"
                                    required
                                    readOnly={variant.id > 0}
                                    className={input}
                                    value={variant.size}
                                    onChange={(e) =>
                                        updateVariant(i, 'size', e.target.value)
                                    }
                                />
                                <input
                                    aria-label="Tồn kho"
                                    type="number"
                                    min="0"
                                    required
                                    className={input}
                                    value={variant.stock}
                                    onChange={(e) =>
                                        updateVariant(
                                            i,
                                            'stock',
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        className="mt-3 text-sm underline"
                        onClick={() =>
                            form.setData('variants', [
                                ...form.data.variants,
                                {
                                    id: 0,
                                    size: '',
                                    color: '',
                                    stock: 0,
                                    original_stock: 0,
                                },
                            ])
                        }
                    >
                        Thêm lựa chọn
                    </button>
                </fieldset>
                <Errors errors={form.errors} />
                <button disabled={form.processing} className={button}>
                    Lưu sản phẩm
                </button>
            </form>
        </Page>
    );
}
