import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSubmitted(true);
    setIsSubmitting(false);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-stone-900 mb-4">Kontakta Oss</h1>
        <p className="text-stone-600 max-w-2xl mx-auto">
          Vi hjälper dig gärna med frågor om våra produkter, beställningar eller annat. 
          Hör av dig så återkommer vi så snart som möjligt.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Information */}
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-stone-900 mb-6">Kontaktinformation</h2>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-amber-100 p-3 rounded-lg">
                  <Mail className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">E-post</h3>
                  <p className="text-stone-600">info@smyckesbutik.se</p>
                  <p className="text-sm text-stone-500">Vi svarar inom 24 timmar</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-green-100 p-3 rounded-lg">
                  <Phone className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">Telefon</h3>
                  <p className="text-stone-600">+46 123 456 789</p>
                  <p className="text-sm text-stone-500">Mån-Fre 9:00-17:00</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">Adress</h3>
                  <p className="text-stone-600">Stockholm, Sverige</p>
                  <p className="text-sm text-stone-500">Endast online-butik</p>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div>
            <h2 className="text-2xl font-bold text-stone-900 mb-6">Vanliga Frågor</h2>
            <div className="space-y-4">
              <details className="bg-stone-50 rounded-lg p-4">
                <summary className="font-semibold text-stone-900 cursor-pointer">
                  Hur lång tid tar leveransen?
                </summary>
                <p className="text-stone-600 mt-2">
                  Vi levererar normalt inom 1-3 arbetsdagar med PostNord. 
                  Du får spårningsinformation via e-post när paketet skickas.
                </p>
              </details>

              <details className="bg-stone-50 rounded-lg p-4">
                <summary className="font-semibold text-stone-900 cursor-pointer">
                  Kan jag returnera min beställning?
                </summary>
                <p className="text-stone-600 mt-2">
                  Ja, du har 30 dagars returrätt på alla produkter. 
                  Smyckena ska vara i originalskick och förpackning.
                </p>
              </details>

              <details className="bg-stone-50 rounded-lg p-4">
                <summary className="font-semibold text-stone-900 cursor-pointer">
                  Är smyckena äkta?
                </summary>
                <p className="text-stone-600 mt-2">
                  Alla våra smycken kommer med äkthetscertifikat och vi arbetar 
                  endast med pålitliga leverantörer.
                </p>
              </details>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8">
          <h2 className="text-2xl font-bold text-stone-900 mb-6">Skicka Meddelande</h2>
          
          {isSubmitted ? (
            <div className="text-center py-8">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-stone-900 mb-2">Tack för ditt meddelande!</h3>
              <p className="text-stone-600">Vi återkommer till dig så snart som möjligt.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-stone-900 mb-2">
                  Namn *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-stone-900 mb-2">
                  E-post *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-stone-900 mb-2">
                  Ämne *
                </label>
                <select
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                >
                  <option value="">Välj ämne</option>
                  <option value="product">Produktfråga</option>
                  <option value="order">Beställningsfråga</option>
                  <option value="return">Retur/Reklamation</option>
                  <option value="other">Övrigt</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-stone-900 mb-2">
                  Meddelande *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all resize-none"
                  placeholder="Beskriv ditt ärende..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-stone-900 text-white py-3 px-6 rounded-lg hover:bg-stone-800 transition-all duration-200 flex items-center justify-center gap-2 font-medium focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Skickar...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Skicka Meddelande
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}