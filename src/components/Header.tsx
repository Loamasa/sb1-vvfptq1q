import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, Sparkles } from 'lucide-react';
import { useCart } from '../hooks/useCart';

interface HeaderProps {
  onSearchToggle?: () => void;
  onCartToggle?: () => void;
}

export function Header({ onSearchToggle, onCartToggle }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { items } = useCart();
  const location = useLocation();

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const navigation = [
    { name: 'Om Oss', href: '/about', current: location.pathname === '/about' },
    { name: 'Platser', href: '/locations', current: location.pathname === '/locations' },
    { name: 'Shop', href: '/shop', current: location.pathname === '/shop' },
    { name: 'Kontakt', href: '/contact', current: location.pathname === '/contact' },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-amber-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link 
              to="/" 
              className="flex items-center gap-2 text-2xl font-bold text-amber-900 hover:text-amber-700 transition-colors"
              aria-label="Smyckesbutik - Hem"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              Smyckesbutik
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 rounded-md ${
                    item.current 
                      ? 'text-amber-900 bg-amber-50' 
                      : 'text-amber-700 hover:text-amber-900'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onSearchToggle}
              className="text-amber-700 hover:text-amber-900 p-2 rounded-md hover:bg-amber-50 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
              aria-label="Sök produkter"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              onClick={onCartToggle}
              className="text-amber-700 hover:text-amber-900 p-2 rounded-md hover:bg-amber-50 transition-all relative focus:outline-none focus:ring-2 focus:ring-amber-500"
              aria-label={`Varukorg - ${cartItemCount} varor`}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-amber-700 hover:text-amber-900 p-2 rounded-md hover:bg-amber-50 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
              aria-label="Öppna meny"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-amber-200 py-4">
            <div className="flex flex-col space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`block px-3 py-2 text-base font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    item.current 
                      ? 'text-amber-900 bg-amber-100' 
                      : 'text-amber-700 hover:text-amber-900 hover:bg-amber-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}