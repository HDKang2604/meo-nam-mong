import { useForm } from '@inertiajs/react';
import * as routes from '@/routes/admin/orders';
import {
    Page,
    AdminNav,
    button,
    input,
    statuses,
    Errors,
    type Order,
} from '@/components/shop/common';
import { OrderDetails } from '../order';
export default function AdminOrder({
    order,
    allowedStatuses,
}: {
    order: Order;
    allowedStatuses: string[];
}) {
    const form = useForm({ status: allowedStatuses[0] ?? order.status });
    return (
        <Page title={`Đơn hàng #${order.id}`}>
            <AdminNav />
            <OrderDetails order={order} />
            {allowedStatuses.length > 0 && (
                <form
                    className="mt-8 flex max-w-lg flex-wrap items-end gap-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.patch(routes.update.url(order.id), {
                            preserveState: 'errors',
                            preserveScroll: true,
                        });
                    }}
                >
                    <label className="flex-1 text-sm">
                        Cập nhật trạng thái
                        <select
                            className={`mt-2 ${input}`}
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData('status', e.target.value)
                            }
                        >
                            {allowedStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {statuses[status] ?? status}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button disabled={form.processing} className={button}>
                        Cập nhật
                    </button>
                    <Errors errors={form.errors} />
                </form>
            )}
        </Page>
    );
}
