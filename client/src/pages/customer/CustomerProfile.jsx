import { useEffect, useState } from 'react'
import { Bell, CheckCircle, MapPin, Plus, X } from 'lucide-react'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../context/AuthContext'
import { apiRequest } from '../../api/client'

const defaultAddress = { label: 'Home', addressLine: '42 Main Boulevard', area: 'Gulberg III', city: 'Lahore' }

export default function CustomerProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState({ name: user?.name || 'Ayesha Khan', phone: '+92 300 1234567', email: user?.email || 'ayesha@example.com' })
  const [addresses, setAddresses] = useState([defaultAddress])
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [newAddress, setNewAddress] = useState({ label: '', addressLine: '', area: '', city: 'Lahore' })
  const [prefs, setPrefs] = useState({ orderUpdates: true, favouriteDeals: true, webPush: false })
  const [saved, setSaved] = useState(false)
  const [profileErrors, setProfileErrors] = useState({})
  const [addressErrors, setAddressErrors] = useState({})
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    apiRequest('/api/customer/profile')
      .then((data) => {
        if (data?.profile) setProfile(data.profile)
        if (Array.isArray(data?.savedAddresses)) setAddresses(data.savedAddresses)
        if (data?.notificationPrefs) setPrefs(data.notificationPrefs)
      })
      .catch((error) => setApiError(error.message || 'Unable to load your profile.'))
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!profile.name?.trim()) nextErrors.name = 'Name is required.'
    if (!profile.phone?.trim()) nextErrors.phone = 'Phone number is required.'
    const emailField = event.currentTarget.querySelector('input[type="email"]')
    if (emailField && !emailField.validity.valid) nextErrors.email = 'Enter a valid email address.'
    setProfileErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setApiError('')
    try {
      await apiRequest('/api/customer/profile', {
        method: 'PATCH',
        body: JSON.stringify({ profile, savedAddresses: addresses, notificationPrefs: prefs }),
      })
      setSaved(true)
    } catch (error) {
      setApiError(error.message || 'Unable to save your profile.')
    }
  }
  const setProfileField = (key, value) => {
    setProfile((current) => ({ ...current, [key]: value }))
    setProfileErrors((current) => ({ ...current, [key]: '' }))
    setSaved(false)
  }
  const setAddressField = (key, value) => {
    setNewAddress((current) => ({ ...current, [key]: value }))
    setAddressErrors((current) => ({ ...current, [key]: '' }))
  }
  const addAddress = () => {
    const nextErrors = {}
    if (!newAddress.label.trim()) nextErrors.label = 'Address label is required.'
    if (!newAddress.addressLine.trim()) nextErrors.addressLine = 'Street address is required.'
    if (!newAddress.area.trim()) nextErrors.area = 'Area is required.'
    if (!newAddress.city.trim()) nextErrors.city = 'City is required.'
    setAddressErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setAddresses((current) => [...current, { ...newAddress, isDefault: false }])
    setNewAddress({ label: '', addressLine: '', area: '', city: 'Lahore' })
    setAddressErrors({})
    setShowAddressForm(false)
    setSaved(false)
  }

  return (
    <div className="min-h-screen">
      <Navbar/>
      <main className="min-h-[calc(100vh-76px)] bg-surface-muted">
        <div className="container-app py-8">
          <h1 className="font-headline text-[28px] md:text-[36px] font-bold">My profile</h1>
          {saved && <p className="mt-4 flex items-center gap-2 rounded-md bg-success-soft p-3 text-green-800"><CheckCircle size={18}/>Profile saved successfully.</p>}
          {apiError && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">{apiError}</p>}
          <form noValidate onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
            <section className="rounded-lg border border-outline bg-white p-6">
              <h2 className="font-headline text-xl font-bold">Personal information</h2>
              {Object.values(profileErrors).some(Boolean) && <p role="alert" className="mt-4 rounded-md bg-error-soft p-3 text-sm text-red-800">Please correct the highlighted fields. Name and phone number are required.</p>}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ['name', 'Full name', 'text'],
                  ['phone', 'Phone number', 'tel'],
                  ['email', 'Email address', 'email'],
                ].map(([key, label, type]) => (
                  <label key={key} className="text-sm font-semibold">{label}
                    <input type={type} required={key !== 'email'} value={profile[key]} onChange={(event) => setProfileField(key, event.target.value)} aria-invalid={Boolean(profileErrors[key])} aria-describedby={profileErrors[key] ? `profile-${key}-error` : undefined} className={`mt-2 w-full rounded-md border px-4 py-3 ${profileErrors[key] ? 'border-error' : 'border-outline'}`}/>
                    {profileErrors[key] && <span id={`profile-${key}-error`} className="mt-1 block text-sm text-error">{profileErrors[key]}</span>}
                  </label>
                ))}
              </div>
              <h2 className="mt-8 font-headline text-xl font-bold">Saved addresses</h2>
              <div className="mt-4 space-y-3">
                {addresses.map((address, index) => (
                  <div key={`${address.label}-${index}`} className="flex items-start gap-3 rounded-md border border-outline p-4">
                    <MapPin className="mt-1 text-primary" size={18}/>
                    <div><b>{address.label}</b><p className="text-sm text-neutral-500">{address.addressLine}, {address.area}, {address.city}</p></div>
                  </div>
                ))}
              </div>
              {!showAddressForm
                ? <button type="button" onClick={() => setShowAddressForm(true)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"><Plus size={16}/>Add another address</button>
                : <div className="mt-5 rounded-md border border-outline bg-warm-cream p-4">
                  <div className="flex items-center justify-between"><h3 className="font-headline font-bold">New address</h3><button type="button" onClick={() => setShowAddressForm(false)} aria-label="Close address form"><X size={18}/></button></div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {[
                      ['label', 'Label', 'Home, Hostel, Work'],
                      ['addressLine', 'Street address', 'House / street / building'],
                      ['area', 'Area', 'Gulberg III'],
                      ['city', 'City', 'Lahore'],
                    ].map(([key, label, placeholder]) => (
                      <label key={key} className="text-sm font-semibold">{label}
                        <input required value={newAddress[key]} onChange={(event) => setAddressField(key, event.target.value)} aria-invalid={Boolean(addressErrors[key])} aria-describedby={addressErrors[key] ? `address-${key}-error` : undefined} placeholder={placeholder} className={`mt-2 w-full rounded-md border bg-white px-4 py-3 ${addressErrors[key] ? 'border-error' : 'border-outline'}`}/>
                        {addressErrors[key] && <span id={`address-${key}-error`} className="mt-1 block text-sm text-error">{addressErrors[key]}</span>}
                      </label>
                    ))}
                  </div>
                  <button type="button" onClick={addAddress} className="mt-4 rounded-md bg-primary px-4 py-2 font-semibold text-white">Add Address</button>
                </div>}
              <button className="mt-8 w-full rounded-md bg-primary px-6 py-3 font-semibold text-white sm:w-auto">Save Changes</button>
            </section>
            <aside className="h-fit rounded-lg border border-outline bg-white p-6">
              <h2 className="flex items-center gap-2 font-headline text-xl font-bold"><Bell size={19}/>Notifications</h2>
              <div className="mt-5 space-y-4">
                {[
                  ['orderUpdates', 'Order updates'],
                  ['favouriteDeals', 'Favourite shop deals'],
                  ['webPush', 'Web push notifications'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><input type="checkbox" checked={Boolean(prefs[key])} onChange={(event) => setPrefs((current) => ({ ...current, [key]: event.target.checked }))} className="h-5 w-5 accent-primary"/></label>
                ))}
              </div>
            </aside>
          </form>
        </div>
      </main>
    </div>
  )
}
