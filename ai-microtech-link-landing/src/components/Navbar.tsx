import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  const handleGetStarted = () => {
    // Enhanced tracking for navbar CTA
    if (typeof gtag !== 'undefined') {
      gtag('event', 'cta_click', {
        event_category: 'Conversion',
        event_label: 'Get Started Free',
        plan_type: 'explorer',
        button_location: 'navbar'
      });
    }
    window.open('https://lwjiqbfjug64.space.minimax.io', '_blank');
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-bg-page/90 backdrop-blur-md border-b border-semantic-border'
          : 'bg-transparent'
      }`}
      style={{ height: '80px' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <div className="flex-shrink-0">
            <h1 className="text-xl font-bold text-text-primary">
              AI Microtech Link
            </h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <button
                onClick={() => scrollToSection('features')}
                className="text-text-secondary hover:text-text-accent transition-colors duration-200"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-text-secondary hover:text-text-accent transition-colors duration-200"
              >
                How it Works
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-text-secondary hover:text-text-accent transition-colors duration-200"
              >
                Pricing
              </button>
              <button
                onClick={() => scrollToSection('faq')}
                className="text-text-secondary hover:text-text-accent transition-colors duration-200"
              >
                FAQ
              </button>
            </div>
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            <button
              onClick={handleGetStarted}
              data-plan="explorer"
              className="bg-primary-main hover:bg-primary-hover text-text-primary font-semibold px-6 h-12 rounded-md transition-all duration-200 hover:scale-105 shadow-glow"
            >
              Get Started Free
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-text-secondary hover:text-text-accent transition-colors duration-200"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-bg-surface border-t border-semantic-border">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <button
              onClick={() => scrollToSection('features')}
              className="block w-full text-left px-3 py-2 text-text-secondary hover:text-text-accent transition-colors duration-200"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left px-3 py-2 text-text-secondary hover:text-text-accent transition-colors duration-200"
            >
              How it Works
            </button>
            <button
              onClick={() => scrollToSection('pricing')}
              className="block w-full text-left px-3 py-2 text-text-secondary hover:text-text-accent transition-colors duration-200"
            >
              Pricing
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className="block w-full text-left px-3 py-2 text-text-secondary hover:text-text-accent transition-colors duration-200"
            >
              FAQ
            </button>
            <div className="pt-2">
              <button
                onClick={handleGetStarted}
                className="block w-full bg-primary-main hover:bg-primary-hover text-text-primary font-semibold px-6 h-12 rounded-md transition-all duration-200"
              >
                Get Started Free
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;