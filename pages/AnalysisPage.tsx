import React, { useState, useRef, useCallback } from 'react';
import { AnalysisResult } from '../types';
import { analyzeData } from '../services/geminiService';
import DynamicChart from '../components/DynamicChart';

// Globals from CDN scripts
declare var jspdf: any;
declare var html2canvas: any;
declare var Papa: any;
declare var echarts: any;

const AnalysisPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
       if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setError(null);
        setAnalysisResult(null);
      } else {
        setError('Please upload a valid CSV file.');
        setFile(null);
      }
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const fileContent = await new Promise<string>((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results: any) => {
             const csvString = Papa.unparse(results.data);
             resolve(csvString);
          },
          error: (err: any) => reject(err),
        });
      });
      
      const result = await analyzeData(fileContent);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError(`An error occurred during analysis. ${err instanceof Error ? err.message : 'Please try again.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [file]);

  const handleDownloadPdf = useCallback(async () => {
    if (!analysisResult) return;
    setIsGeneratingPdf(true);
    
    const { jsPDF } = jspdf;

    const pdfContainer = document.createElement('div');
    pdfContainer.style.position = 'absolute';
    pdfContainer.style.left = '-9999px';
    pdfContainer.style.width = '1200px';
    pdfContainer.style.backgroundColor = '#1a1a1a';
    pdfContainer.style.color = '#f0f0f0';
    pdfContainer.style.padding = '50px';
    pdfContainer.style.fontFamily = 'Inter, sans-serif';

    const header = document.createElement('div');
    header.style.textAlign = 'center';
    header.style.marginBottom = '40px';
    header.style.paddingBottom = '20px';
    header.style.borderBottom = '1px solid #4a4a4a';
    header.innerHTML = `
      <h1 style="font-size: 38px; font-weight: 800; margin: 0; color: #ffffff;">Data Analysis Report</h1>
      <p style="font-size: 16px; color: #a0a0a0; margin-top: 10px;">Company: SCM Company</p>
      <p style="font-size: 14px; color: #777; margin-top: 5px;">Generated on: ${new Date().toLocaleDateString()}</p>
    `;
    pdfContainer.appendChild(header);

    const summarySection = document.createElement('div');
    summarySection.style.marginBottom = '50px';
    summarySection.style.padding = '25px';
    summarySection.style.backgroundColor = '#222222';
    summarySection.style.borderRadius = '12px';
    summarySection.innerHTML = `
        <h2 style="font-size: 26px; font-weight: 700; border-bottom: 2px solid #007aff; padding-bottom: 10px; margin-bottom: 20px; color: #ffffff;">Executive Summary</h2>
        <p style="font-size: 16px; line-height: 1.7; color: #e0e0e0;">${analysisResult.summary.replace(/\n/g, '<br>')}</p>
    `;
    pdfContainer.appendChild(summarySection);
    
    const vizHeader = document.createElement('h2');
    vizHeader.textContent = 'Data Visualizations';
    vizHeader.style.fontSize = '26px';
    vizHeader.style.fontWeight = '700';
    vizHeader.style.color = '#ffffff';
    vizHeader.style.marginBottom = '20px';
    vizHeader.style.borderBottom = '2px solid #007aff';
    vizHeader.style.paddingBottom = '10px';
    pdfContainer.appendChild(vizHeader);

    const chartsContainer = document.createElement('div');
    pdfContainer.appendChild(chartsContainer);

    document.body.appendChild(pdfContainer);

    const chartRenderPromises = analysisResult.visualizations.map((vis) => 
      new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error(`Chart rendering timed out for "${vis.title}"`)), 8000); // 8s timeout

        const chartWrapper = document.createElement('div');
        chartWrapper.style.backgroundColor = '#2a2a2a';
        chartWrapper.style.padding = '30px';
        chartWrapper.style.borderRadius = '12px';
        chartWrapper.style.marginBottom = '32px';
        chartWrapper.style.pageBreakInside = 'avoid';
        chartWrapper.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.3)';
        chartWrapper.style.border = '1px solid #3a3a3a';

        const titleEl = document.createElement('h3');
        titleEl.textContent = vis.title;
        titleEl.style.fontSize = '22px';
        titleEl.style.fontWeight = 'bold';
        titleEl.style.color = '#ffffff';
        titleEl.style.marginBottom = '10px';

        const descEl = document.createElement('p');
        descEl.textContent = vis.description;
        descEl.style.color = '#b0b0b0';
        descEl.style.marginBottom = '20px';
        descEl.style.fontSize = '15px';
        descEl.style.lineHeight = '1.6';

        const chartEl = document.createElement('div');
        chartEl.style.width = '1100px'; // 1200px (container) - 100px (padding)
        chartEl.style.height = '400px';
        
        chartWrapper.appendChild(titleEl);
        chartWrapper.appendChild(descEl);
        chartWrapper.appendChild(chartEl);
        chartsContainer.appendChild(chartWrapper);
        
        // Use CANVAS renderer for better capture reliability with html2canvas.
        const chart = echarts.init(chartEl, 'dark', { renderer: 'canvas' });
        
        // Set a listener to resolve the promise when the chart is done rendering
        chart.on('finished', () => {
          clearTimeout(timeout);
          // Give the browser a moment to paint the canvas
          setTimeout(resolve, 200); 
        });

        chart.setOption(vis.echartOption);
      })
    );
    
    try {
      // Wait for all charts to render
      await Promise.all(chartRenderPromises);
      // Add a final small delay to ensure the browser has painted everything.
      await new Promise(resolve => setTimeout(resolve, 200));

      const canvas = await html2canvas(pdfContainer, {
        scale: 2, // Higher scale for better resolution
        backgroundColor: '#1a1a1a',
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      // Calculate PDF dimensions to maintain aspect ratio
      const pdfWidth = pdfContainer.offsetWidth;
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [pdfWidth, pdfHeight],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`scm-analysis-report-${new Date().toISOString().split('T')[0]}.pdf`);

    } catch (e) {
      console.error("Error generating PDF:", e);
      setError(`Could not generate PDF. A chart might have failed to render. ${e instanceof Error ? e.message : ''}`);
    } finally {
        document.body.removeChild(pdfContainer);
        setIsGeneratingPdf(false);
    }
  }, [analysisResult]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white">Data Analysis Hub</h1>
        <p className="mt-4 text-lg text-gray-400">Upload your CSV dataset to get instant AI-powered visualizations.</p>
      </div>

      <div className="bg-brand-secondary p-8 rounded-xl shadow-2xl mb-8">
        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
          <div 
            className="w-full md:w-1/2 h-48 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center text-center p-4 cursor-pointer hover:border-brand-accent hover:bg-gray-800/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv" className="hidden" />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-4-4V7a4 4 0 014-4h5l4 4v8a4 4 0 01-4 4H7z" /></svg>
            {file ? (
              <div>
                <p className="font-semibold text-white">{file.name}</p>
                <p className="text-sm text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            ) : (
              <p className="text-gray-400">Click to upload a CSV file</p>
            )}
          </div>
          <button
            onClick={handleAnalyze}
            disabled={!file || isLoading}
            className="w-full md:w-auto bg-brand-accent text-white font-bold py-4 px-10 rounded-lg text-lg transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-brand-accent-hover transform hover:scale-105"
          >
            {isLoading ? 'Analyzing...' : 'Analyze Data'}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4 text-center">{error}</p>}
      </div>

      {isLoading && (
        <div className="text-center py-10">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-accent mx-auto"></div>
          <p className="mt-4 text-lg text-white">Our AI is crunching the numbers... Please wait.</p>
        </div>
      )}

      {analysisResult && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-white">Analysis Report</h2>
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition-colors hover:bg-green-700 flex items-center gap-2 disabled:bg-green-800 disabled:cursor-wait"
            >
             {isGeneratingPdf ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
             ) : (
                <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    Download PDF
                </>
             )}
            </button>
          </div>
          <div ref={reportRef} className="space-y-8">
            <div className="bg-brand-secondary p-6 rounded-lg shadow-xl">
               <h3 className="text-xl font-bold text-white mb-2">Executive Summary</h3>
               <p className="text-gray-300 whitespace-pre-line">{analysisResult.summary}</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {analysisResult.visualizations.map((vis, index) => (
                <DynamicChart key={index} visualization={vis} />
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPage;
