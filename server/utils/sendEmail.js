const nodemailer = require('nodemailer')

const PLACEHOLDER_PATTERNS = [
  /your_gmail/i,
  /your_admin_gmail/i,
  /xxxx\s+xxxx/i,
  /your_stripe_secret_key/i,
  /your_stripe_public_key/i,
  /placeholder/i,
]

function isPlaceholder(value) {
  if (!value || !String(value).trim()) return true
  const trimmed = String(value).trim()
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(trimmed))
}

function isEmailConfigured() {
  return !isPlaceholder(process.env.EMAIL_USER) && !isPlaceholder(process.env.EMAIL_PASS)
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildOrderEmailHtml({
  customerName = 'Customer',
  orderNumber = '',
  items = [],
  subtotal,
  deliveryFee = 0,
  total,
  fulfilmentType = 'pickup',
  paymentMethod = 'cash',
  heading = 'Order Confirmation',
}) {
  const safeName = escapeHtml(customerName)
  const safeOrderNumber = orderNumber ? escapeHtml(orderNumber) : ''
  const safeHeading = escapeHtml(heading)
  const safeFulfilment = escapeHtml(fulfilmentType)
  const safePayment = escapeHtml(paymentMethod)

  let computedSubtotal = 0
  const rows = items.map((item) => {
    const title = escapeHtml(item.title || item.name || 'Food item')
    const variant = item.category || item.variant ? ` (${escapeHtml(item.category || item.variant)})` : ''
    const qty = Number(item.quantity ?? item.qty ?? 1)
    const unitPrice = Number(item.discountedPrice ?? item.unitPrice ?? item.price ?? 0)
    const lineTotal = unitPrice * qty
    computedSubtotal += lineTotal
    return `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${title}${variant}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${qty}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">Rs. ${unitPrice}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">Rs. ${lineTotal}</td>
      </tr>`
  }).join('')

  const finalSubtotal = Number.isFinite(Number(subtotal)) && Number(subtotal) >= 0 ? Number(subtotal) : computedSubtotal
  const finalDeliveryFee = Number.isFinite(Number(deliveryFee)) && Number(deliveryFee) > 0 ? Number(deliveryFee) : 0
  const finalTotal = Number.isFinite(Number(total)) && Number(total) > 0 ? Number(total) : finalSubtotal + finalDeliveryFee

  return `
    <div style="font-family: Arial, sans-serif; color: #262626; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #C2410C; color: #ffffff; padding: 16px 24px;">
        <h2 style="margin: 0; font-size: 20px;">Left No Crumbs — ${safeHeading}</h2>
      </div>
      <div style="padding: 24px;">
        <p style="margin-top: 0;">Hi ${safeName},</p>
        ${safeOrderNumber ? `<p><strong>Order Number:</strong> ${safeOrderNumber}</p>` : ''}
        <p><strong>Fulfilment:</strong> ${safeFulfilment} | <strong>Payment:</strong> ${safePayment}</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background-color: #FFF7ED;">
              <th style="padding: 8px 12px; text-align: left; border-bottom: 2px solid #F97316;">Item</th>
              <th style="padding: 8px 12px; text-align: center; border-bottom: 2px solid #F97316;">Qty</th>
              <th style="padding: 8px 12px; text-align: right; border-bottom: 2px solid #F97316;">Price</th>
              <th style="padding: 8px 12px; text-align: right; border-bottom: 2px solid #F97316;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
        <div style="text-align: right; margin-top: 12px;">
          <p style="margin: 4px 0;">Subtotal: Rs. ${finalSubtotal}</p>
          ${finalDeliveryFee > 0 ? `<p style="margin: 4px 0;">Delivery Fee: Rs. ${finalDeliveryFee}</p>` : ''}
          <p style="margin: 8px 0 0; font-size: 18px; font-weight: bold; color: #C2410C;">Total: Rs. ${finalTotal}</p>
        </div>
      </div>
    </div>
  `
}

async function sendEmail(to, subject, html) {
  if (!to || !String(to).trim()) {
    const error = new Error('Recipient email address is required.')
    error.status = 400
    throw error
  }
  if (!isEmailConfigured()) {
    const error = new Error('Email credentials (EMAIL_USER and EMAIL_PASS) are not configured in server/.env.')
    error.status = 400
    throw error
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })

  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: String(to).trim(),
    subject,
    html,
  })
}

module.exports = {
  isPlaceholder,
  isEmailConfigured,
  escapeHtml,
  buildOrderEmailHtml,
  sendEmail,
}
