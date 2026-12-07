import { useEffect, useState } from 'react'
import { Star, X } from 'lucide-react'

export default function RatingModal({ open, onClose, onSubmit }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setRating(0)
      setComment('')
      setError('')
    }
  }, [open])

  if (!open) return null

  const submitRating = () => {
    if (rating === 0) {
      setError('Select a star rating before submitting.')
      return
    }
    onSubmit({ score: rating, comment })
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="rating-modal-title">
      <div className="w-full max-w-md rounded-lg bg-white p-6">
        <div className="flex justify-between">
          <h2 id="rating-modal-title" className="font-headline text-xl font-bold">Rate your experience</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X/></button>
        </div>
        <div className="mt-5 flex gap-2" aria-label="Choose a star rating">
          {[1, 2, 3, 4, 5].map((score) => (
            <button key={score} type="button" onClick={() => { setRating(score); setError('') }} aria-label={`${score} stars`} aria-pressed={rating === score}>
              <Star size={32} fill={score <= rating ? '#FACC15' : 'none'} className={score <= rating ? 'text-warning' : 'text-neutral-300'}/>
            </button>
          ))}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-error">{error}</p>}
        <textarea className="mt-5 w-full rounded-md border border-outline p-3" rows="4" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Share a short review" aria-label="Review"/>
        <button type="button" onClick={submitRating} className="mt-4 w-full rounded-md bg-primary py-3 font-semibold text-white">Submit rating</button>
      </div>
    </div>
  )
}
