
import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import apiRequest from '../services/api'
import NotFound from './NotFound'
import '../styles/pages.css'

function Booking() {
  const { id } = useParams()

  const [selectedPackage, setSelectedPackage] = useState(null)
  const [packageLoading, setPackageLoading] = useState(true)

  const [travelDate, setTravelDate] = useState('')
  const [travellers, setTravellers] = useState('1')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  const [checkoutStep, setCheckoutStep] = useState('booking')
  const [pendingBooking, setPendingBooking] = useState(null)
  const [resultType, setResultType] = useState('')
  const [submitting, setSubmitting] = useState(false)

  let user = null

  try {
    user = JSON.parse(localStorage.getItem('currentUser') || 'null')
  } catch {
    user = null
  }

  useEffect(() => {
    let active = true

    const fetchPackage = async () => {
      try {
        const data = await apiRequest(`/packages/${id}/`)

        if (active) {
          setSelectedPackage({
            id: data.id,
            title: data.title,
            price: Number(data.price),
            duration: data.duration,
            location:
              data.destination_name ||
              data.destination?.name ||
              'India',
          })
        }
      } catch (error) {
        console.error('Package loading error:', error)

        if (active) {
          setSelectedPackage(null)
        }
      } finally {
        if (active) {
          setPackageLoading(false)
        }
      }
    }

    fetchPackage()

    return () => {
      active = false
    }
  }, [id])

  if (!user || !localStorage.getItem('authToken')) {
    return <Navigate to="/user/login" replace />
  }

  if (packageLoading) {
    return (
      <main className="booking-page">
        <div className="container">
          <p>Loading package details...</p>
        </div>
      </main>
    )
  }

  if (!selectedPackage) {
    return (
      <NotFound
        title="Package Not Found"
        message="We could not find this tour package."
      />
    )
  }

  // Local date to avoid UTC date differences.
  const date = new Date()

  const today = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')

  const price = Number(selectedPackage.price)
  const totalPrice = price * Number(travellers)

  const formatPrice = (amount) =>
    Number(amount).toLocaleString('en-IN')

  const storageKey =
    `bookingRequests_${user.email.trim().toLowerCase()}`

  const saveBooking = (booking) => {
    try {
      const savedBookings = JSON.parse(
        localStorage.getItem(storageKey) || '[]'
      )

      const bookings = Array.isArray(savedBookings)
        ? savedBookings
        : []

      const existingIndex = bookings.findIndex(
        (item) =>
          item.id === booking.id ||
          item.backendBookingId === booking.backendBookingId
      )

      if (existingIndex >= 0) {
        bookings[existingIndex] = booking
      } else {
        bookings.push(booking)
      }

      localStorage.setItem(
        storageKey,
        JSON.stringify(bookings)
      )

      return true
    } catch {
      return false
    }
  }

  // Create booking in Django PostgreSQL database.
  const createBackendBooking = async (booking) => {
    const response = await apiRequest('/bookings/', {
      method: 'POST',
      body: JSON.stringify({
        package: selectedPackage.id,
        full_name: user.name,
        email: user.email,
        mobile_number: booking.phone,
        travel_date: booking.travelDate,
        travellers: booking.travellers,
        special_requests: booking.notes,
      }),
    })

    return response
  }

  // Initial booking form submission.
  const handleSubmit = (event) => {
    event.preventDefault()

    setMessage('')
    setMessageType('')

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setMessage('Please enter a valid 10-digit mobile number.')
      setMessageType('error')
      return
    }

    if (!travelDate || travelDate < today) {
      setMessage('Please select a valid travel date.')
      setMessageType('error')
      return
    }

    const booking = {
      bookingType: 'Package Booking',
      packageId: selectedPackage.id,
      packageTitle: selectedPackage.title,
      packagePrice: price,
      totalPrice,
      duration: selectedPackage.duration,
      location: selectedPackage.location,
      travelDate,
      travellers: Number(travellers),
      name: user.name,
      email: user.email,
      phone: phone.trim(),
      notes: notes.trim(),
      status: 'Pending',
      paymentStatus: 'Not Paid',
      paymentMethod: '',
      paymentResult: 'Not Started',
      createdAt: new Date().toISOString(),
    }

    setPendingBooking(booking)
    setCheckoutStep('choice')
  }

  // Submit booking without payment.
  const handleRequestBooking = async () => {
    if (!pendingBooking || submitting) return

    setSubmitting(true)
    setMessage('')
    setMessageType('')

    try {
      const response = await createBackendBooking(pendingBooking)

      const requestBooking = {
        ...pendingBooking,
        id: response.id,
        backendBookingId: response.id,
        bookingReference: `PRV-${response.id}`,
        totalPrice: Number(response.total_amount),
        paymentStatus: 'Not Paid',
        paymentMethod: 'Payment after admin confirmation',
        paymentResult: 'Not Started',
        status: response.status || 'Pending',
      }

      saveBooking(requestBooking)

      setPendingBooking(requestBooking)
      setResultType('request')
      setCheckoutStep('result')

    } catch (error) {
      setMessage(error.message || 'Unable to submit booking.')
      setMessageType('error')
      setCheckoutStep('choice')

    } finally {
      setSubmitting(false)
    }
  }

  // Demo payment simulation with Django PostgreSQL API.
  const handleDemoPayment = async () => {
    if (!pendingBooking || submitting) return

    setSubmitting(true)
    setMessage('')
    setMessageType('')

    let bookingToPay = pendingBooking

    try {
      // Create booking only once.
      // Reuse existing booking when retrying payment.
      if (!bookingToPay.backendBookingId) {
        const bookingResponse = await createBackendBooking(bookingToPay)

        bookingToPay = {
          ...bookingToPay,
          id: bookingResponse.id,
          backendBookingId: bookingResponse.id,
          bookingReference: `PRV-${bookingResponse.id}`,
          totalPrice: Number(bookingResponse.total_amount),
          status: bookingResponse.status || 'Pending',
        }

        setPendingBooking(bookingToPay)
      }

      // Call Django Demo Payment API.
      const paymentResponse = await apiRequest(
        `/bookings/${bookingToPay.backendBookingId}/demo-payment/`,
        {
          method: 'POST',
          body: JSON.stringify({
            outcome: 'success',
          }),
        }
      )

      // Verify backend payment status.
      if (paymentResponse.payment_status !== 'Paid') {
        throw new Error(
          'Payment could not be confirmed by the server.'
        )
      }

      const paidBooking = {
        ...bookingToPay,
        paymentStatus: 'Paid (Demo)',
        paymentMethod: paymentResponse.payment_method,
        paymentResult: 'Successful (Demo)',
        status: paymentResponse.booking_status || 'Pending',
      }

      saveBooking(paidBooking)

      setPendingBooking(paidBooking)
      setResultType('payment')
      setCheckoutStep('result')

    } catch (error) {
      setPendingBooking(bookingToPay)

      setMessage(
        error.message || 'Demo payment failed. Please try again.'
      )

      setMessageType('error')
      setCheckoutStep('payment')

    } finally {
      setSubmitting(false)
    }
  }

  const handleBackToBooking = () => {
    setCheckoutStep('booking')
    setPendingBooking(null)
    setMessage('')
    setMessageType('')
  }

  const handleFinish = () => {
    setCheckoutStep('booking')
    setPendingBooking(null)
    setResultType('')
    setTravelDate('')
    setTravellers('1')
    setPhone('')
    setNotes('')
    setMessage('')
    setMessageType('')
  }

  // ========================================
  // BOOKING RESULT
  // ========================================

  if (checkoutStep === 'result' && pendingBooking) {
    const isPayment = resultType === 'payment'

    return (
      <main className="booking-page smart-checkout-page">
        <section className="booking-section">
          <div className="container">
            <div className="booking-form-card smart-checkout-result">

              <div className="checkout-result-icon">✓</div>

              <span className="booking-step">
                {isPayment
                  ? 'DEMO PAYMENT COMPLETED'
                  : 'BOOKING REQUEST SUBMITTED'}
              </span>

              <h2>
                {isPayment
                  ? 'Demo Payment Successful!'
                  : 'Your Booking Request Is Submitted!'}
              </h2>

              <p className="checkout-result-intro">
                {isPayment
                  ? 'Your demo payment was successful. Your package booking request is now waiting for admin approval.'
                  : 'Your booking request has been received without payment. Our team can review your request and contact you with the next steps.'}
              </p>

              <div className="checkout-reference">
                <span>BOOKING REFERENCE</span>
                <strong>{pendingBooking.bookingReference}</strong>
              </div>

              <div className="checkout-result-details">
                <div>
                  <span>Package</span>
                  <strong>{pendingBooking.packageTitle}</strong>
                </div>

                <div>
                  <span>Travel Date</span>
                  <strong>{pendingBooking.travelDate}</strong>
                </div>

                <div>
                  <span>Travellers</span>
                  <strong>{pendingBooking.travellers}</strong>
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong>₹{formatPrice(pendingBooking.totalPrice)}</strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong className="checkout-status-value">
                    {pendingBooking.paymentStatus}
                  </strong>
                </div>

                <div>
                  <span>Booking Status</span>
                  <strong className="checkout-pending-value">
                    Pending Admin Approval
                  </strong>
                </div>
              </div>

              <div className="checkout-demo-disclaimer">
                <strong>
                  {isPayment
                    ? 'Demo Payment Notice'
                    : 'Booking Request Notice'}
                </strong>
                <p>
                  {isPayment
                    ? 'This is a simulated payment only. No real money has been charged. This is not an official payment receipt or confirmed booking.'
                    : 'No payment has been collected. Your booking is not confirmed until it has been reviewed and approved by the admin.'}
                </p>
              </div>

              <button
                type="button"
                className="booking-submit-btn"
                onClick={handleFinish}
              >
                Done <span aria-hidden="true">→</span>
              </button>

              <Link to="/my-bookings" className="checkout-bookings-link">
                View My Bookings
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  // ========================================
  // DEMO PAYMENT WINDOW
  // ========================================

  if (checkoutStep === 'payment' && pendingBooking) {
    return (
      <main className="booking-page smart-checkout-page">
        <section className="booking-hero">
          <div className="container">
            <span className="booking-eyebrow">PRAVASIO CHECKOUT</span>
            <h1>Complete Your Payment</h1>
            <p>
              Review your booking and continue with the free demo payment.
            </p>
          </div>
        </section>

        <section className="booking-section">
          <div className="container">
            <div className="booking-layout">

              <div className="booking-form-card smart-payment-card">
                <div className="checkout-secure-heading">
                  <div className="checkout-secure-icon">✓</div>
                  <div>
                    <span className="booking-step">DEMO CHECKOUT</span>
                    <h2>Payment Details</h2>
                    <p>You're one step away from submitting your booking.</p>
                  </div>
                </div>

                <div className="checkout-payment-method">
                  <div className="checkout-payment-symbol">₹</div>
                  <div>
                    <strong>Pravasio Demo Payment</strong>
                    <span>Free payment simulation</span>
                  </div>
                  <span className="checkout-demo-tag">DEMO</span>
                </div>

                <div className="checkout-payment-amount">
                  <span>Amount to be simulated</span>
                  <strong>₹{formatPrice(pendingBooking.totalPrice)}</strong>
                </div>

                <div className="checkout-payment-info">
                  <span>ⓘ</span>
                  <p>
                    This is a demo experience. No bank account, UPI app or
                    card will be charged.
                  </p>
                </div>

                {message && (
                  <div className={`booking-message ${messageType}`} role="alert">
                    {message}
                  </div>
                )}

                <button
                  type="button"
                  className="booking-submit-btn checkout-pay-button"
                  onClick={handleDemoPayment}
                  disabled={submitting}
                >
                  {submitting ? 'Processing...' : 'Confirm Demo Payment'}
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  className="checkout-back-button"
                  onClick={() => setCheckoutStep('choice')}
                  disabled={submitting}
                >
                  ← Back to Checkout Options
                </button>
              </div>

              <aside className="booking-summary">
                <div className="booking-summary-top">
                  <span>ORDER SUMMARY</span>
                  <h2>{pendingBooking.packageTitle}</h2>
                  <p>{pendingBooking.location}</p>
                </div>

                <div className="booking-summary-details">
                  <div className="booking-summary-item">
                    <span>Travel Date</span>
                    <strong>{pendingBooking.travelDate}</strong>
                  </div>

                  <div className="booking-summary-item">
                    <span>Duration</span>
                    <strong>{pendingBooking.duration}</strong>
                  </div>

                  <div className="booking-summary-item">
                    <span>Travellers</span>
                    <strong>{pendingBooking.travellers}</strong>
                  </div>
                </div>

                <div className="booking-total">
                  <span>Total Amount</span>
                  <strong>₹{formatPrice(pendingBooking.totalPrice)}</strong>
                  <small>Demo amount only</small>
                </div>
              </aside>

            </div>
          </div>
        </section>
      </main>
    )
  }

  // ========================================
  // CHECKOUT OPTIONS
  // ========================================

  if (checkoutStep === 'choice' && pendingBooking) {
    return (
      <main className="booking-page smart-checkout-page">
        <section className="booking-hero">
          <div className="container">
            <span className="booking-eyebrow">PRAVASIO SMART CHECKOUT</span>
            <h1>Choose How to Continue</h1>
            <p>
              You can complete a demo payment now or submit your booking
              request without payment.
            </p>
          </div>
        </section>

        <section className="booking-section">
          <div className="container">
            <div className="booking-layout">

              <div className="booking-form-card smart-choice-card">
                <div className="booking-card-heading">
                  <span className="booking-step">CHECKOUT OPTIONS</span>
                  <h2>How would you like to proceed?</h2>
                  <p>Select the option that works best for you.</p>
                </div>

                <button
                  type="button"
                  className="checkout-choice-option checkout-choice-primary"
                  onClick={() => setCheckoutStep('payment')}
                >
                  <span className="checkout-choice-icon">₹</span>
                  <span className="checkout-choice-copy">
                    <strong>Continue to Payment</strong>
                    <small>
                      Proceed to the free demo payment window.
                      No real money will be charged.
                    </small>
                  </span>
                  <span className="checkout-choice-arrow">→</span>
                </button>

                <button
                  type="button"
                  className="checkout-choice-option"
                  onClick={handleRequestBooking}
                  disabled={submitting}
                >
                  <span className="checkout-choice-icon">✉</span>
                  <span className="checkout-choice-copy">
                    <strong>
                      {submitting ? 'Submitting...' : 'Request Booking'}
                    </strong>
                    <small>
                      Submit your booking without payment.
                      The admin can review your request.
                    </small>
                  </span>
                  <span className="checkout-choice-arrow">→</span>
                </button>

                {message && (
                  <div className={`booking-message ${messageType}`} role="alert">
                    {message}
                  </div>
                )}

                <button
                  type="button"
                  className="checkout-back-button"
                  onClick={handleBackToBooking}
                  disabled={submitting}
                >
                  ← Edit Booking Details
                </button>
              </div>

              <aside className="booking-summary">
                <div className="booking-summary-top">
                  <span>YOUR PACKAGE</span>
                  <h2>{pendingBooking.packageTitle}</h2>
                  <p>{pendingBooking.location}</p>
                </div>

                <div className="booking-summary-details">
                  <div className="booking-summary-item">
                    <span>Travel Date</span>
                    <strong>{pendingBooking.travelDate}</strong>
                  </div>

                  <div className="booking-summary-item">
                    <span>Duration</span>
                    <strong>{pendingBooking.duration}</strong>
                  </div>

                  <div className="booking-summary-item">
                    <span>Travellers</span>
                    <strong>{pendingBooking.travellers}</strong>
                  </div>
                </div>

                <div className="booking-total">
                  <span>Estimated Total</span>
                  <strong>₹{formatPrice(pendingBooking.totalPrice)}</strong>
                  <small>
                    ₹{formatPrice(pendingBooking.packagePrice)} × {pendingBooking.travellers}
                  </small>
                </div>

                <div className="booking-summary-note">
                  <span>ⓘ</span>
                  <p>
                    Your booking status will remain pending until admin review.
                  </p>
                </div>
              </aside>

            </div>
          </div>
        </section>
      </main>
    )
  }

  // ========================================
  // BOOKING DETAILS FORM
  // ========================================

  return (
    <main className="booking-page smart-checkout-page">
      <section className="booking-hero">
        <div className="container">
          <Link
            to={`/packages/${selectedPackage.id}`}
            className="booking-back-link"
          >
            &larr; Back to Package
          </Link>

          <span className="booking-eyebrow">PLAN YOUR NEXT ADVENTURE</span>
          <h1>Book Your Journey</h1>
          <p>
            Enter your details to continue to Pravasio Smart Checkout.
          </p>
        </div>
      </section>

      <section className="booking-section">
        <div className="container">
          <div className="booking-layout">

            <div className="booking-form-card">
              <div className="booking-card-heading">
                <span className="booking-step">BOOKING DETAILS</span>
                <h2>Personal & Travel Information</h2>
                <p>Please provide your details to continue.</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="booking-form-section">
                  <h3>Personal Information</h3>

                  <div className="booking-fields-grid">
                    <div className="booking-field">
                      <label>Full Name</label>
                      <input
                        type="text"
                        value={user.name || ''}
                        readOnly
                      />
                    </div>

                    <div className="booking-field">
                      <label>Email Address</label>
                      <input
                        type="email"
                        value={user.email || ''}
                        readOnly
                      />
                    </div>
                  </div>
                </div>

                <div className="booking-form-section">
                  <h3>Travel Information</h3>

                  <div className="booking-fields-grid">
                    <div className="booking-field">
                      <label>Mobile Number</label>
                      <input
                        type="tel"
                        placeholder="Enter 10-digit number"
                        value={phone}
                        onChange={(event) =>
                          setPhone(
                            event.target.value.replace(/\D/g, '').slice(0, 10)
                          )
                        }
                        maxLength={10}
                        inputMode="numeric"
                        required
                      />
                    </div>

                    <div className="booking-field">
                      <label>Travel Date</label>
                      <input
                        type="date"
                        value={travelDate}
                        min={today}
                        onChange={(event) => setTravelDate(event.target.value)}
                        required
                      />
                    </div>

                    <div className="booking-field">
                      <label>Number of Travellers</label>
                      <select
                        value={travellers}
                        onChange={(event) => setTravellers(event.target.value)}
                        required
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                          <option key={number} value={number}>
                            {number} {number === 1 ? 'Person' : 'People'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="booking-form-section">
                  <h3>Additional Requirements</h3>

                  <div className="booking-field">
                    <label>
                      Special Requests <span>(Optional)</span>
                    </label>
                    <textarea
                      rows="4"
                      placeholder="Mention any special requests, preferences or requirements..."
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                    />
                  </div>
                </div>

                {message && (
                  <div
                    className={`booking-message ${messageType}`}
                    role="alert"
                  >
                    {message}
                  </div>
                )}

                <div className="booking-form-footer">
                  <p>
                    You can choose demo payment or request booking without
                    payment on the next screen.
                  </p>

                  <button type="submit" className="booking-submit-btn">
                    Continue to Checkout
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            </div>

            <aside className="booking-summary">
              <div className="booking-summary-top">
                <span>YOUR SELECTED PACKAGE</span>
                <h2>{selectedPackage.title}</h2>
                <p>{selectedPackage.location}</p>
              </div>

              <div className="booking-summary-details">
                <div className="booking-summary-item">
                  <span>Duration</span>
                  <strong>{selectedPackage.duration}</strong>
                </div>

                <div className="booking-summary-item">
                  <span>Price per person</span>
                  <strong>₹{formatPrice(price)}</strong>
                </div>

                <div className="booking-summary-item">
                  <span>Travellers</span>
                  <strong>
                    {travellers} {Number(travellers) === 1 ? 'Person' : 'People'}
                  </strong>
                </div>
              </div>

              <div className="booking-total">
                <span>Estimated Total Amount</span>
                <strong>₹{formatPrice(totalPrice)}</strong>
                <small>
                  {formatPrice(price)} × {travellers} traveller(s)
                </small>
              </div>

              <div className="booking-summary-note">
                <span aria-hidden="true">ⓘ</span>
                <p>
                  This is an estimated package amount. Demo payment only;
                  no real money is collected.
                </p>
              </div>
            </aside>

          </div>
        </div>
      </section>
    </main>
  )
}

export default Booking
