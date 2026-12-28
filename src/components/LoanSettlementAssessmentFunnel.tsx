"use client";

import React, { useState, useEffect } from 'react';
import { ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import {
  getFunnelStorageKey,
  loadFunnelDraft,
  saveFunnelDraft,
  clearFunnelDraft
} from '@/lib/lead-funnel-utils';
import HelpStarter from '@/components/help/HelpStarter';
import type { AmountBand, HelpAnswers, LoanKind } from '@/lib/help-request/options';

/*
 * Step 3 is the start of the help form (owner, 2026-12-28: every form starts a Get Help request).
 * The two answers tapped here are added to that request, so /get-help opens at the next question.
 */

interface LoanSettlementAssessmentFunnelProps {
  className?: string;
  variant?: 'full' | 'inline';
}

// Question 1 Options: Simple radio options strictly on loan settlement
const LOAN_TYPE_OPTIONS = [
  { id: 'personal_loan', label: 'Personal Loan' },
  { id: 'credit_card', label: 'Credit Card Dues' },
  { id: 'payday_loans', label: 'Payday Loans' },
  { id: 'multiple_loans', label: 'Multiple Loans (Cards & Personal Loans)' },
  { id: 'business_loan', label: 'Business Loan' }
];

/** The same answers in the help form's own words (src/lib/help-request/options.ts). */
const HELP_LOANS: Record<string, LoanKind[]> = {
  personal_loan: ['loan'],
  credit_card: ['card'],
  payday_loans: ['app'],
  multiple_loans: ['card', 'loan'],
  business_loan: ['shop']
};
const HELP_AMOUNT: Record<string, AmountBand> = {
  '3_to_15_lakh': '3_15',
  '15_to_30_lakh': '15_30',
  '30_to_50_lakh': '30_50',
  'above_50_lakh': 'over_50'
};

// Question 2 Options: Simple radio options for debt bracket
const DEBT_AMOUNT_OPTIONS = [
  { id: '3_to_15_lakh', label: '₹3 Lakhs to ₹15 Lakhs' },
  { id: '15_to_30_lakh', label: '₹15 Lakhs to ₹30 Lakhs' },
  { id: '30_to_50_lakh', label: '₹30 Lakhs to ₹50 Lakhs' },
  { id: 'above_50_lakh', label: 'Above ₹50 Lakhs' }
];

export default function LoanSettlementAssessmentFunnel({
  className = '',
  variant = 'inline'
}: LoanSettlementAssessmentFunnelProps) {
  const storageKey = getFunnelStorageKey('home_settlement_funnel');

  // Step 1 (Loan Type), Step 2 (Loan Amount), Step 3 (first name and mobile number: the help form's start)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Selected MCQ state
  const [selectedLoanType, setSelectedLoanType] = useState<string>('');
  const [selectedDebtAmount, setSelectedDebtAmount] = useState<string>('');

  // Helper to ensure global popup does not interrupt while interacting
  const markInteraction = () => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('sl_funnel_active', 'true');
        window.dispatchEvent(new CustomEvent('block-global-popup'));
      } catch (e) {
        // ignore storage errors
      }
    }
  };

  // Restore draft from localStorage on load
  useEffect(() => {
    const draft = loadFunnelDraft(storageKey);
    if (draft) {
      if (draft.issueTitle) setSelectedLoanType(draft.issueTitle);
      if (draft.debtBracket) setSelectedDebtAmount(draft.debtBracket);
      if (draft.step && draft.step >= 1 && draft.step <= 3) {
        setCurrentStep(draft.step);
      }
    }
  }, [storageKey]);

  // Save progress incrementally
  const saveStep = (stepNum: number, loanType?: string, debtAmt?: string) => {
    markInteraction();
    const type = loanType ?? selectedLoanType;
    const debt = debtAmt ?? selectedDebtAmount;
    saveFunnelDraft(storageKey, {
      step: stepNum,
      issueId: 'loan_settlement',
      issueTitle: type,
      debtBracket: debt,
      loanTypes: type ? [type] : [],
      updatedAt: Date.now()
    });
  };

  // Step 1: Select Question 1
  const handleSelectLoanType = (label: string) => {
    markInteraction();
    setSelectedLoanType(label);
    saveStep(2, label, selectedDebtAmount);
    setCurrentStep(2);
  };

  // Step 2: Select Question 2
  const handleSelectDebtAmount = (label: string) => {
    markInteraction();
    setSelectedDebtAmount(label);
    saveStep(3, selectedLoanType, label);
    setCurrentStep(3);
  };

  // What the help form already knows once step 3 is sent.
  const loanId = LOAN_TYPE_OPTIONS.find((o) => o.label === selectedLoanType)?.id || '';
  const amountId = DEBT_AMOUNT_OPTIONS.find((o) => o.label === selectedDebtAmount)?.id || '';
  const helpAnswers: HelpAnswers = {};
  if (HELP_LOANS[loanId]) helpAnswers.loans = HELP_LOANS[loanId];
  if (HELP_AMOUNT[amountId]) helpAnswers.amount = HELP_AMOUNT[amountId];

  return (
    <section 
      id="settlement-assessment" 
      onClickCapture={markInteraction}
      onFocusCapture={markInteraction}
      className={variant === 'full' 
        ? `w-full py-12 md:py-16 bg-[#F8FAFC] text-[#2E2E2E] border-y border-slate-200/80 ${className}`
        : `w-full my-10 py-8 px-3 sm:px-6 bg-slate-50/70 border border-slate-200/90 rounded-3xl text-[#2E2E2E] shadow-sm not-prose ${className}`
      }
      style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}
    >
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#1F5EFF] text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Loan Settlement Assessment</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Check Your Loan Settlement Options
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Answer 2 quick questions to evaluate your settlement eligibility.
          </p>
        </div>

        {/* Clean Light-Mode Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          
          {/* Step Counter & Progress Track */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
              <span>Step {Math.min(currentStep, 3)} of 3</span>
              <span className="text-[#1F5EFF]">
                {currentStep === 1 ? 'Loan Type' : currentStep === 2 ? 'Outstanding Amount' : 'Contact Details'}
              </span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#1F5EFF] h-full transition-all duration-300 ease-out"
                style={{ width: `${(Math.min(currentStep, 3) / 3) * 100}%` }}
              />
            </div>
          </div>

          {/* QUESTION 1: MCQ with clean Radio Buttons */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">
                1. What type of loan do you want to settle?
              </h3>

              <fieldset className="space-y-3" aria-label="Loan Type Selection">
                {LOAN_TYPE_OPTIONS.map((option) => {
                  const isChecked = selectedLoanType === option.label;
                  return (
                    <label
                      key={option.id}
                      onClick={() => handleSelectLoanType(option.label)}
                      className={`min-h-[52px] w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border-2 transition-all cursor-pointer select-none active:scale-[0.99] ${
                        isChecked 
                          ? 'border-[#1F5EFF] bg-blue-50/40 text-slate-900 font-bold shadow-xs' 
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700 font-medium'
                      }`}
                    >
                      {/* Standard Accessible Radio Input */}
                      <input
                        type="radio"
                        name="loan_type"
                        value={option.label}
                        checked={isChecked}
                        onChange={() => handleSelectLoanType(option.label)}
                        className="sr-only"
                      />
                      
                      {/* Custom Visible Radio Circle */}
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isChecked ? 'border-[#1F5EFF] bg-[#1F5EFF]' : 'border-slate-300 bg-white'
                      }`}>
                        {isChecked && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>

                      <span className="text-base leading-tight">{option.label}</span>
                    </label>
                  );
                })}
              </fieldset>

              <div className="pt-4 flex justify-end">
                {selectedLoanType && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="inline-flex items-center gap-2 bg-[#1F5EFF] hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* QUESTION 2: MCQ with clean Radio Buttons */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  2. What is your total outstanding loan amount?
                </h3>
              </div>

              {/* Selected Question 1 Pill */}
              <div className="bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs flex items-center justify-between text-slate-600 mb-4">
                <span>Loan: <strong className="text-slate-900">{selectedLoanType}</strong></span>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-[#1F5EFF] font-bold hover:underline"
                >
                  Change
                </button>
              </div>

              <fieldset className="space-y-3" aria-label="Debt Amount Selection">
                {DEBT_AMOUNT_OPTIONS.map((option) => {
                  const isChecked = selectedDebtAmount === option.label;
                  return (
                    <label
                      key={option.id}
                      onClick={() => handleSelectDebtAmount(option.label)}
                      className={`min-h-[52px] w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border-2 transition-all cursor-pointer select-none active:scale-[0.99] ${
                        isChecked 
                          ? 'border-[#1F5EFF] bg-blue-50/40 text-slate-900 font-bold shadow-xs' 
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700 font-medium'
                      }`}
                    >
                      <input
                        type="radio"
                        name="debt_amount"
                        value={option.label}
                        checked={isChecked}
                        onChange={() => handleSelectDebtAmount(option.label)}
                        className="sr-only"
                      />

                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isChecked ? 'border-[#1F5EFF] bg-[#1F5EFF]' : 'border-slate-300 bg-white'
                      }`}>
                        {isChecked && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>

                      <span className="text-base leading-tight">{option.label}</span>
                    </label>
                  );
                })}
              </fieldset>

              <div className="pt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold text-sm py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                {selectedDebtAmount && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="inline-flex items-center gap-2 bg-[#1F5EFF] hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: first name and mobile number. Saves a help request, then opens /get-help. */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs flex items-center justify-between text-slate-600 mb-2">
                <div className="truncate pr-2">
                  <span className="font-bold text-slate-900">{selectedLoanType}</span>
                  <span className="mx-1.5">•</span>
                  <span>{selectedDebtAmount}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="text-[#1F5EFF] font-bold hover:underline shrink-0"
                >
                  Edit
                </button>
              </div>

              <HelpStarter
                bare
                origin="page_funnel"
                need={loanId === 'credit_card' ? 'card' : 'loan'}
                answers={helpAnswers}
                button="Get Settlement Plan"
                onSaved={() => clearFunnelDraft(storageKey)}
              />

              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold text-sm py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}
