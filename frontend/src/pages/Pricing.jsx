import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Check, Shield, Zap } from 'lucide-react';

const API_URL = 'http://localhost:5005/api';

export default function Pricing() {
  const [loading, setLoading] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.isPremium) setIsPremium(true);
  }, []);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    const res = await loadRazorpay();

    if (!res) {
      toast.error('Razorpay SDK failed to load. Are you online?');
      setLoading(false);
      return;
    }

    try {
      const { data: order } = await axios.post(`${API_URL}/payment/order`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      const options = {
        key: order.key_id, // Fetched securely from backend
        amount: order.amount,
        currency: order.currency,
        name: 'SecureTask Premium',
        description: 'Upgrade to premium features',
        order_id: order.id,
        handler: async function (response) {
          try {
            await axios.post(`${API_URL}/payment/verify`, response, {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            toast.success('Welcome to Premium!');
            setIsPremium(true);
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            localStorage.setItem('user', JSON.stringify({ ...user, isPremium: true }));
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          email: JSON.parse(localStorage.getItem('user') || '{}').email,
        },
        theme: {
          color: '#6366f1'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      toast.error('Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '1rem' }}>Upgrade Your Workflow</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', marginBottom: '4rem', maxWidth: '600px', margin: '0 auto 4rem' }}>
        Unlock the full potential of SecureTask with our Premium plan. Enjoy advanced security and limitless features.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
        
        {/* Free Plan */}
        <div className="glass-card" style={{ width: '100%', maxWidth: '350px', textAlign: 'left', opacity: 0.8 }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Basic</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>₹0<span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>/month</span></div>
          
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Check size={20} color="var(--success)" /> Unlimited tasks</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Check size={20} color="var(--success)" /> ChaCha20 Encryption</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)' }}><Check size={20} color="var(--text-muted)" /> Basic MFA Support</li>
          </ul>
          
          <button className="btn" style={{ width: '100%', background: 'transparent', border: '1px solid var(--border-color)', cursor: 'default' }} disabled>
            Current Plan
          </button>
        </div>

        {/* Premium Plan */}
        <div className="glass-card" style={{ width: '100%', maxWidth: '350px', textAlign: 'left', border: '1px solid var(--primary)', position: 'relative', transform: 'scale(1.05)' }}>
          <div style={{ position: 'absolute', top: '-12px', right: '24px', background: 'var(--primary)', color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>
            MOST POPULAR
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Zap size={24} color="#fbbf24" />
            <h3 style={{ fontSize: '1.5rem', margin: 0, color: '#fbbf24' }}>Premium</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>₹500<span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>/lifetime</span></div>
          
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Everything in Basic</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Priority Redis Indexing</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Advanced Analytics (Soon)</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Check size={20} color="var(--primary)" /> Premium Support</li>
          </ul>
          
          {isPremium ? (
            <button className="btn" style={{ width: '100%', background: 'var(--success)', cursor: 'default' }} disabled>
              <Shield size={18} /> Premium Active
            </button>
          ) : (
            <button className="btn" onClick={handlePayment} style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Processing...' : 'Upgrade Now'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
