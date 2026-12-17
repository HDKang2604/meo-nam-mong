import { Page, money, statuses, type Order } from '@/components/shop/common';
export default function OrderPage({ order }: { order: Order }) {
    return (
        <Page title={`Đơn hàng #${order.id}`}>
            <OrderDetails order={order} />
        </Page>
    );
}
export function OrderDetails({ order }: { order: Order }) {
    return (
        <div className="grid gap-10 md:grid-cols-2">
            <div>
                <p className="mb-6 text-sm">
                    Trạng thái:{' '}
                    <strong>{statuses[order.status] ?? order.status}</strong>
                </p>
                {order.items.map((item) => (
                    <div
                        key={item.id}
                        className="flex justify-between gap-4 border-b border-[#dedfd3] py-4 text-sm"
                    >
                        <span>
                            {item.name}
                            <br />
                            <span className="text-[#788573]">
                                {item.color} / {item.size} × {item.quantity}
                            </span>
                        </span>
                        <span>{money(item.unit_price * item.quantity)}</span>
                    </div>
                ))}
                <div className="space-y-2 pt-5 text-sm">
                    <p className="flex justify-between">
                        <span>Tạm tính</span>
                        {money(order.subtotal)}
                    </p>
                    <p className="flex justify-between">
                        <span>Vận chuyển</span>
                        {money(order.shipping)}
                    </p>
                    <p className="flex justify-between font-semibold">
                        <span>Tổng cộng</span>
                        {money(order.total)}
                    </p>
                </div>
            </div>
            <div className="h-fit bg-[#eef0e6] p-6 text-sm leading-7">
                <h2 className="mb-3 font-shop-heading text-2xl">
                    Thông tin giao hàng
                </h2>
                <p>{order.recipient_name}</p>
                <p>{order.phone}</p>
                <p>{order.address}</p>
                {order.note && <p>Ghi chú: {order.note}</p>}
                <p className="mt-4">Thanh toán khi nhận hàng</p>
            </div>
        </div>
    );
}
