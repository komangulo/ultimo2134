
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { edition, guide } from '@/edition';
import SessionGrid from '@/components/SessionGrid';
import Sidebar from '@/components/Sidebar';
import CommentSection from '@/components/CommentSection';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-background">
      <Header />
      
      <main className="flex-grow">
        <div className="relative min-h-[450px] flex items-center bg-cover bg-center" style={{ backgroundImage: "url('/images/harness-design.jpg')" }}>
          <div className="absolute inset-0 overlay-gradient" />
          <div className="relative container mx-auto px-4 py-12 text-white">
            <div className="inline-block bg-primary px-3 py-1 mb-4">AMO DOMINANTE MADRID · +18</div>
            <h1 className="max-w-xl text-4xl md:text-5xl font-bold mb-4 text-shadow">{edition.title}</h1>
            <p className="max-w-xl text-lg mb-6">{edition.lead}</p>
            <a className="underline" href="/presentacion">Conoce mi perfil</a>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <section className="max-w-3xl mx-auto mb-12 space-y-4">
            <h2 className="text-2xl font-semibold">{edition.heading}</h2>
            {edition.paragraphs.map(text => <p key={text} className="leading-7">{text}</p>)}
            <a className="inline-block underline font-semibold" href={guide}>{edition.article}</a>
          </section>
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="w-full lg:w-2/3">
              <SessionGrid />
              
              <section aria-labelledby="faq" className="bg-gray-50 dark:bg-gray-800 py-12 px-4 rounded-lg my-6">
                <h2 id="faq" className="text-2xl font-semibold mb-4">Preguntas frecuentes</h2>
                {edition.faq.map(([question, answer]) => (
                  <details key={question} className="py-4 border-t">
                    <summary className="cursor-pointer font-medium">{question}</summary>
                    <p className="mt-3 leading-7">{answer}</p>
                  </details>
                ))}
              </section>
              
              <CommentSection pageId="index" />
            </div>
            
            <div className="w-full lg:w-1/3">
              <Sidebar />
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
