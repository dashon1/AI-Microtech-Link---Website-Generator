import React from 'react';
import { AlertTriangle, TrendingDown, Lock } from 'lucide-react';

const ProblemSection: React.FC = () => {
  const problems = [
    {
      icon: AlertTriangle,
      title: "Strategy-Aware vs Generic",
      description: "Most AI builders create beautiful but strategically shallow websites that don't convert visitors into customers.",
      stat: "85% of small business websites fail to generate leads"
    },
    {
      icon: TrendingDown,
      title: "Guaranteed SEO Performance",
      description: "Poor Core Web Vitals and missing structured data hurt search rankings from day one.",
      stat: "Google penalizes 70% of new websites for poor performance"
    },
    {
      icon: Lock,
      title: "User Control & No Lock-in",
      description: "Black-box AI solutions trap users with no way to export their work or modify the underlying code.",
      stat: "37% of organizations avoid AI tools due to vendor lock-in fears"
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-h1 font-bold mb-4">
            Why Most Website Builders <span className="text-primary-main">Fail</span>
          </h2>
          <p className="text-body-lg text-text-secondary max-w-3xl mx-auto">
            The AI website builder market is crowded, but significant gaps remain. 
            Here's why existing solutions fall short for growing businesses.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem, index) => (
            <div
              key={index}
              className="bg-bg-surface hover:bg-bg-surface-hover p-8 rounded-lg border border-semantic-border hover:border-primary-main/30 transition-all duration-300 hover:transform hover:-translate-y-2"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary-main/10 rounded-lg">
                  <problem.icon size={24} className="text-primary-main" />
                </div>
                <h3 className="text-h3 font-semibold text-text-primary">
                  {problem.title}
                </h3>
              </div>
              
              <p className="text-text-secondary mb-4 leading-relaxed">
                {problem.description}
              </p>
              
              <div className="text-sm text-semantic-error font-medium">
                {problem.stat}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;