import React, { useState } from 'react'
import './contact.css'
import Lottie from 'lottie-react'
import doneAnimation from "../../animation/done.json"
import contactAnimation from "../../animation/contact.json"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export default function Contact() {

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
    setSucceeded(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSucceeded(false);

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSucceeded(true);
        setFormData({ name: '', email: '', message: '' });
      } else {
        setError(data.message || 'Failed to send message. Please try again.');
      }
    } catch (err) {
      console.error('Contact form error:', err);
      setError('Failed to send message. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className='contact-us'>
      <h1 className='title'>
        <span className='icon-envelope'></span>
        Contact us
      </h1>
      <p className='sub-title'>Contact us for more information and Get notified. </p>

      <div style={{ justifyContent: "span-between" }} className="flex">
        <form onSubmit={handleSubmit} className='form'>
          <div className="flex">
            <label htmlFor="name">Name:</label>
            <input
              autoComplete='off'
              required
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="flex">
            <label htmlFor="email">Email Address:</label>
            <input
              autoComplete='off'
              required
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="flex" style={{ marginTop: "24px" }}>
            <label htmlFor="message">Your message:</label>
            <textarea
              required
              name="message"
              id="message"
              value={formData.message}
              onChange={handleChange}
            />
          </div>

          {error && (
            <p className="flex" style={{ color: '#f44336', marginTop: '1rem', fontSize: '0.9rem' }}>
              {error}
            </p>
          )}

          {/* Move the submit button here, below the message textarea */}
          <div className="flex">
            <button
              type="submit"
              disabled={isSubmitting}
              className='submit'
            >
              {isSubmitting ? "Submitting ..." : "Submit"}
            </button>

          </div>


          {succeeded && (
            <p className="flex" style={{ fontSize: "18px", marginTop: "1.7rem" }}>
              <Lottie loop={false} style={{ height: 37 }} animationData={doneAnimation} />
              Your message has been sent successfully
            </p>
          )}
        </form>
        <div className="animation">
          <Lottie className="contact-animation" loop={true} style={{ height: 300, margin: 80 }} animationData={contactAnimation} />
        </div>
      </div>
    </section>
  )
}
