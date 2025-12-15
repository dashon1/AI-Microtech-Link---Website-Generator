import React from 'react';
import { ArrowRight, Sparkles, Clock, Shield, Zap } from 'lucide-react';

const FinalCTASection: React.FC = () => {
  const benefits = [
    {
      icon: Clock,
      text: "Generate your site in minutes"
    },
    {
      icon: Shield,
      text: "No vendor lock-in, export anytime"
    },
    {
      icon: Zap,
      text: "Guaranteed SEO performance"
    }
  ];

  const handleGetStarted = () => {
    // Enhanced tracking for final CTA
    if (typeof gtag !== 'undefined') {
      gtag('event', 'cta_click', {
        event_category: 'Conversion',
        event_label: 'Start Building Now',
        plan_type: 'explorer',
        button_location: 'final-cta'
      });
    }
    window.open('https://lwjiqbfjug64.space.minimax.io', '_blank');
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <div className="space-y-8">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="p-4 bg-primary-main/10 rounded-full">
              <Sparkles size={32} className="text-primary-main" />
            </div>
          </div>
          
          {/* Headline */}
          <h2 className="text-h1 font-bold">
            Ready to build a website that{' '}
            <span className="text-primary-main">actually works</span>?
          </h2>
          
          {/* Subtext */}
          <p className="text-body-lg text-text-secondary max-w-2xl mx-auto">
            Join thousands of businesses generating more leads and growing faster with AI Microtech Link. 
            Start your free trial today - no credit card required.
          </p>
          
          {/* Benefits */}
          <div className="flex flex-wrap justify-center gap-6 text-text-secondary">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2">
                <benefit.icon size={16} className="text-semantic-success" />
                <span className="text-sm">{benefit.text}</span>
              </div>
            ))}
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={handleGetStarted}
              data-plan="explorer"
              className="group bg-primary-main hover:bg-primary-hover text-text-primary font-semibold px-8 py-4 rounded-md transition-all duration-200 hover:scale-105 shadow-glow flex items-center gap-2"
            >
              Start Building Now
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-200" />
            </button>
            
            <div className="text-text-secondary text-sm">
              14-day free trial • No credit card required
            </div>
          </div>
          
          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center gap-8 text-text-secondary text-sm pt-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
              10,000+ websites generated
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
              95% average Core Web Vitals score
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
              24/7 customer support
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;