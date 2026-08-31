import React, { useState } from 'react';
import './Contact.css';

const ContactComponent = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [branchLocation, setBranchLocation] = useState('Lahore, Pakistan');
  const [mapCoordinates, setMapCoordinates] = useState('31.5204,74.3587');

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapCoordinates)}&z=14&output=embed`;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', message: '' });
  }

  return (
    <div className="contact-page">
      {/* Hero */}
      <div className="contact-hero">
        <h1>Contact Us</h1>
        <p>We'd love to hear from you. Say hello!</p>
      </div>

      {/* Info Strip */}
      <div className="contact-strip">
        <div className="contact-strip-item">
          <i className="bi bi-geo-alt-fill" />
          <div>
            <strong>Find Us</strong>
            <span>Ravi Road, Lahore, Pakistan</span>
          </div>
        </div>
        <div className="contact-strip-item">
          <i className="bi bi-telephone-fill" />
          <div>
            <strong>Call Us</strong>
            <span>+923230840018</span>
          </div>
        </div>
        <div className="contact-strip-item">
          <i className="bi bi-envelope-fill" />
          <div>
            <strong>Email Us</strong>
            <span>nabeelmughal295997@gmail.com</span>
          </div>
        </div>
        <div className="contact-strip-item">
          <i className="bi bi-clock-fill" />
          <div>
            <strong>Opening Hours</strong>
            <span>Mon–Sun: 11am – 11pm</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="contact-main">
        {/* Map */}
        <div className="contact-map-section">
          <iframe
            title="Baithak Location"
            src={mapSrc}
            className="contact-map-iframe"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />

          {/* Restaurant Info Card */}
          <div className="contact-info-card">
            <div className="contact-brand">
              <div className="contact-brand-circle">B</div>
              <div>
                <h2>BAITHAK</h2>
                <p>Authentic Pakistani Cuisine</p>
              </div>
            </div>

            <div className="contact-details">
              <div className="contact-detail-row">
                <i className="bi bi-geo-alt" />
                <span>Ravi Road, Lahore, Pakistan</span>
              </div>
              <div className="contact-detail-row">
                <i className="bi bi-telephone" />
                <span>+923230840018</span>
              </div>
              <div className="contact-detail-row">
                <i className="bi bi-envelope" />
                <span>nabeelmughal295997@gmail.com</span>
              </div>
              <div className="contact-detail-row">
                <i className="bi bi-clock" />
                <span>Mon–Sun: 11:00 AM – 11:00 PM</span>
              </div>
            </div>

            <div className="contact-social">
              <p>Follow Us</p>
              <div className="contact-social-icons">
                <a href="#facebook" className="social-icon-link" aria-label="Facebook">
                  <i className="bi bi-facebook" />
                </a>
                <a href="#instagram" className="social-icon-link" aria-label="Instagram">
                  <i className="bi bi-instagram" />
                </a>
                <a href="#twitter" className="social-icon-link" aria-label="Twitter">
                  <i className="bi bi-twitter-x" />
                </a>
                <a href="#youtube" className="social-icon-link" aria-label="YouTube">
                  <i className="bi bi-youtube" />
                </a>
                <a href="#google" className="social-icon-link" aria-label="Google">
                  <i className="bi bi-google" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-section">
          <h2 className="contact-form-title">Send Us a Message</h2>
          <p className="contact-form-sub">
            Have a question, reservation request, or feedback? We'll get back to you within 24 hours.
          </p>

          {sent ? (
            <div className="contact-sent">
              <i className="bi bi-check-circle-fill" />
              <h3>Message Sent!</h3>
              <p>Thank you for reaching out. We'll reply to you shortly.</p>
              <button
                className="contact-submit-btn"
                onClick={() => setSent(false)}
              >
                Send Another
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-field">
                <label htmlFor="ct-name">Your Name</label>
                <input
                  id="ct-name"
                  name="name"
                  type="text"
                  placeholder="e.g. Ahmed Khan"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="contact-field">
                <label htmlFor="ct-email">Email Address</label>
                <input
                  id="ct-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="contact-field">
                <label htmlFor="ct-message">Message</label>
                <textarea
                  id="ct-message"
                  name="message"
                  rows={5}
                  placeholder="Tell us how we can help…"
                  value={form.message}
                  onChange={handleChange}
                  required
                />
              </div>
              <button type="submit" className="contact-submit-btn">
                Send Message <i className="bi bi-send" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactComponent;
