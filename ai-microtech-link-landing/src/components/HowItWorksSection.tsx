import React from 'react';
import { MessageSquare, Brain, Globe, TrendingUp } from 'lucide-react';

const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      icon: MessageSquare,
      title: "Describe Business Goal",
      description: "Tell us about your business, target audience, and what you want to achieve.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Brain,
      title: "AI Strategy Generation",
      description: "Our strategy-aware AI analyzes your goals and creates a conversion-focused site structure.",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Globe,
      title: "Build & Customize",
      description: "Review the AI-generated strategy, customize as needed, and watch your site come to life.",
      color: "from-indigo-500 to-purple-500"
    },
    {
      icon: TrendingUp,
      title: "Publish & Grow",
      description: "Launch your SEO-optimized website and start driving real business results.",
      color: "from-emerald-500 to-teal-500"
    }
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-h1 font-bold mb-4">
            How It <span className="text-primary-main">Works</span>
          </h2>
          <p className="text-body-lg text-text-secondary max-w-3xl mx-auto">
            From idea to high-converting website in minutes. No technical skills required.
          </p>
        </div>
        
        {/* Process Flow Diagram */}
        <div className="mb-16">
          <img
            src="/images/process_flow_diagram.svg"
            alt="AI Microtech Link Process Flow"
            className="w-full max-w-4xl mx-auto rounded-lg"
          />
        </div>
        
        {/* Step by Step */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-primary-main to-transparent z-0"></div>
              )}
              
              <div className="relative bg-bg-surface rounded-lg p-6 border border-semantic-border hover:border-primary-main/30 transition-all duration-300 hover:transform hover:-translate-y-2 z-10">
                <div className="flex flex-col items-center text-center space-y-4">
                  {/* Step Number */}
                  <div className="text-2xl font-bold text-primary-main">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  
                  {/* Icon */}
                  <div className={`p-3 rounded-lg bg-gradient-to-r ${step.color}`}>
                    <step.icon size={24} className="text-white" />
                  </div>
                  
                  {/* Title */}
                  <h3 className="text-h3 font-semibold text-text-primary">
                    {step.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* CTA */}
        <div className="text-center mt-16">
          <button
            onClick={() => {
              // Enhanced tracking for try it yourself CTA
              if (typeof gtag !== 'undefined') {
                gtag('event', 'cta_click', {
                  event_category: 'Conversion',
                  event_label: 'Try It Yourself - Free',
                  plan_type: 'explorer',
                  button_location: 'how-it-works'
                });
              }
              window.open('https://lwjiqbfjug64.space.minimax.io', '_blank');
            }}
            data-plan="explorer"
            className="bg-primary-main hover:bg-primary-hover text-text-primary font-semibold px-8 py-4 rounded-md transition-all duration-200 hover:scale-105 shadow-glow"
          >
            Try It Yourself - Free
          </button>
          <p className="text-text-secondary text-sm mt-2">
            No credit card required • Generate your first site in minutes
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;