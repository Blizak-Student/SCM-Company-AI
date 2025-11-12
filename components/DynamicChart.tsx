import React, { useRef, useEffect } from 'react';
import { Visualization } from '../types';

// Declare echarts global that will be populated by the script from the CDN.
declare var echarts: any;

interface DynamicChartProps {
  visualization: Visualization;
}

const DynamicChart: React.FC<DynamicChartProps> = ({ visualization }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<any>(null);

  const { title, description, echartOption } = visualization;

  useEffect(() => {
    if (typeof echarts === 'undefined') {
      console.error('ECharts library is not loaded.');
      return;
    }
    
    if (chartRef.current) {
      // Initialize chart instance
      chartInstance.current = echarts.init(chartRef.current);
      
      // Set chart option
      chartInstance.current.setOption(echartOption);

      // Handle window resize
      const handleResize = () => {
        chartInstance.current?.resize();
      };
      window.addEventListener('resize', handleResize);

      // Cleanup
      return () => {
        window.removeEventListener('resize', handleResize);
        chartInstance.current?.dispose();
      };
    }
  }, []); // Intentionally empty: Run only once on mount to initialize.

  // Update chart option when visualization data changes
  useEffect(() => {
    if (chartInstance.current && echartOption) {
      // `true` prevents merging with old options, ensuring a clean update.
      chartInstance.current.setOption(echartOption, true); 
    }
  }, [echartOption]);

  const handleExportPNG = () => {
    if (chartInstance.current) {
      const dataUrl = chartInstance.current.getDataURL({
        type: 'png',
        pixelRatio: 2, // For higher resolution
        backgroundColor: '#2a2a2a' // Match the component's background color
      });
      const link = document.createElement('a');
      link.href = dataUrl;
      const sanitizedTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      link.download = `${sanitizedTitle}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (typeof echarts === 'undefined') {
    return (
      <div className="bg-brand-secondary p-6 rounded-lg shadow-xl w-full flex items-center justify-center" style={{ minHeight: 400 }}>
        <p className="text-gray-400 text-center">Chart library is not available. Please check your internet connection and refresh the page.</p>
      </div>
    );
  }

  return (
    <div className="bg-brand-secondary p-6 rounded-lg shadow-xl w-full">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-grow pr-4">
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-gray-400">{description}</p>
        </div>
        <button
          onClick={handleExportPNG}
          className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors flex-shrink-0"
          aria-label="Export as PNG"
          title="Export as PNG"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>
      </div>
      <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
    </div>
  );
};

export default DynamicChart;
