"use client";

import React from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import HelpStarter from './help/HelpStarter';

/*
 * The site's contact block. Since 2026-12-28 (owner: every form starts a Get Help request) the fields are
 * the start of the help form: first name, mobile number and the consent tick. Sending them saves the
 * request and the lead, then opens /get-help at the first question. The old email, state and message
 * fields are gone; the adviser asks for what is needed on the call.
 */

interface ContactFormProps {
    variant?: 'section' | 'simple';
    onCancel?: () => void;
    showCloseButton?: boolean;
    titleAs?: 'h1' | 'div';
    className?: string;
    asideContent?: React.ReactNode;
}

export default function ContactForm({
    variant = 'section',
    onCancel,
    showCloseButton = false,
    titleAs = 'div',
    className = '',
    asideContent,
}: ContactFormProps) {
    const formContent = (
        <div className={`relative ${variant === 'section' ? `w-full max-w-xl bg-white p-6 md:p-10 rounded-3xl ${asideContent ? '' : 'lg:mr-12 xl:mr-24'}` : 'w-full bg-white rounded-3xl p-6 shadow-2xl relative'}`}>
            {showCloseButton && (
                <button
                    onClick={onCancel}
                    className="absolute top-4 right-4 p-2 text-[#6D6D6D] hover:text-[#2E2E2E] transition-colors"
                    aria-label="Close form"
                >
                    <X size={24} />
                </button>
            )}

            <div className={`${variant === 'section' ? 'mb-8' : 'mb-6 pr-8'}`}>
                {titleAs === 'h1' ? (
                    <h1 className={`${variant === 'section' ? 'text-[32px] md:text-[48px]' : 'text-2xl'} font-bold leading-[1.1] text-[#2E2E2E]`} style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}>
                        Breathe Easy. <br />
                        <span className="text-[#6D6D6D]">Let’s Move Forward.</span>
                    </h1>
                ) : (
                    <>
                        <div className={`${variant === 'section' ? 'text-[32px] md:text-[48px]' : 'text-2xl'} font-bold leading-[1.1] text-[#2E2E2E]`} style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}>
                            Breathe Easy.
                        </div>
                        <div className={`${variant === 'section' ? 'text-[32px] md:text-[48px]' : 'text-2xl'} font-bold leading-[1.1] text-[#6D6D6D]`} style={{ fontFamily: 'var(--font-satoshi), Satoshi, sans-serif' }}>
                            Let’s Move Forward.
                        </div>
                    </>
                )}
            </div>

            <HelpStarter bare origin="contact_form" button="Submit" />

            {variant === 'simple' && onCancel && (
                <button
                    type="button"
                    onClick={onCancel}
                    className="mt-2 w-full text-[#6D6D6D] text-sm font-medium py-2"
                >
                    Cancel
                </button>
            )}
        </div>
    );

    if (variant === 'simple') {
        return formContent;
    }

    return (
        <section className={`relative w-full min-h-[80vh] flex items-center justify-end overflow-hidden py-12 px-4 sm:px-6 lg:px-8 ${className}`}>
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/contact-bg(1).png"
                    alt="Contact Background"
                    width={1600}
                    height={836}
                    sizes="100vw"
                    className="w-full h-full object-cover object-left"
                    priority={titleAs === 'h1'}
                />
            </div>

            {/* Form Container */}
            {asideContent ? (
                <div className="relative z-10 w-full flex flex-col lg:flex-row items-center lg:items-start justify-end gap-4 lg:gap-8 lg:mr-12 xl:mr-24">
                    <div className="lg:mt-6 shrink-0">
                        {asideContent}
                    </div>
                    {formContent}
                </div>
            ) : (
                formContent
            )}
        </section>
    );
}
