import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './CartForUser.css';
import { useCart } from '../../context/CartContext';

function CartForUser() {
  const { cartItems, cartTotal, updateQty, removeFromCart, isAuthenticated } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [deliveryMethod, setDeliveryMethod] = useState('Standard Delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isVoiceProcessing, setIsVoiceProcessing] = useState(false);
  const [voiceSessionId, setVoiceSessionId] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceAgentText, setVoiceAgentText] = useState('');
  const [voiceAudioUrl, setVoiceAudioUrl] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // 📍 Pakistan ke cities ke mutabik Map Coordinates logic
  const getCoordinatesFromAddress = (address) => {
    const normalizedAddress = address.trim().toLowerCase();

    if (normalizedAddress.includes('lahore')) {
      return { lat: 31.5204, lng: 74.3587 };
    }
    if (normalizedAddress.includes('karachi')) {
      return { lat: 24.8607, lng: 67.0011 };
    }
    if (normalizedAddress.includes('islamabad') || normalizedAddress.includes('rawalpindi') || normalizedAddress.includes('pindi')) {
      return { lat: 33.6844, lng: 73.0479 };
    }
    return { lat: 31.5204, lng: 74.3587 }; // Default Lahore (Baithak Restaurant Location)
  };

  const currentCoordinates = getCoordinatesFromAddress(deliveryAddress);

  // 💰 Dynamic Delivery Fee Engine (Pakistani Cities & Local Rules)
  useEffect(() => {
    if (cartItems.length === 0) {
      setDeliveryFee(0);
      return;
    }

    if (deliveryMethod === 'Standard Delivery') {
      setDeliveryFee(150); // Standard Delivery flat rate in Rs.
    } else if (deliveryMethod === 'Yango Express') {
      const normalizedAddress = deliveryAddress.trim().toLowerCase();

      if (normalizedAddress.includes('lahore')) {
        setDeliveryFee(250);
      } else if (normalizedAddress.includes('karachi')) {
        setDeliveryFee(350);
      } else if (normalizedAddress.includes('islamabad') || normalizedAddress.includes('rawalpindi') || normalizedAddress.includes('pindi')) {
        setDeliveryFee(300);
      } else {
        setDeliveryFee(200); // Default fallback price for other cities
      }
    }
  }, [deliveryMethod, deliveryAddress, cartItems]);

  const handleDeliveryPriceCalculation = () => {
    console.log('Active delivery choice:', deliveryMethod);
  };

  const base64ToBlob = (base64, mimeType = 'audio/mpeg') => {
    const byteCharacters = atob(base64);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i += 1) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    return new Blob(byteArrays, { type: mimeType });
  };

  const blobToBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      } else {
        reject(new Error('Unable to convert audio blob to Base64.'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  const playResponseAudio = async (audioBase64, audioMime = 'audio/mpeg') => {
    if (!audioBase64) return;
    const blob = base64ToBlob(audioBase64, audioMime);
    const url = URL.createObjectURL(blob);
    setVoiceAudioUrl(url);
    const audio = new Audio(url);
    audio.play().catch((err) => {
      console.warn('Voice playback failed', err);
    });
  };

  // Backend is running on localhost:3001
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const sendVoiceAgentPayload = async (audioBase64, mimeType) => {
    setIsVoiceProcessing(true);
    setVoiceError('');
    setVoiceTranscript('');
    setVoiceAgentText('');

    try {
      const response = await fetch(`${API_BASE}/orders/voice-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: voiceSessionId,
          audioBase64,
          mimeType,
          provider: 'groq',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.errors?.join(', ') || data.message || 'Voice agent request failed');
      }

      setVoiceSessionId(data.sessionId || voiceSessionId);
      setVoiceTranscript(data.transcript || '');
      setVoiceAgentText(data.agentText || data.ai_response || '');
      
      // ✅ Yahan check karein ke kya order confirm ho gaya hai
      if (data.orderConfirmed === true) {
        alert(`Order placed successfully! \nAapka Order ID hai: ${data.orderId || 'N/A'}`);
        // Optional: Cart clear karne ke liye
        // window.location.reload(); 
      }

      if (data.audioBase64) {
        await playResponseAudio(data.audioBase64, data.audioMimeType || 'audio/mpeg');
      } else if (data.audio_url) {
        setVoiceAudioUrl(data.audio_url);
        const audio = new Audio(data.audio_url);
        audio.play().catch(() => {});
      }

      if (data.errors?.length) {
        setVoiceError(data.errors.join(' | '));
      }
    } catch (error) {
      setVoiceError(error?.message || 'Voice agent failed.');
    } finally {
      setIsVoiceProcessing(false);
    }
  };

  const stopVoiceRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsVoiceRecording(false);
  };

  const startVoiceRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError('Microphone access is not supported by this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorderOptions = { mimeType: 'audio/webm;codecs=opus' };
      const recorder = MediaRecorder.isTypeSupported(recorderOptions.mimeType)
        ? new MediaRecorder(stream, recorderOptions)
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data?.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const recordedChunks = audioChunksRef.current.filter((chunk) => chunk && chunk.size > 0);
        const blob = new Blob(recordedChunks, { type: recorder.mimeType || 'audio/webm' });

        if (!blob.size) {
          setVoiceError('No audio was captured. Please try again and speak clearly into the microphone.');
          stream.getTracks().forEach((track) => track.stop());
          audioChunksRef.current = [];
          return;
        }

        try {
          const base64String = await blobToBase64(blob);
          await sendVoiceAgentPayload(base64String, blob.type || 'audio/webm;codecs=opus');
        } catch (error) {
          setVoiceError('Failed to convert audio to Base64. Please retry.');
          console.error(error);
        }

        stream.getTracks().forEach((track) => track.stop());
        audioChunksRef.current = [];
      };

      recorder.start();
      setIsVoiceRecording(true);
      setVoiceError('');
    } catch (error) {
      setVoiceError('Unable to access microphone. Please allow microphone permissions.');
      console.error(error);
    }
  };

  const handleVoiceAgentClick = () => {
    if (isVoiceRecording) {
      stopVoiceRecording();
      return;
    }
    startVoiceRecording();
  };

  const handleProceedToCheckout = () => {
    handleDeliveryPriceCalculation();

    if (!isAuthenticated) {
      alert('Please login first to place an order!');
      navigate('/login', {
        state: { from: location.pathname + location.search },
      });
      return;
    }

    if (!deliveryAddress.trim()) {
      alert('Please enter a delivery address before placing your order.');
      return;
    }

    navigate('/checkout', {
      state: {
        deliveryMethod,
        deliveryAddress,
        deliveryFee,
      },
    });
  };

  return (
    <div className="cfu-cart-page">
      {/* Hero */}
      <div className="cfu-cart-hero">
        <div className="cfu-cart-hero-overlay" />
        <div className="container">
          <span className="cfu-cart-tag">Order Overview</span>
          <h1 className="cfu-cart-title">Your Shopping Cart</h1>
          <p className="cfu-cart-subtitle">Review your select items before completing checkout</p>
        </div>
      </div>

      <div className="container cfu-cart-body">
        <div className="row">
          {/* Left Column: Items List */}
          <div className="col-lg-8 mb-4">
            <div className="cfu-cart-card">
              {cartItems.length === 0 ? (
                <div className="cfu-cart-empty text-center py-5">
                  <div className="empty-cart-icon mb-4">
                    <i className="bi bi-cart-x" />
                  </div>
                  <h3>Your cart is empty</h3>
                  <p className="text-muted mb-4">You haven't added any dishes to your order yet.</p>
                  <Link to="/menu" className="btn btn-gold px-4 py-2">
                    Browse Menu
                  </Link>
                </div>
              ) : (
                <>
                  <div className="cfu-cart-items-header d-none d-md-flex">
                    <span className="col-header-item flex-grow-1">Dish Details</span>
                    <span className="col-header-qty text-center" style={{ width: '120px' }}>Quantity</span>
                    <span className="col-header-price text-end" style={{ width: '100px' }}>Total</span>
                  </div>

                  <ul className="cfu-cart-list p-0 m-0">
                    {cartItems.map((item) => (
                      <li key={item.id} className="cfu-cart-item">
                        {/* Item Info */}
                        <div className="cfu-item-info flex-grow-1">
                          <div className="cfu-item-avatar">
                            {item.name ? item.name.charAt(0) : 'D'}
                          </div>
                          <div className="cfu-item-details">
                            <span className="cfu-item-name">{item.name}</span>
                            <span className="cfu-item-category">{item.category}</span>
                            {item.additions && item.additions.length > 0 && (
                              <div className="cfu-item-additions text-muted">
                                <span>Extras: {item.additions.map(a => a.label).join(', ')}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="cfu-qty-picker-container" style={{ width: '120px' }}>
                          <div className="cfu-qty-picker">
                            <button
                              className="cfu-qty-btn"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label="Decrease quantity"
                            >
                              <i className="bi bi-dash" />
                            </button>
                            <span className="cfu-qty-val">{item.qty}</span>
                            <button
                              className="cfu-qty-btn"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              <i className="bi bi-plus" />
                            </button>
                          </div>
                        </div>

                        {/* Price and Remove Button */}
                        <div className="cfu-item-right text-end" style={{ width: '130px' }}>
                          <span className="cfu-item-price">
                            Rs. {(item.price * item.qty).toFixed(2)}
                          </span>
                          <button
                            className="cfu-item-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                          >
                            <i className="bi bi-trash3" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="cfu-cart-actions mt-4 pt-3 border-top d-flex justify-content-between">
                    <Link to="/menu" className="btn btn-outline-light px-4 py-2 text-uppercase font-weight-bold btn-sm-block">
                      <i className="bi bi-arrow-left me-2" /> Continue Shopping
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Order Summary Card */}
          {cartItems.length > 0 && (
            <div className="col-lg-4">
              <aside className="cfu-summary-card">
                <h2 className="cfu-summary-title">Order Summary</h2>

                <div className="cfu-summary-rows">
                  <div className="cfu-summary-row">
                    <span>Subtotal ({cartItems.reduce((s, i) => s + i.qty, 0)} items)</span>
                    <span>Rs. {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="cfu-summary-row">
                    <span>Delivery Fee ({deliveryMethod})</span>
                    <span>Rs. {deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="cfu-summary-row total-row mt-3 pt-3 border-top">
                    <span>Total Cost</span>
                    <span className="total-gold">Rs. {(cartTotal + deliveryFee).toFixed(2)}</span>
                  </div>
                </div>

                <div className="cfu-delivery-section mt-4">
                  <label className="cfu-form-label" htmlFor="delivery-method">Delivery Method</label>
                  <select
                    id="delivery-method"
                    className="form-select cfu-delivery-select"
                    value={deliveryMethod}
                    onChange={(event) => {
                      setDeliveryMethod(event.target.value);
                    }}
                  >
                    <option value="Standard Delivery">Standard Delivery</option>
                    <option value="Yango Express">Yango Express</option>
                  </select>

                  <label className="cfu-form-label mt-3" htmlFor="delivery-address">Delivery Address</label>
                  <input
                    id="delivery-address"
                    type="text"
                    className="form-control cfu-delivery-input"
                    placeholder="e.g. Gulberg Lahore, DHA Karachi, G-11 Islamabad"
                    value={deliveryAddress}
                    onChange={(event) => setDeliveryAddress(event.target.value)}
                  />

                  <div className="cfu-map-placeholder mt-3">
                    <div className="cfu-map-placeholder-header">Live delivery area</div>
                    <div className="cfu-map-placeholder-body">
                      <i className="bi bi-geo-alt-fill text-gold" />
                      <div>
                        <strong>Map preview</strong>
                        <p style={{ margin: 0, fontSize: '0.85rem' }}>
                          Coordinates: {currentCoordinates.lat.toFixed(4)}, {currentCoordinates.lng.toFixed(4)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="cfu-promo-section mt-4">
                  <div className="input-group">
                    <input
                      type="text"
                      placeholder="Promo code..."
                      className="form-control cfu-promo-input bg-transparent text-white border-secondary"
                    />
                    <button className="btn btn-outline-gold px-3">Apply</button>
                  </div>
                </div>

                <button
                  className="btn btn-gold w-100 py-3 mt-4 text-uppercase font-weight-bold shadow-lg"
                  onClick={handleProceedToCheckout}
                >
                  Proceed to Checkout <i className="bi bi-arrow-right ms-2" />
                </button>

                <div className="cfu-trust-badges mt-4">
                  <div className="trust-badge-item">
                    <i className="bi bi-shield-check text-gold me-2" />
                    <span>Secure Checkout</span>
                  </div>
                  <div className="trust-badge-item">
                    <i className="bi bi-truck text-gold me-2" />
                    <span>30 Mins Hot Delivery</span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>

      <div className="voice-agent-widget">
        <button
          type="button"
          className={`voice-agent-button ${isVoiceRecording ? 'recording' : ''}`}
          onClick={handleVoiceAgentClick}
          aria-live="polite"
        >
          <i className={`bi ${isVoiceRecording ? 'bi-stop-circle-fill' : 'bi-mic-fill'}`} />
          <span>{isVoiceRecording ? 'Stop Recording' : 'Call AI Order Agent'}</span>
        </button>

        <div className="voice-agent-bubble">
          <div className="voice-agent-status">
            {isVoiceProcessing && <span className="voice-agent-pulse">Listening...</span>}
            {!isVoiceProcessing && isVoiceRecording && <span className="voice-agent-pulse">Recording…</span>}
            {!isVoiceRecording && !isVoiceProcessing && <span>Tap to order by voice</span>}
          </div>

          {voiceTranscript && (
            <div className="voice-agent-text-block">
              <strong>Transcript:</strong>
              <p>{voiceTranscript}</p>
            </div>
          )}

          {voiceAgentText && (
            <div className="voice-agent-text-block">
              <strong>Agent:</strong>
              <p>{voiceAgentText}</p>
            </div>
          )}

          {voiceError && (
            <div className="voice-agent-error">
              <i className="bi bi-exclamation-triangle-fill" /> {voiceError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CartForUser;