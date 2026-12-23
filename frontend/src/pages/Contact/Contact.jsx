import React, { useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import './Contact.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { menu_list } from '../../assets/assets';
import { StoreContext } from '../../context/storeContext';

const TOPICS = [
  {
    label: 'Order Issue',
    faqCat: 'Orders',
    messagePlaceholder: 'e.g. Received Masala Dosa without sambar in my order...'
  },
  {
    label: 'Payment & Refund',
    faqCat: 'Payments',
    messagePlaceholder: 'e.g. Card was charged $26 at checkout, checking refund timeline...'
  },
  {
    label: 'Delivery Update',
    faqCat: 'Delivery',
    messagePlaceholder: 'e.g. Please ask the rider to call at Gate #2 on arrival...'
  },
  {
    label: 'Menu Feedback',
    faqCat: 'All',
    messagePlaceholder: 'e.g. Loved the Ghee Podi Idli! Would love a mild spice option too...'
  },
  {
    label: 'Partnership / Other',
    faqCat: 'All',
    messagePlaceholder: 'e.g. Looking to arrange weekly lunch boxes for our 35-person team...'
  }
];

const FAQS = [
  {
    cat: 'Orders',
    q: 'Where is my current order?',
    a: 'Open Orders in the top navigation bar to check real-time progress (Food Processing, Out for Delivery, or Delivered).'
  },
  {
    cat: 'Payments',
    q: 'How do Stripe refunds work if checkout fails or is cancelled?',
    a: 'Cancelled Stripe checkouts reverse immediately, and confirmed refunds reach your card or bank within 3–5 business days.'
  },
  {
    cat: 'Delivery',
    q: 'How does the $2 flat delivery fee work?',
    a: 'Every order carries a single flat $2 delivery charge regardless of item count or multiple cuisines.'
  },
  {
    cat: 'Orders',
    q: 'Are Pure Veg and Non-Veg dishes packed separately?',
    a: 'Yes. Pure Veg and Non-Veg items are sealed in separate labeled containers during preparation and dispatch.'
  }
];

function formatTicketTime(isoDate) {
  if (!isoDate) return 'Just now';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

const ORDER_ISSUE_CATEGORIES = [
  'Missing item(s) in order',
  'Wrong dish or portion delivered',
  'Veg / Non-Veg mix-up',
  'Missing accompaniments (chutney, sambar, raita, cutlery)',
  'Spill, leak, or packaging damage',
  'Food quality, taste, or temperature issue',
  'Incorrect spice level or custom note ignored',
  'Small or insufficient portion size',
  'Order delayed or marked delivered without receiving',
  'Other order issue'
];

const PAYMENT_TOPICS = [
  'Refund status check',
  'Duplicate / double charge',
  'Stripe checkout failed after deduction',
  'Promo code or discount not applied',
  'Incorrect bill or delivery fee amount',
  'Invoice or payment receipt request',
  'Other payment issue'
];

const INITIAL_DETAILS = {
  issueType: '',
  paymentIssueType: '',
  transactionRef: '',
  deliveryPreference: '',
  alternatePhone: '',
  cuisineCategory: '',
  dishSuggestion: '',
  organizationName: '',
  subject: ''
};

const Contact = () => {
  const { token, user, url } = useContext(StoreContext);
  const navigate = useNavigate();

  // Start empty with clear example placeholders rather than pre-filled defaults
  const [topic, setTopic] = useState(TOPICS[0].label);
  const [orderId, setOrderId] = useState('');
  const [details, setDetails] = useState(INITIAL_DETAILS);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ticketResult, setTicketResult] = useState(null);

  const [faqCategory, setFaqCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState(0);

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;

    async function loadUserTickets() {
      setLoadingTickets(true);
      try {
        const res = await axios.get(`${url}/api/contact/my-tickets`, { headers: { token } });
        if (active && res.data?.success) {
          setTickets(res.data.data || []);
        }
      } catch {
        // Keep form usable even if ticket history request fails
      } finally {
        if (active) setLoadingTickets(false);
      }
    }

    loadUserTickets();
    return () => {
      active = false;
    };
  }, [token, url]);

  const isKitchenOpen = useMemo(() => {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins >= 420 && mins <= 1410; // 7:00 AM - 11:30 PM
  }, []);

  const activeTopicMeta = useMemo(
    () => TOPICS.find((t) => t.label === topic) || TOPICS[0],
    [topic]
  );

  const visibleFaqs = useMemo(() => {
    if (faqCategory === 'All') return FAQS;
    return FAQS.filter((item) => item.cat === faqCategory);
  }, [faqCategory]);

  const handleTopicSelect = (nextTopic) => {
    setTopic(nextTopic);
    setErrorMsg('');
    const meta = TOPICS.find((t) => t.label === nextTopic);
    if (meta?.faqCat) {
      setFaqCategory(meta.faqCat);
      setOpenFaq(0);
    }
  };

  const updateDetail = (key, value) => {
    setDetails((prev) => ({ ...prev, [key]: value }));
  };

  const buildCleanedDetails = () => {
    if (topic === 'Order Issue') {
      return details.issueType ? { issueType: details.issueType } : {};
    }
    if (topic === 'Payment & Refund') {
      const out = {};
      if (details.paymentIssueType) out.paymentIssueType = details.paymentIssueType;
      if (details.transactionRef.trim()) out.transactionRef = details.transactionRef.trim();
      return out;
    }
    if (topic === 'Delivery Update') {
      const out = {};
      if (details.deliveryPreference.trim()) out.deliveryPreference = details.deliveryPreference.trim();
      if (details.alternatePhone.trim()) out.alternatePhone = details.alternatePhone.trim();
      return out;
    }
    if (topic === 'Menu Feedback') {
      const out = {};
      if (details.cuisineCategory) out.cuisineCategory = details.cuisineCategory;
      if (details.dishSuggestion.trim()) out.dishSuggestion = details.dishSuggestion.trim();
      return out;
    }
    const out = {};
    if (details.organizationName.trim()) out.organizationName = details.organizationName.trim();
    if (details.subject.trim()) out.subject = details.subject.trim();
    return out;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in your name, email, and message.');
      return;
    }

    const usesOrder =
      topic === 'Order Issue' || topic === 'Payment & Refund' || topic === 'Delivery Update';

    try {
      setSubmitting(true);
      const response = await axios.post(
        `${url}/api/contact/submit`,
        {
          userId: user?._id || '',
          name: name.trim(),
          email: email.trim(),
          topic,
          orderId: usesOrder ? orderId : '',
          details: buildCleanedDetails(),
          message: message.trim()
        },
        token ? { headers: { token } } : undefined
      );

      if (response.data?.success) {
        setTicketResult({
          ticketId: response.data.ticketId,
          message: response.data.message
        });
        if (response.data.ticket) {
          setTickets((prev) => [response.data.ticket, ...prev]);
        }
        setOrderId('');
        setDetails(INITIAL_DETAILS);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setErrorMsg(response.data?.message || 'Could not submit your request.');
      }
    } catch {
      setErrorMsg('Network error while contacting support. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderOrderInput = (inputId, label, placeholderText) => (
    <div className="contact-field-group">
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        type="text"
        value={orderId}
        onChange={(e) => setOrderId(e.target.value)}
        placeholder={placeholderText}
      />
    </div>
  );

  const renderTopicSpecificFields = () => {
    if (topic === 'Order Issue') {
      return (
        <div className="contact-two-col">
          {renderOrderInput(
            'contactOrderSelect',
            'Affected Order (Optional)',
            'e.g. #A4F2B1 or Masala Dosa order'
          )}

          <div className="contact-field-group">
            <label htmlFor="contactIssueType">Issue Category</label>
            <select
              id="contactIssueType"
              value={details.issueType}
              onChange={(e) => updateDetail('issueType', e.target.value)}
            >
              <option value="">Select issue category</option>
              {ORDER_ISSUE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
      );
    }

    if (topic === 'Payment & Refund') {
      return (
        <>
          <div className="contact-two-col">
            {renderOrderInput(
              'contactPayOrder',
              'Affected Order (Optional)',
              'e.g. #A4F2B1 or $26 card payment'
            )}

            <div className="contact-field-group">
              <label htmlFor="contactPayType">Payment Topic</label>
              <select
                id="contactPayType"
                value={details.paymentIssueType}
                onChange={(e) => updateDetail('paymentIssueType', e.target.value)}
              >
                <option value="">Select payment topic</option>
                {PAYMENT_TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="contact-field-group">
            <label htmlFor="contactTxnRef">Transaction / Payment Reference (Optional)</label>
            <input
              id="contactTxnRef"
              type="text"
              value={details.transactionRef}
              onChange={(e) => updateDetail('transactionRef', e.target.value)}
              placeholder="e.g. pi_3Qxyz987654 or bank reference number"
            />
          </div>
        </>
      );
    }

    if (topic === 'Delivery Update') {
      return (
        <>
          {renderOrderInput(
            'contactDelOrder',
            'Order for Delivery Update (Optional)',
            'e.g. #A4F2B1 or current delivery order'
          )}

          <div className="contact-two-col">
            <div className="contact-field-group">
              <label htmlFor="contactDelPref">Delivery Note / Request</label>
              <input
                id="contactDelPref"
                type="text"
                value={details.deliveryPreference}
                onChange={(e) => updateDetail('deliveryPreference', e.target.value)}
                placeholder="e.g. Call on arrival at Main Gate #2"
              />
            </div>

            <div className="contact-field-group">
              <label htmlFor="contactAltPhone">Alternate Phone (Optional)</label>
              <input
                id="contactAltPhone"
                type="tel"
                value={details.alternatePhone}
                onChange={(e) => updateDetail('alternatePhone', e.target.value)}
                placeholder="e.g. +91 98765 43210"
              />
            </div>
          </div>
        </>
      );
    }

    if (topic === 'Menu Feedback') {
      return (
        <div className="contact-two-col">
          <div className="contact-field-group">
            <label htmlFor="contactCuisine">Cuisine Category</label>
            <select
              id="contactCuisine"
              value={details.cuisineCategory}
              onChange={(e) => updateDetail('cuisineCategory', e.target.value)}
            >
              <option value="">e.g. South Indian, Biryani, Pizza</option>
              {menu_list.map((m) => (
                <option key={m.menu_name} value={m.menu_name}>
                  {m.menu_name}
                </option>
              ))}
            </select>
          </div>

          <div className="contact-field-group">
            <label htmlFor="contactDishName">Dish Name or Suggestion</label>
            <input
              id="contactDishName"
              type="text"
              value={details.dishSuggestion}
              onChange={(e) => updateDetail('dishSuggestion', e.target.value)}
              placeholder="e.g. Ghee Podi Idli or Add Ragi Dosa"
            />
          </div>
        </div>
      );
    }

    return (
      <div className="contact-two-col">
        <div className="contact-field-group">
          <label htmlFor="contactOrgName">Company / Organization (Optional)</label>
          <input
            id="contactOrgName"
            type="text"
            value={details.organizationName}
            onChange={(e) => updateDetail('organizationName', e.target.value)}
            placeholder="e.g. Spice Garden Kitchen or Horizon Tech"
          />
        </div>

        <div className="contact-field-group">
          <label htmlFor="contactSubject">Subject</label>
          <input
            id="contactSubject"
            type="text"
            value={details.subject}
            onChange={(e) => updateDetail('subject', e.target.value)}
            placeholder="e.g. Weekly corporate lunch catering inquiry"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="contact-page">
      {/* Help Center Hero Banner (No searchbar) */}
      <section className="contact-hero-card">
        <div className="contact-hero-copy">
          <span className="contact-hero-status">
            <span className={`contact-status-dot ${isKitchenOpen ? 'online' : 'away'}`} />
            <span>
              {isKitchenOpen
                ? 'Support Online Now • Replies < 15m'
                : 'After Hours • Requests queued for 7:00 AM'}
            </span>
          </span>
          <h1>Tomato Help &amp; Support</h1>
          <p>
            Pick a topic tailored to your question, link any recent order in one click, and track all submitted tickets live.
          </p>
        </div>

        <div className="contact-hero-stats">
          <div className="contact-stat-box">
            <strong>&lt; 15 min</strong>
            <span>Avg Reply Time</span>
          </div>
          <div className="contact-stat-box">
            <strong>{tickets.length} {tickets.length === 1 ? 'Ticket' : 'Tickets'}</strong>
            <span>Your History</span>
          </div>
          <div className="contact-stat-box">
            <strong>7 AM – 11:30 PM</strong>
            <span>Kitchen Hours</span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="contact-main-grid">
        {/* Left: Dynamic Form + My Support Tickets */}
        <div className="contact-left-col">
          <section className="contact-form-card">
            <div className="contact-card-head">
              <h2>Raise a Support Request</h2>
              <p>Fields adjust dynamically based on the topic you select.</p>
            </div>

            {ticketResult ? (
              <div className="contact-success-box">
                <span className="contact-ticket-pill">Ticket #{ticketResult.ticketId}</span>
                <h3>Message Received!</h3>
                <p>{ticketResult.message}</p>
                <div className="contact-success-actions">
                  <button
                    type="button"
                    className="contact-btn-primary"
                    onClick={() => setTicketResult(null)}
                  >
                    Send Another Request
                  </button>
                  <button
                    type="button"
                    className="contact-btn-secondary"
                    onClick={() => navigate('/myorders')}
                  >
                    View My Orders
                  </button>
                </div>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field-group">
                  <label>1. What do you need help with?</label>
                  <div className="contact-topic-chips">
                    {TOPICS.map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        className={`contact-topic-chip ${topic === t.label ? 'active' : ''}`}
                        onClick={() => handleTopicSelect(t.label)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic inputs tailored to selected topic */}
                {renderTopicSpecificFields()}

                <div className="contact-two-col">
                  <div className="contact-field-group">
                    <label htmlFor="contactName">Your Name</label>
                    <input
                      id="contactName"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Akshay Kumar"
                      required
                    />
                  </div>
                  <div className="contact-field-group">
                    <label htmlFor="contactEmail">Email Address</label>
                    <input
                      id="contactEmail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. akshay@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contactMessage">Details / Message</label>
                  <textarea
                    id="contactMessage"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={activeTopicMeta.messagePlaceholder}
                    required
                  />
                </div>

                {errorMsg && <p className="contact-error-text">{errorMsg}</p>}

                <button type="submit" className="contact-submit-btn" disabled={submitting}>
                  {submitting ? 'Sending Request...' : 'Submit Support Request'}
                </button>
              </form>
            )}
          </section>

          {/* Dynamic My Support Tickets List */}
          <section className="contact-tickets-card">
            <div className="contact-tickets-head">
              <div>
                <h3>My Support Tickets</h3>
                <p>Live history of support requests submitted from your account.</p>
              </div>
              <span className="contact-live-pill">Live DB</span>
            </div>

            {loadingTickets ? (
              <p className="contact-tickets-empty">Loading your support history...</p>
            ) : tickets.length === 0 ? (
              <p className="contact-tickets-empty">
                You haven&apos;t submitted any support tickets yet. Any request you send above will appear here immediately with its status.
              </p>
            ) : (
              <div className="contact-tickets-list">
                {tickets.map((t) => {
                  const detailValues = Object.values(t.details || {}).filter(Boolean);
                  const statusSlug = (t.status || 'Open').toLowerCase().replace(/\s+/g, '-');
                  return (
                    <div key={t._id || t.ticketId} className="contact-ticket-row">
                      <div className="contact-ticket-top">
                        <div className="contact-ticket-tags">
                          <strong>#{t.ticketId}</strong>
                          <span className="contact-ticket-topic">{t.topic}</span>
                          {t.orderId && <span className="contact-ticket-order">{t.orderId}</span>}
                        </div>
                        <span className={`contact-ticket-status ${statusSlug}`}>
                          {t.status || 'Open'}
                        </span>
                      </div>

                      {detailValues.length > 0 && (
                        <div className="contact-ticket-details">
                          {detailValues.map((val, idx) => (
                            <span key={idx}>{val}</span>
                          ))}
                        </div>
                      )}

                      <p className="contact-ticket-msg">{t.message}</p>
                      <span className="contact-ticket-time">{formatTicketTime(t.createdAt)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Direct Channels (No Copy buttons) & Filtered Quick Answers */}
        <aside className="contact-side-col">
          <div className="contact-channels-card">
            <h3>Direct Channels</h3>
            <div className="contact-channel-list">
              <a href="tel:+911234567890" className="contact-channel-item">
                <span className="contact-channel-label">Phone Helpline</span>
                <strong>+91-123-456-7890</strong>
                <span className="contact-channel-hint">7:00 AM – 11:30 PM Daily</span>
              </a>
              <a href="mailto:contact@tomato.com" className="contact-channel-item">
                <span className="contact-channel-label">Support Email</span>
                <strong>contact@tomato.com</strong>
                <span className="contact-channel-hint">Replies typically under 15 mins</span>
              </a>
              <div className="contact-channel-item static">
                <span className="contact-channel-label">Kitchen Hub</span>
                <strong>Tomato Fresh Kitchens, Hyderabad</strong>
                <span className="contact-channel-hint">Pure Veg &amp; Non-Veg packed separately</span>
              </div>
            </div>
          </div>

          <div className="contact-faq-card">
            <div className="contact-faq-header">
              <h3>Quick Answers (FAQ)</h3>
              <div className="contact-faq-tabs">
                {['All', 'Orders', 'Payments', 'Delivery'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={faqCategory === cat ? 'active' : ''}
                    onClick={() => { setFaqCategory(cat); setOpenFaq(0); }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="contact-faq-list">
              {visibleFaqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className={`contact-faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="contact-faq-trigger"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <span className="contact-faq-plus">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <p className="contact-faq-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Contact;
