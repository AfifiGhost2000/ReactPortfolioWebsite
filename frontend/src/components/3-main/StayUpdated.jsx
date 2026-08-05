import React, {useState} from "react";
import { useNavigate } from 'react-router-dom';
import MailIcon from '@mui/icons-material/Mail';
import DescriptionIcon from '@mui/icons-material/Description';
import { Card } from 'react-bootstrap';
import "./main.css";
import { Input } from "@mui/material";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const StayUpdated = () => {

  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    
    try {
      const response = await fetch(`${API_URL}/api/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(data.message || 'Successfully subscribed!');
        setMessageType('success');
        setEmail('');
      } else {
        setMessage(data.message || 'Failed to subscribe. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      setMessage('Failed to subscribe. Please check your connection and try again.');
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="card">
      <header className="card-header">
        <div className="card-title">
          <MailIcon className="icon" color="primary" />
          <span>Stay up to date</span>
        </div>

      </header>
      <div className="card-body">
        <p className="subtitle">Get notified when I publish something new, and unsubscribe at any time.</p>
        {message && (
          <div 
            style={{
              padding: '10px',
              marginBottom: '15px',
              borderRadius: '4px',
              backgroundColor: messageType === 'success' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
              color: messageType === 'success' ? '#4caf50' : '#f44336',
              fontSize: '0.9rem'
            }}
          >
            {message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="input-group-dark">
          <input
            className="input-dark"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setMessage(''); // Clear message when user types
            }}
            required
            disabled={isSubmitting}
          />
          <button className="button-dark" disabled={isSubmitting}>
            {isSubmitting ? 'Joining...' : 'Join'}
          </button>
        </form>
      </div>


    </Card>
  );
};

export default StayUpdated;
