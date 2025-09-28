import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-amber-50 to-orange-50 border-t border-amber-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold text-amber-900 mb-4">Smyckesbutik</h3>
            <p className="text-amber-700 mb-4 text-sm leading-relaxed">
              Vi specialiserar oss på handgjorda smycken av högsta kvalitet. 
              Varje smycke är noggrant utvalt för att ge dig den perfekta kombinationen av stil och hållbarhet.
            </p>
            
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-sm text-amber-700">
                <Mail className="h-4 w-4" />
                <a href="mailto:info@smyckesbutik.se" className="hover:text-amber-900 transition-colors">
                  info@smyckesbutik.se
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm text-amber-700">
                <Phone className="h-4 w-4" />
                <a href="tel:+46123456789" className="hover:text-amber-900 transition-colors">
                  +46 123 456 789
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm text-amber-700">
                <MapPin className="h-4 w-4" />
                <span>Stockholm, Sverige</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-amber-900 mb-4">Snabblänkar</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/shop" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Om Oss
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Kontakt
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="font-semibold text-amber-900 mb-4">Policys</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/policy/leverans-retur" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Leverans & Retur
                </Link>
              </li>
              <li>
                <Link to="/policy/villkor" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Allmänna Villkor
                </Link>
              </li>
              <li>
                <Link to="/policy/integritet" className="text-amber-700 hover:text-amber-900 transition-colors">
                  Integritetspolicy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-8 border-t border-amber-200">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-amber-700">
              © {new Date().getFullYear()} Smyckesbutik. Alla rättigheter förbehållna.
            </p>
            
            <div className="flex items-center gap-4 text-sm text-amber-700">
              <span>Säkra betalningar</span>
              <div className="flex items-center gap-2">
                <span className="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">VISA</span>
                <span className="bg-red-600 text-white px-2 py-1 rounded-full text-xs font-medium">MC</span>
                <span className="bg-gray-800 text-white px-2 py-1 rounded-full text-xs font-medium">Apple Pay</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}