import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "Can I export my website code?",
      answer: "Absolutely! Unlike other AI builders, we believe your data belongs to you. You can export clean, semantic HTML, React components, or static files anytime. No vendor lock-in, no hidden fees for exports."
    },
    {
      question: "Is the SEO optimization really guaranteed?",
      answer: "Yes! Our AI is trained specifically for SEO best practices. Every website we generate includes optimized meta tags, structured data, proper heading hierarchy, and fast-loading, mobile-first design. We guarantee Core Web Vitals scores of 90+."
    },
    {
      question: "Who owns the content I create?",
      answer: "You own 100% of your content. All text, images, and data you input or generate using our AI belongs to you. We don't claim any rights to your content and provide full data export capabilities."
    },
    {
      question: "How does the strategy-aware AI work?",
      answer: "Our AI doesn't just generate pretty layouts. It analyzes your business goals, target audience, and industry to create a conversion-focused website structure. This includes strategic placement of calls-to-action, content hierarchy, and user journey optimization."
    },
    {
      question: "What if I need help or get stuck?",
      answer: "We offer multiple support channels: comprehensive documentation, video tutorials, community forums, and email support. Professional plan users get priority support with faster response times."
    },
    {
      question: "Can I connect my existing tools and services?",
      answer: "Yes! Our visual integration builder allows you to connect payment processors, email marketing tools, analytics, and APIs without coding. Popular integrations include Stripe, Mailchimp, Google Analytics, and custom webhooks."
    },
    {
      question: "How long does it take to build a website?",
      answer: "Most websites are generated in 2-3 minutes. The AI creates a complete, SEO-optimized site based on your business description. Customization and content adjustments typically take 10-15 minutes."
    },
    {
      question: "Is there a free trial for paid plans?",
      answer: "Yes! We offer a 14-day free trial for Creator and Professional plans. No credit card required to start. You can explore all features and generate unlimited websites during the trial period."
    }
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
    
    // Enhanced FAQ tracking
    if (typeof gtag !== 'undefined') {
      gtag('event', 'faq_opened', {
        event_category: 'Engagement',
        event_label: faqs[index].question,
        faq_index: index
      });
    }
  };

  return (
    <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-bg-surface/30">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-h1 font-bold mb-4">
            Frequently Asked <span className="text-primary-main">Questions</span>
          </h2>
          <p className="text-body-lg text-text-secondary">
            Everything you need to know about AI Microtech Link.
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-bg-surface rounded-lg border border-semantic-border overflow-hidden"
            >
              <button
                onClick={() => toggleFAQ(index)}
                data-faq={faq.question}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-bg-surface-hover transition-colors duration-200"
              >
                <h3 className="text-h3 font-semibold text-text-primary">
                  {faq.question}
                </h3>
                {openIndex === index ? (
                  <ChevronUp size={20} className="text-primary-main" />
                ) : (
                  <ChevronDown size={20} className="text-text-secondary" />
                )}
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-4">
                  <div className="pt-2 border-t border-semantic-border">
                    <p className="text-text-secondary leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* Still have questions CTA */}
        <div className="text-center mt-16 p-8 bg-bg-surface rounded-lg border border-primary-main/30">
          <h3 className="text-h3 font-semibold text-text-primary mb-2">
            Still have questions?
          </h3>
          <p className="text-text-secondary mb-4">
            Our team is here to help you succeed. Get in touch and we'll answer any questions you have.
          </p>
          <button
            onClick={() => window.open('mailto:support@aimicrotechlink.com', '_blank')}
            className="bg-primary-main hover:bg-primary-hover text-text-primary font-semibold px-6 py-3 rounded-md transition-all duration-200 hover:scale-105"
          >
            Contact Support
          </button>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;