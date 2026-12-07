export default function StatusBadge({ status }) {
  const styles = {
    Ready:'bg-success-soft text-green-800', Completed:'bg-success-soft text-green-800', Delivered:'bg-success-soft text-green-800',
    Accepted:'bg-blue-100 text-blue-800', Preparing:'bg-blue-100 text-blue-800', 'Out for Delivery':'bg-blue-100 text-blue-800',
    Pending:'bg-yellow-100 text-yellow-800', Rejected:'bg-red-100 text-red-800', Cancelled:'bg-red-100 text-red-800',
    active:'bg-success-soft text-green-800', paused:'bg-yellow-100 text-yellow-800', expired:'bg-neutral-200 text-neutral-700', sold_out:'bg-red-100 text-red-800',
  }
  return <span className={`inline-flex max-w-fit items-center rounded-md px-2.5 py-1 text-[11px] font-bold leading-4 ${styles[status] || 'bg-neutral-100 text-neutral-700'}`}>{status}</span>
}
