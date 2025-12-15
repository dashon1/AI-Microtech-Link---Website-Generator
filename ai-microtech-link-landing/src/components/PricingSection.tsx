import React from 'react';
import { Check, Star, Zap } from 'lucide-react';

const PricingSection: React.FC = () => {
  const plans = [
    {
      name: "Explorer",
      price: "Free",
      period: "",
      description: "Perfect for trying out AI Microtech Link",
      features: [
        "1 AI-generated website draft",
        "Basic strategy consultation",
        "Mobile-responsive design",
        "Community support"
      ],
      limitations: [
        "Draft only (no publishing)",
        "AI Microtech Link branding",
        "Limited customization"
      ],
      cta: "Start Free",
      popular: false,
      color: "border-semantic-border"
    },
    {
      name: "Creator",
      price: "$20",
      period: "/month",
      description: "For small businesses ready to grow online",
      features: [
        "Unlimited AI-generated pages",
        "Custom domain support",
        "SEO optimization included",
        "Core Web Vitals monitoring",
        "Basic analytics",
        "Email support",
        "Code export capability"
      ],
      limitations: [],
      cta: "Start 14-Day Trial",
      popular: false,
      color: "border-primary-main"
    },
    {
      name: "Professional",
      price: "$50",
      period: "/month",
      description: "For agencies and growing businesses",
      features: [
        "Everything in Creator",
        "Advanced analytics & insights",
        "A/B testing capabilities",
        "Priority support",
        "White-label options",
        "Advanced integrations",
        "Unlimited AI credits",
        "Team collaboration tools"
      ],
      limitations: [],
      cta: "Start 14-Day Trial",
      popular: true,
      color: "border-primary-main"
    }
  ];

  const handleCTAClick = (planName: string) => {
    const plan = plans.find(p => p.name === planName);
    const price = plan?.price === 'Free' ? 0 : parseInt(plan?.price.replace('$', '') || '0');
    
    // Enhanced tracking for pricing CTAs
    if (typeof gtag !== 'undefined') {
      gtag('event', 'cta_click', {
        event_category: 'Conversion',
        event_label: `${planName} - ${plan?.price === 'Free' ? 'Free' : '$' + price}/month`,
        plan_type: planName.toLowerCase(),
        value: price,
        button_location: 'pricing'
      });
    }
    
    if (planName === 'Explorer') {
      window.open('https://lwjiqbfjug64.space.minimax.io', '_blank');
    } else {
      // For paid plans, would redirect to signup with plan selected
      window.open('https://lwjiqbfjug64.space.minimax.io?plan=' + planName.toLowerCase(), '_blank');
    }
  };

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-h1 font-bold mb-4">
            Simple, <span className="text-primary-main">Transparent</span> Pricing
          </h2>
          <p className="text-body-lg text-text-secondary max-w-3xl mx-auto">
            Choose the plan that fits your needs. Upgrade or downgrade anytime.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-bg-surface rounded-lg border-2 ${plan.color} p-8 ${
                plan.popular ? 'transform scale-105' : ''
              } transition-all duration-300 hover:transform hover:-translate-y-2`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary-main text-text-primary px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                    <Star size={14} />
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="space-y-6">
                {/* Plan Header */}
                <div className="text-center">
                  <h3 className="text-h3 font-semibold text-text-primary mb-2">
                    {plan.name}
                  </h3>
                  <div className="mb-2">
                    <span className="text-4xl font-bold text-text-primary">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-text-secondary">
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm">
                    {plan.description}
                  </p>
                </div>
                
                {/* Features */}
                <div className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center gap-3">
                      <Check size={16} className="text-semantic-success flex-shrink-0" />
                      <span className="text-text-secondary text-sm">
                        {feature}
                      </span>
                    </div>
                  ))}
                  
                  {plan.limitations.map((limitation, limitIndex) => (
                    <div key={limitIndex} className="flex items-center gap-3">
                      <div className="w-4 h-4 border border-text-secondary/30 rounded-full flex-shrink-0"></div>
                      <span className="text-text-secondary/60 text-sm">
                        {limitation}
                      </span>
                    </div>
                  ))}
                </div>
                
                {/* CTA */}
                <button
                  onClick={() => handleCTAClick(plan.name)}
                  data-plan={plan.name.toLowerCase()}
                  className={`w-full py-3 px-6 rounded-md font-semibold transition-all duration-200 ${
                    plan.popular
                      ? 'bg-primary-main hover:bg-primary-hover text-text-primary shadow-glow'
                      : plan.name === 'Explorer'
                      ? 'border border-primary-main text-primary-main hover:bg-primary-main/10'
                      : 'border border-semantic-border text-text-primary hover:bg-bg-surface-hover'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {/* FAQ Link */}
        <div className="text-center mt-12">
          <p className="text-text-secondary">
            Have questions about pricing?{' '}
            <button
              onClick={() => {
                const element = document.getElementById('faq');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="text-primary-main hover:text-primary-hover underline"
            >
              Check our FAQ
            </button>
          </p>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;