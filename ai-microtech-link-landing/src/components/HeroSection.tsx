import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

const HeroSection: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    // Enhanced tracking for hero CTA
    if (typeof gtag !== 'undefined') {
      gtag('event', 'cta_click', {
        event_category: 'Conversion',
        event_label: 'Generate Your Site for Free',
        plan_type: 'explorer',
        button_location: 'hero'
      });
    }
    window.open('https://lwjiqbfjug64.space.minimax.io', '_blank');
  };

  const handleWatchDemo = () => {
    // Scroll to demo section or open modal
    const element = document.getElementById('how-it-works');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className={`space-y-8 ${isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
            <div className="inline-flex items-center gap-2 bg-primary-main/10 text-primary-main px-4 py-2 rounded-full text-sm font-medium">
              <Sparkles size={16} />
              Strategy-Aware AI Website Builder
            </div>
            
            <h1 className="text-hero lg:text-6xl font-bold leading-tight">
              Generate Professional Websites in{' '}
              <span className="text-primary-main">Minutes</span> with AI That
              <span className="text-primary-main"> Understands</span> Your Business
            </h1>
            
            <p className="text-body-lg text-text-secondary max-w-2xl">
              Go beyond generic templates. Our strategy-aware AI guides you to 
              SEO-optimized, high-converting sites that drive real business results.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleGetStarted}
                data-plan="explorer"
                className="group bg-primary-main hover:bg-primary-hover text-text-primary font-semibold px-8 py-4 rounded-md transition-all duration-200 hover:scale-105 shadow-glow flex items-center justify-center gap-2"
              >
                Generate Your Site for Free
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-200" />
              </button>
              
              <button
                onClick={handleWatchDemo}
                className="border border-semantic-border text-text-primary font-semibold px-8 py-4 rounded-md hover:bg-bg-surface transition-all duration-200"
              >
                Watch Demo
              </button>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-text-secondary">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
                No credit card required
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
                Export your code anytime
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
                Guaranteed SEO performance
              </div>
            </div>
          </div>
          
          {/* Right Column - Dashboard Preview */}
          <div className={`relative ${isVisible ? 'animate-scale-in' : 'opacity-0'}`}>
            <div className="relative">
              <img
                src="/images/hero_dashboard_preview.png"
                alt="AI Microtech Link Dashboard Preview"
                className="w-full rounded-lg shadow-elevator"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-page/20 to-transparent rounded-lg"></div>
            </div>
            
            {/* Floating Stats */}
            <div className="absolute -bottom-6 -left-6 bg-bg-surface rounded-lg p-4 shadow-card">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-semantic-success rounded-full animate-pulse"></div>
                <div>
                  <div className="text-text-primary font-semibold">Core Web Vitals</div>
                  <div className="text-semantic-success text-sm">95+ Score</div>
                </div>
              </div>
            </div>
            
            <div className="absolute -top-6 -right-6 bg-bg-surface rounded-lg p-4 shadow-card">
              <div className="text-text-primary font-semibold">Website Generated</div>
              <div className="text-text-secondary text-sm">In 3 minutes</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;