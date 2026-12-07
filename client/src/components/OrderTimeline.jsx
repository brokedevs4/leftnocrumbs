const pickupStatuses = ['Pending','Accepted','Preparing','Ready','Completed']
const deliveryStatuses = ['Pending','Accepted','Preparing','Out for Delivery','Delivered']

export default function OrderTimeline({ status, fulfilmentType='pickup' }) {
  const statuses = fulfilmentType === 'delivery' ? deliveryStatuses : pickupStatuses
  const isComplete = status === 'Completed' || status === 'Delivered'
  const current = isComplete ? statuses.length - 1 : statuses.indexOf(status)
  return (
    <ol className="grid grid-cols-5 gap-2">
      {statuses.map((step,index) => (
        <li key={step} className="flex flex-col items-center text-center">
          <span className={`w-8 h-8 rounded-full grid place-items-center text-xs font-bold ${index <= current ? 'bg-primary text-white' : 'bg-neutral-200 text-neutral-500'}`}>{index+1}</span>
          <span className={`mt-2 text-xs ${index <= current?'text-charcoal font-semibold':'text-neutral-500'}`}>{step}</span>
        </li>
      ))}
    </ol>
  )
}
