import React from 'react';
import { Brain, Zap, Code, Target } from 'lucide-react';

const SolutionSection: React.FC = () => {
  const features = [
    {
      icon: Brain,
      title: "Strategy First",
      description: "We don't just design; we structure your site for conversion. Our AI understands business goals and guides information architecture.",
      image: "/images/feature_strategy_ai.png",
      benefits: ["Business goal analysis", "Conversion-focused design", "Strategic content placement"]
    },
    {
      icon: Zap,
      title: "SEO Grade Performance",
      description: "Core Web Vitals green from day one. Guaranteed SEO optimization with structured data and performance monitoring.",
      image: "/images/feature_seo_score.png",
      benefits: ["95+ Core Web Vitals score", "Built-in structured data", "Mobile-first optimization"]
    },
    {
      icon: Code,
      title: "Export Clean Code",
      description: "Your data is yours. Export clean React/HTML anytime. No vendor lock-in, complete control over your website.",
      image: "/images/feature_code_export.png",
      benefits: ["Clean, semantic HTML", "React component export", "Full source code access"]
    },
    {
      icon: Target,
      title: "Easy Extensibility",
      description: "Professional-grade integrations without complexity. Visual interface for APIs, payments, and custom functionality.",
      image: "/images/feature_strategy_ai.png",
      benefits: ["Visual integration builder", "API management", "Payment gateway ready"]
    }
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-bg-surface/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-h1 font-bold mb-4">
            AI Microtech Link <span className="text-primary-main">Solves</span> Everything
          </h2>
          <p className="text-body-lg text-text-secondary max-w-3xl mx-auto">
            Built from the ground up to address the gaps in existing solutions. 
            Strategy-aware AI that delivers real business results.
          </p>
        </div>
        
        <div className="space-y-20">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`grid lg:grid-cols-2 gap-12 items-center ${
                index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''
              }`}
            >
              {/* Content */}
              <div className={`space-y-6 ${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-main/10 rounded-lg">
                    <feature.icon size={24} className="text-primary-main" />
                  </div>
                  <h3 className="text-h2 font-semibold text-text-primary">
                    {feature.title}
                  </h3>
                </div>
                
                <p className="text-body text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
                
                <ul className="space-y-2">
                  {feature.benefits.map((benefit, benefitIndex) => (
                    <li key={benefitIndex} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-semantic-success rounded-full"></div>
                      <span className="text-text-secondary">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Image */}
              <div className={`${index % 2 === 1 ? 'lg:col-start-1' : ''}`}>
                <div className="relative">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="w-full rounded-lg shadow-elevator"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-page/10 to-transparent rounded-lg"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;