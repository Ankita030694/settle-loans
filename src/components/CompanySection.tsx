import Link from 'next/link';
import Image from 'next/image';

export default function CompanySection() {
  return (
    <section className="mt-8 mb-8 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm max-w-3xl mx-auto">
      {/* Top Information Section */}
      <div className="p-5 md:p-6 pb-2">
        {/* Company Logo */}
        <div className="mb-4 flex justify-center md:justify-start">
          <Image 
            src="/logo/logo.svg" 
            alt="SettleLoans" 
            width={140} 
            height={40} 
            className="h-9 w-auto"
          />
        </div>

        {/* Company Description */}
        <p className="text-slate-600 leading-relaxed text-sm mb-2 text-center md:text-left">
          SettleLoans is a loan settlement service based in Gurugram. We negotiate with banks and NBFCs on behalf of borrowers who can no longer keep up with personal loan and credit card repayments. Outcomes depend on the lender, the account and your circumstances, and our fee is explained before any work starts.
        </p>
      </div>

      {/* Bottom Solutions Section */}
      <div className="bg-slate-50 p-5 md:p-6 border-t border-slate-100">
        <div className="text-lg font-bold text-[#1F5EFF] mb-4">Our Solutions:</div>
        
        {/* Solutions Grid */}
        <div className="flex flex-col gap-3">
          {/* Top Row */}
          <div className="flex flex-col md:flex-row gap-3">
            <Link 
              href="/services/personal-loan-settlement" 
              className="flex-1 flex items-center justify-center text-center p-3 rounded-lg border border-[#1F5EFF] text-[#1F5EFF] hover:bg-[#1F5EFF] hover:text-white transition-all duration-200 font-semibold text-sm bg-white"
            >
              Settle your loans
            </Link>
            <Link 
              href="/faqs/how-to-negotiate-personal-loan-settlement" 
              className="flex-1 flex items-center justify-center text-center p-3 rounded-lg border border-[#1F5EFF] text-[#1F5EFF] hover:bg-[#1F5EFF] hover:text-white transition-all duration-200 font-semibold text-sm bg-white"
            >
              Reduce your EMIs
            </Link>
            <Link 
              href="/personal-loan-debt-settlement" 
              className="flex-1 flex items-center justify-center text-center p-3 rounded-lg border border-[#1F5EFF] text-[#1F5EFF] hover:bg-[#1F5EFF] hover:text-white transition-all duration-200 font-semibold text-sm bg-white"
            >
              Eliminate your loans
            </Link>
          </div>
          
          {/* Bottom Row */}
          <div className="flex flex-col md:flex-row gap-3">
            <Link 
              href="/how-to-stop-loan-recovery-harassment" 
              className="flex-1 flex items-center justify-center text-center p-3 rounded-lg border border-[#1F5EFF] text-[#1F5EFF] hover:bg-[#1F5EFF] hover:text-white transition-all duration-200 font-semibold text-sm bg-white"
            >
              Support against Harassment
            </Link>
            <Link 
              href="/personal-loan-settlement-cibil-impact" 
              className="flex-1 flex items-center justify-center text-center p-3 rounded-lg border border-[#1F5EFF] text-[#1F5EFF] hover:bg-[#1F5EFF] hover:text-white transition-all duration-200 font-semibold text-sm bg-white"
            >
              Improve your Credit Score
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
