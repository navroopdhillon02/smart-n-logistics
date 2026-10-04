'use client';

import { useState } from 'react';
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import AnimatedSection from '../../components/AnimatedSection';

type IconProps = { className?: string };

const IconMapPin = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconBuilding = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="4" y="2" width="16" height="20" rx="1" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
  </svg>
);

const IconPhone = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconMail = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const IconIdCard = ({ className = 'w-6 h-6' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <circle cx="8" cy="12" r="2" />
    <path d="M14 10h5M14 14h4" />
  </svg>
);

const IconCheckCircle = ({ className = 'w-5 h-5' }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    serviceType: '',
    message: ''
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        setSuccess(true);
        setFormData({ fullName: '', email: '', phone: '', company: '', serviceType: '', message: '' });
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      {/* Header — navy hero with route-line motif, matching the rest of the site */}
      <section className="relative bg-slate-950 overflow-hidden py-20">
        <svg
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none hidden lg:block"
          viewBox="0 0 1440 400"
          preserveAspectRatio="none"
        >
          <path
            d="M-40 300 C 260 220, 480 380, 760 260 S 1240 80, 1500 140"
            stroke="#fbbf24"
            strokeWidth="2"
            fill="none"
            strokeDasharray="1 16"
            strokeLinecap="round"
          />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AnimatedSection direction="none">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.25em] text-amber-400 mb-4">
              Get In Touch
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Contact Smart N Logistics Service
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              Contact our Pune-based logistics team for freight quotes, partnerships,
              and transportation inquiries across India.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-stone-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

            {/* Left: Contact Info */}
            <AnimatedSection direction="left">
              <h2 className="text-4xl font-bold text-slate-900 mb-6">Get in Touch</h2>
              <p className="text-slate-600 mb-12 text-lg leading-relaxed">
                Have a question or need a custom quote? Fill out the form or reach us directly via phone or email.
              </p>

              <div className="space-y-8">

                {/* Registered Office */}
                <div className="flex gap-4">
                  <div className="text-amber-600 flex-shrink-0">
                    <IconMapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">Registered Office</h3>
                    <p className="text-slate-600">
                      Nirman Arcade, 17/1/1, Shop No. B-22,<br />
                      Pradhikaran, Nigdi, Pune – 411044
                    </p>
                  </div>
                </div>

                {/* Working Office */}
                <div className="flex gap-4">
                  <div className="text-amber-600 flex-shrink-0">
                    <IconBuilding className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">Working Office</h3>
                    <p className="text-slate-600">
                      Shop No-9, RTO Building, B-Wing,<br />
                      Purnanagar, Chinchwad, Pune – 411019
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex gap-4">
                  <div className="text-amber-600 flex-shrink-0">
                    <IconPhone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">Phone</h3>
                    <p className="text-slate-600">
                      <a href="tel:+917620541167" className="hover:text-amber-600">+91 7620541167</a>
                    </p>
                    <p className="text-slate-600">
                      <a href="tel:+919813284560" className="hover:text-amber-600">+91 9813284560</a>
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex gap-4">
                  <div className="text-amber-600 flex-shrink-0">
                    <IconMail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">Email</h3>
                    <p className="text-slate-600">
                      <a href="mailto:info@smartnlogisticsservice.com" className="hover:text-amber-600">
                        info@smartnlogisticsservice.com
                      </a>
                    </p>
                    <p className="text-slate-600">
                      <a href="mailto:smartnlogisticsservice@gmail.com" className="hover:text-amber-600">
                        smartnlogisticsservice@gmail.com
                      </a>
                    </p>
                  </div>
                </div>

                {/* GST / PAN */}
                <div className="flex gap-4">
                  <div className="text-amber-600 flex-shrink-0">
                    <IconIdCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">Registration</h3>
                    <p className="text-slate-600">PAN: AEHFS9597P</p>
                    <p className="text-slate-600">GSTIN: 27AEHFS9597P1ZO</p>
                  </div>
                </div>

              </div>
            </AnimatedSection>

            {/* Right: Contact Form */}
            <AnimatedSection direction="right" delay={120}>
              <div className="bg-white rounded-2xl shadow-lg p-10 border border-stone-200">
                <h2 className="text-3xl font-bold text-slate-900 mb-8">Request a Quote</h2>

                <form onSubmit={handleSubmit} className="space-y-5">

                  {/* Full Name & Email */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-900 mb-2">Full Name</label>
                      <input
                        type="text"
                        name="fullName"
                        autoComplete="off"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        autoComplete="off"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@company.com"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Phone Number</label>
                    <PhoneInput
                      country="in"
                      value={formData.phone}
                      onChange={(value) => setFormData(prev => ({ ...prev, phone: value }))}
                      inputProps={{ required: true, name: "phone", autoComplete: "off" }}
                      containerStyle={{ width: "100%" }}
                      inputStyle={{
                        width: "100%",
                        height: "48px",
                        paddingLeft: "52px",
                        borderRadius: "0.5rem",
                        border: "1px solid #d1d5db",
                        fontSize: "16px",
                        color: "#111827",
                      }}
                      buttonStyle={{
                        borderRadius: "0.5rem 0 0 0.5rem",
                        border: "1px solid #d1d5db",
                        backgroundColor: "#f9fafb",
                      }}
                    />
                    {(() => {
                      const digits = formData.phone.replace(/\D/g, "");
                      const national = digits.length - 2;
                      return national > 0 && national !== 10 ? (
                        <p className="text-sm text-red-500 mt-1">Phone number must be exactly 10 digits</p>
                      ) : null;
                    })()}
                  </div>

                  {/* Company (optional) */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                      Company Name <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      name="company"
                      autoComplete="off"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="Your company name"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    />
                  </div>

                  {/* Service Type — updated to match actual services */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Service Type</label>
                    <select
                      name="serviceType"
                      value={formData.serviceType}
                      onChange={handleChange}
                      required
                      className="w-full h-12 px-4 rounded-lg border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="">Select a service</option>
                      <option value="Pan India Service">Pan India Service</option>
                      <option value="A2A Service">A2A (Anywhere to Anywhere) Service</option>
                      <option value="ODC Transportation">ODC (Over Dimensional Cargo) Transportation</option>
                      <option value="Full Truck Load (FTL)">Full Truck Load (FTL)</option>
                      <option value="Part Truck Load (PTL)">Part Truck Load (PTL)</option>
                      <option value="Container Transportation">Container Transportation</option>
                      <option value="Trailer Transportation">Trailer Transportation</option>
                      <option value="Project Cargo Handling">Project Cargo Handling</option>
                      <option value="Heavy Equipment Transportation">Heavy Equipment Transportation</option>
                      <option value="Value Added Services">Value Added Services</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Message / Details</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Please provide details about origin, destination, cargo type, weight, dimensions..."
                      required
                      rows={5}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-bold py-3 rounded-lg transition-colors duration-200 disabled:opacity-50 mt-2"
                  >
                    {loading ? 'Sending...' : 'Send Request'}
                  </button>

                  {success && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-green-700 text-sm">
                      <IconCheckCircle className="w-5 h-5 flex-shrink-0" />
                      <span>Quote request submitted successfully! Our team will contact you shortly.</span>
                    </div>
                  )}

                </form>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </main>
  );
}