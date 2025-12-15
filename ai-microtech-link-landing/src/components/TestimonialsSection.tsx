import React from 'react';
import { Star, Quote } from 'lucide-react';

const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Small Business Owner",
      company: "Chen Consulting",
      avatar: "/images/user_avatars/sme_owner.png",
      content: "AI Microtech Link saved me weeks of work. The AI actually understood my consulting business and created a site that brings in clients daily. My conversion rate increased by 40% in the first month.",
      rating: 5,
      highlight: "40% increase in conversions"
    },
    {
      name: "Marcus Rodriguez",
      role: "Entrepreneur",
      company: "TechStart Inc",
      avatar: "/images/user_avatars/entrepreneur.png",
      content: "I needed to validate my SaaS idea quickly. The AI generated a landing page that perfectly communicated my value proposition. The SEO optimization is incredible - we're ranking on page 1 already.",
      rating: 5,
      highlight: "Page 1 rankings in 30 days"
    },
    {
      name: "Emily Watson",
      role: "Freelance Designer",
      company: "Watson Creative",
      avatar: "/images/user_avatars/sme_owner.png",
      content: "As a designer, I was skeptical about AI building websites. But the strategy-aware approach and clean code export changed my mind. Now I can focus on strategy while AI handles the technical implementation.",
      rating: 5,
      highlight: "Clean code export saved time"
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-bg-surface/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-h1 font-bold mb-4">
            Trusted by <span className="text-primary-main">Thousands</span>
          </h2>
          <p className="text-body-lg text-text-secondary max-w-3xl mx-auto">
            See how businesses like yours are generating more leads and growing faster with AI Microtech Link.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-bg-surface rounded-lg p-6 border border-semantic-border hover:border-primary-main/30 transition-all duration-300 hover:transform hover:-translate-y-2"
            >
              {/* Quote Icon */}
              <div className="flex justify-between items-start mb-4">
                <Quote size={24} className="text-primary-main" />
                <div className="flex items-center gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={16} className="text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
              
              {/* Content */}
              <p className="text-text-secondary mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>
              
              {/* Highlight */}
              <div className="bg-primary-main/10 text-primary-main px-3 py-1 rounded-full text-sm font-medium mb-4 inline-block">
                {testimonial.highlight}
              </div>
              
              {/* Author */}
              <div className="flex items-center gap-3">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="text-text-primary font-semibold">
                    {testimonial.name}
                  </div>
                  <div className="text-text-secondary text-sm">
                    {testimonial.role} • {testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-primary-main">10,000+</div>
            <div className="text-text-secondary text-sm">Websites Generated</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary-main">95%</div>
            <div className="text-text-secondary text-sm">Core Web Vitals Score</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary-main">40%</div>
            <div className="text-text-secondary text-sm">Average Conversion Increase</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary-main">3 min</div>
            <div className="text-text-secondary text-sm">Average Build Time</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;