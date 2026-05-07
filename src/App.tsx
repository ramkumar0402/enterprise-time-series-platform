import { useState, useRef, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { UploadSection } from './components/UploadSection';
import { ForecastSection } from './components/ForecastSection';
import { ModelComparisonSection } from './components/ModelComparisonSection';
import { ApiDocsSection } from './components/ApiDocsSection';

import { ALL_FORECASTS, generateAllForecasts } from './data/mockData';
import { UploadFile } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('hero');
  const [forecasts, setForecasts] = useState(ALL_FORECASTS);
  
  const handleTrainingComplete = (file: UploadFile, analysis?: any) => {
    // Generate a simple numeric seed from the filename
    const seed = file.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Generate deterministic results based on the file uploaded and its actual content analysis
    const newResults = generateAllForecasts(seed, analysis);
    setForecasts(newResults);
    
    scrollToSection('models');
  };



  
  // Section refs for smooth scrolling
  const heroRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const modelsRef = useRef<HTMLDivElement>(null);
  const forecastsRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<HTMLDivElement>(null);
  const architectureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveTab(entry.target.id);
        }
      });
    }, options);

    [heroRef, uploadRef, modelsRef, forecastsRef, apiRef, architectureRef].forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (section: string) => {

    setActiveTab(section);
    const refs: Record<string, React.RefObject<HTMLDivElement | null>> = {
      hero: heroRef,
      upload: uploadRef,
      models: modelsRef,
      forecasts: forecastsRef,
      api: apiRef,
      architecture: architectureRef,
    };

    const targetRef = refs[section];
    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 selection:bg-indigo-500/30 selection:text-indigo-200">
      <Navbar onNav={scrollToSection} activeSection={activeTab} />
      
      <main>

        <div ref={heroRef} id="hero">
          <HeroSection 
            onGetStarted={() => scrollToSection('upload')} 
            onViewDocs={() => scrollToSection('api')} 
          />
        </div>

        <div ref={uploadRef} id="upload" className="scroll-mt-16">
          <div ref={architectureRef} id="architecture" className="scroll-mt-16">
            <UploadSection onTrainingComplete={handleTrainingComplete} />
          </div>
        </div>

        <div ref={modelsRef} id="models" className="scroll-mt-16 bg-slate-900/50">
          <ModelComparisonSection forecasts={forecasts} />
        </div>

        <div ref={forecastsRef} id="forecasts" className="scroll-mt-16">
          <ForecastSection forecasts={forecasts} />
        </div>


        <div ref={apiRef} id="api" className="scroll-mt-16 bg-slate-950/40">
          <ApiDocsSection />
        </div>
      </main>


      <footer className="py-12 px-4 border-t border-slate-800 bg-slate-950/60">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold italic">IQ</span>
            </div>
            <span className="text-slate-400 text-sm font-medium">© 2026 ForecastIQ Enterprise. All rights reserved.</span>
          </div>
          <div className="flex gap-8 text-slate-500 text-sm">
            <a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Support</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

