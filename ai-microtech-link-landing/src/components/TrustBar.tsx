import React from 'react';

const TrustBar: React.FC = () => {
  return (
    <section className="py-12 border-y border-semantic-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <p className="text-text-secondary text-sm uppercase tracking-wide">
            Powering the next generation of business websites
          </p>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-8 opacity-60">
          <div className="text-text-secondary font-semibold">Microsoft</div>
          <div className="text-text-secondary font-semibold">Google</div>
          <div className="text-text-secondary font-semibold">Amazon</div>
          <div className="text-text-secondary font-semibold">Shopify</div>
          <div className="text-text-secondary font-semibold">Stripe</div>
          <div className="text-text-secondary font-semibold">Vercel</div>
        </div>
        
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-2xl font-bold text-text-primary">$31.5B</div>
            <div className="text-text-secondary text-sm">Market size by 2033</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-text-primary">25.8%</div>
            <div className="text-text-secondary text-sm">Annual growth rate</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-text-primary">63%</div>
            <div className="text-text-secondary text-sm">SMEs in the market</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustBar;