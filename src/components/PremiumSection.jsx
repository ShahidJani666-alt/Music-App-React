import { useState, useEffect } from "react";
import gsap from "gsap";

const ADS_LEFT = [
  {
    id: 1,
    emoji: "🎧",
    title: "Premium Sound",
    desc: "Crystal-clear Hi-Fi audio",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=600&fit=crop",
  },
  {
    id: 2,
    emoji: "📱",
    title: "Offline Mode",
    desc: "Download & listen anywhere",
    image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=600&fit=crop",
  },
  {
    id: 3,
    emoji: "🚀",
    title: "Fast Streaming",
    desc: "Lightning-quick buffering",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=600&fit=crop",
  },
];

const ADS_RIGHT = [
  {
    id: 1,
    emoji: "🎵",
    title: "Unlimited Skips",
    desc: "Skip any song, anytime",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=600&fit=crop",
  },
  {
    id: 2,
    emoji: "🌟",
    title: "VIP Access",
    desc: "Early artist releases",
    image: "https://images.unsplash.com/photo-1523821741446-edb429493601?w=400&h=600&fit=crop",
  },
  {
    id: 3,
    emoji: "👥",
    title: "Family Plan",
    desc: "Share with 5 members",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=600&fit=crop",
  },
];

function AdCarousel({ ads, side }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ads.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [ads.length]);

  const current = ads[currentIndex];

  return (
    <div className={`premium-ad-carousel ${side}`}>
      <img
        src={current.image}
        alt={current.title}
        className="ad-carousel-image"
      />
      <div className="ad-carousel-overlay" />
      <div className="ad-carousel-content">
        <div className="ad-carousel-emoji">{current.emoji}</div>
        <h3>{current.title}</h3>
        <p>{current.desc}</p>
        <button className="ad-cta">Upgrade Now</button>
      </div>

      {/* Carousel Controls */}
      <button
        className="ad-carousel-arrow ad-arrow-prev"
        onClick={() =>
          setCurrentIndex((prev) => (prev - 1 + ads.length) % ads.length)
        }
      >
        ❮
      </button>
      <button
        className="ad-carousel-arrow ad-arrow-next"
        onClick={() => setCurrentIndex((prev) => (prev + 1) % ads.length)}
      >
        ❯
      </button>

      {/* Carousel Dots */}
      <div className="ad-carousel-dots">
        {ads.map((_, idx) => (
          <div
            key={idx}
            className={`ad-carousel-dot ${idx === currentIndex ? "active" : ""}`}
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>
    </div>
  );
}

export default function PremiumSection({ visible }) {
  const [referralMsg, setReferralMsg] = useState("");
  const [copyLabel, setCopyLabel] = useState("Copy");
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [contactMsg, setContactMsg] = useState("");
  const hiddenClass = visible ? "" : "hidden";

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (
      contactForm.name &&
      contactForm.email &&
      contactForm.subject &&
      contactForm.message
    ) {
      setContactMsg(
        "✅ Thank you! Your message has been received. We'll reply soon."
      );
      setContactForm({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setContactMsg(""), 4000);
    } else {
      setContactMsg("❌ Please fill in all fields.");
      setTimeout(() => setContactMsg(""), 3000);
    }
  };

  return (
    <section
      id="premiumSection"
      className={`page premium-section ${hiddenClass}`}
    >
      <div className="premium-bg" />
      
      <div className="premium-layout">
        {/* Left Ad Carousel */}
        <aside className="premium-ad-sidebar premium-ad-left">
          <AdCarousel ads={ADS_LEFT} side="left" />
        </aside>

        {/* Center Content */}
        <div className="premium-content">
        <h1 className="premium-title">
          <i className="bx bxs-crown premium-crown" /> OniTune Premium
        </h1>
        <p className="premium-sub">Experience music without limits.</p>
        <div className="premium-plans">
          <div className="premium-card">
            <h2>Free Plan</h2>
            <p className="small">Ads · Online Only</p>
            <p className="price">₹0/mo</p>
            <button type="button" className="select-plan-btn ghost">
              Current Plan
            </button>
          </div>
          <div className="premium-card highlight">
            <h2>Premium</h2>
            <p className="small">No Ads · Offline · Hi-Fi Audio</p>
            <p className="price">₹99/mo</p>
            <button type="button" className="select-plan-btn">
              Upgrade
            </button>
          </div>
          <div className="premium-card">
            <h2>Family Pack</h2>
            <p className="small">Up to 5 Accounts</p>
            <p className="price">₹199/mo</p>
            <button type="button" className="select-plan-btn ghost">
              Choose
            </button>
          </div>
        </div>

        <section className="why-premium-box">
          <h2>Why OniTune Premium?</h2>
          <ul className="premium-benefits-list">
            <li>
              ⚡ <b>256–320kbps Hi-Fi Audio</b> — studio-quality sound
            </li>
            <li>🚫 <b>No Ads Forever</b> — no interruptions </li>
            <li>
              🎧 <b>Early Access Songs</b> — get new releases first
            </li>
            <li>
              🧠 <b>Smart Recommender</b> — AI picks songs based on your mood
            </li>
            <li>
              🎵 <b>Exclusive Playlists</b> — curated by music experts
            </li>
            <li>
              🎸 <b>VIP Artist Access</b> — live AMA sessions (coming soon)
            </li>
          </ul>
        </section>

        <div className="referral-box">
          <h3>🎁 Have a Referral Code?</h3>
          <p>Enter your friend’s code & unlock special rewards.</p>
          <div className="referral-input-row">
            <input
              type="text"
              id="referralInput"
              placeholder="Enter referral code"
            />
            <button
              type="button"
              id="applyReferralBtn"
              onClick={() =>
                setReferralMsg("Thanks — referral applied (demo).")
              }
            >
              Apply
            </button>
          </div>
          <p id="referralMsg" className="referral-msg">
            {referralMsg}
          </p>
        </div>

        <section className="referral-box">
          <h2>🎉 Refer & Earn</h2>
          <p>
            Invite friends & earn <b>7 days of Premium FREE</b> for each
            friend who joins!
          </p>
          <div className="referral-code-box">
            <span id="userReferralCode">ONI-8472</span>
            <button
              type="button"
              id="copyReferralBtn"
              className="copy-btn"
              onClick={() => {
                void navigator.clipboard?.writeText("ONI-8472");
                setCopyLabel("✔ Copied!");
                try {
                  gsap.to(".referral-code-box", {
                    boxShadow: "0 0 20px #ffd700",
                    duration: 0.4,
                    yoyo: true,
                    repeat: 1,
                  });
                } catch {
                  /* ignore */
                }
                setTimeout(() => setCopyLabel("Copy"), 1400);
              }}
            >
              {copyLabel}
            </button>
          </div>
          <small className="mini-note">
            Your code is unique. Share it with friends!
          </small>
        </section>

        <div className="premium-features">
          <h3 className="feat-title">
            <i className="bx bx-music" /> What You Get
          </h3>
          <div className="feat-row">
            <span>Ad-Free Music</span>
            <span>✔</span>
          </div>
          <div className="feat-row">
            <span>Offline Listening</span>
            <span>✔</span>
          </div>
          <div className="feat-row">
            <span>High-Fidelity Audio</span>
            <span>✔</span>
          </div>
          <div className="feat-row">
            <span>Unlimited Skips</span>
            <span>✔</span>
          </div>
          <div className="feat-row">
            <span>5 Family Members (Family Pack)</span>
            <span>✔</span>
          </div>
        </div>

        <button
          type="button"
          className="buy-premium-btn"
          onClick={() =>
            window.alert(
              "🎉 Premium purchased! (mock)\nEnjoy ad-free high-quality music."
            )
          }
        >
          <i className="bx bx-lock-open" /> Unlock Premium
        </button>

        {/* Contact Section */}
        <section className="contact-section premium-contact">
          {/* Contact Header */}
          <div className="contact-header">
            <div className="contact-icon">📞</div>
            <div className="contact-title-group">
              <h2>Connect With Us</h2>
              <p>Choose your preferred way to reach out</p>
            </div>
          </div>

          {/* Contact Methods Cards */}
          <div className="contact-methods">
            <div className="contact-method-card email-card">
              <div className="method-icon">✉️</div>
              <h3>Send us an Email</h3>
              <p>support@onitune.com</p>
              <p className="method-desc">Contact our support team</p>
              <button 
                className="method-btn"
                onClick={() => window.location.href = "mailto:indtroshan786@gmail.com"}
              >
                <i className="bx bx-envelope" /> Send Email
              </button>
            </div>

            <div className="contact-method-card phone-card">
              <div className="method-icon">📱</div>
              <h3>Call Us</h3>
              <p>+91 7207337367</p>
              <p className="method-desc">Mon-Fri, 9AM-6PM IST</p>
              <button 
                className="method-btn"
                onClick={() => window.location.href = "tel:+919876543210"}
              >
                <i className="bx bx-phone" /> Call Now
              </button>
            </div>

            <div className="contact-method-card chat-card">
              <div className="method-icon">💬</div>
              <h3>Chat With Us</h3>
              <p>Live Chat Support</p>
              <p className="method-desc">Real-time support available</p>
              <button 
                className="method-btn"
                onClick={() => window.alert("💬 Chat window opening... (demo)")}
              >
                <i className="bx bx-chat" /> Start Chat
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="contact-divider">OR</div>

          {/* Contact Form - Details Filling */}
          <div className="form-section-header">
            <h3>Fill in Your Details</h3>
            <p>We'll get back to you shortly</p>
          </div>

          <form className="contact-form premium-contact-form" onSubmit={handleContactSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <i className="bx bxs-user" /> Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={contactForm.name}
                  onChange={handleContactChange}
                  className="form-input premium-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <i className="bx bxs-envelope" /> Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={contactForm.email}
                  onChange={handleContactChange}
                  className="form-input premium-input"
                  required
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                <i className="bx bxs-book" /> Subject
              </label>
              <select
                name="subject"
                value={contactForm.subject}
                onChange={handleContactChange}
                className="form-input premium-input"
                required
              >
                <option value="">Select a subject...</option>
                <option value="bug_report">🐛 Bug Report</option>
                <option value="feature_request">✨ Feature Request</option>
                <option value="feedback">💡 General Feedback</option>
                <option value="support">🆘 Support</option>
                <option value="partnership">🤝 Partnership</option>
                <option value="other">📬 Other</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                <i className="bx bxs-message-square" /> Message
              </label>
              <textarea
                name="message"
                placeholder="Tell us what's on your mind... (minimum 10 characters)"
                rows="6"
                value={contactForm.message}
                onChange={handleContactChange}
                className="form-input premium-input form-textarea"
                required
                minLength="10"
              />
              <small className="char-count">
                {contactForm.message.length} characters
              </small>
            </div>

            <div className="form-actions">
              <button type="submit" className="form-submit premium-submit">
                <i className="bx bx-send" /> Send Message
                <span className="submit-shimmer" />
              </button>
              <button
                type="reset"
                className="form-reset"
                onClick={() => {
                  setContactForm({ name: "", email: "", subject: "", message: "" });
                  setContactMsg("");
                }}
              >
                <i className="bx bx-refresh" /> Clear
              </button>
            </div>

            {contactMsg && (
              <div className={`contact-msg premium-msg ${contactMsg.startsWith("✅") ? "success" : "error"}`}>
                <i className={`bx ${contactMsg.startsWith("✅") ? "bxs-check-circle" : "bxs-x-circle"}`} />
                <span>{contactMsg}</span>
              </div>
            )}
          </form>

          {/* Profile Links Section */}
          <div className="profile-links-section">
            <h3>Follow Us on Social</h3>
            <div className="profile-links-container">
              <a href="https://x.com/Shahid_Jani06" target="_blank" rel="noopener noreferrer" className="profile-link-card">
                <i className="bx bxl-twitter" />
                <span>Twitter</span>
              </a>
              <a href="https://www.instagram.com/roshan_720733?igsh=dWNkYzk2OWxkeDNi" target="_blank" rel="noopener noreferrer" className="profile-link-card">
                <i className="bx bxl-instagram" />
                <span>Instagram</span>
              </a>
              <a href="https://www.facebook.com/profile.php?id=61582501011545" target="_blank" rel="noopener noreferrer" className="profile-link-card">
                <i className="bx bxl-facebook" />
                <span>Facebook</span>
              </a>
              <a href="https://www.linkedin.com/in/shahid-jani-shaik-6196b52b8?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" target="_blank" rel="noopener noreferrer" className="profile-link-card">
                <i className="bx bxl-linkedin" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        </section>
        </div>
        
        {/* Right Ad Carousel */}
        <aside className="premium-ad-sidebar premium-ad-right">
          <AdCarousel ads={ADS_RIGHT} side="right" />
        </aside>
      </div>
    </section>
  );
}
