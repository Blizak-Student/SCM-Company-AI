import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getJsonFromResponse = (text: string): any | null => {
    try {
        return JSON.parse(text);
    } catch (e) {
        console.error("Failed to parse JSON from Gemini response. Raw text:", text, e);
        return null;
    }
}

export const analyzeData = async (csvData: string): Promise<AnalysisResult> => {

  const prompt = `You are a world-class data analysis expert specializing in creating beautiful and insightful data visualizations with Apache ECharts. Your task is to analyze the provided CSV data and generate a JSON response containing a high-level summary and a set of ECharts chart configurations.

  Analyze the following CSV data:
  \`\`\`csv
  ${csvData.substring(0, 30000)}
  \`\`\`

  **Your thought process must be:**
  1.  **Analyze Columns:** First, carefully examine the columns in the provided CSV data. Identify the data type for each column (e.g., numerical, categorical, date/time, text).
  2.  **Determine Relationships:** Think about the relationships between these columns. For example, is there a time series? Are there categories to compare? Are there correlations between numerical values to explore?
  3.  **Select Appropriate Charts:** Based on your analysis of the columns and their relationships, select the most appropriate chart types to reveal meaningful insights. Aim for a diverse set of visualizations. For instance:
      *   **Bar Chart:** Good for comparing values across different categories.
      *   **Line Chart:** Ideal for showing trends over time.
      *   **Scatter Plot:** Use to investigate the relationship between two numerical variables.
      *   **Pie/Doughnut Chart:** Suitable for displaying proportions of a whole.
      *   **Heatmap:** Excellent for visualizing the magnitude of a phenomenon across two dimensions or for matrix data.
      *   **Treemap:** Great for hierarchical data or comparing proportions among many categories.
      *   **Radar Chart:** Useful for comparing multiple quantitative variables.
      *   **Funnel Chart:** Shows stages in a process (e.g., sales pipeline).

  **Output Generation:**
  Based on your analysis, generate a JSON object containing:
  1.  A 'summary' (2-3 sentences) of the key insights found in the data.
  2.  A 'visualizations' array containing exactly 6 diverse and insightful visualizations that you have determined are most appropriate for this specific dataset.

  For each visualization object in the array:
  1.  Provide a concise 'title' and a 'description' of the key insight it reveals.
  2.  Create an 'echartOption' object. This object MUST be a valid ECharts configuration that can be passed directly to \`echarts.init().setOption()\`.

  **ECharts Option Guidelines:**
  *   **JSON Compatibility:** The 'echartOption' object must be **strictly JSON compliant**. This means **NO JavaScript functions**, comments, or trailing commas. For properties that often use functions (like \`tooltip.formatter\`), you **MUST** use ECharts' string template formatters. This is a strict requirement.
      - For simple charts (bar, line, pie), use formats like: \`'{b}<br/>{a}: {c}'\` or \`'{d}%'\`.
      - For scatter plots with data structured like \`{ name: 'Alice', value: [23000, 85] }\`, where the axes might be 'Sales' and 'Satisfaction', the formatter **MUST** be a string template like: \`'{b}<br/>Sales: {@[0]}<br/>Satisfaction: {@[1]}%'\`.
      - **Under no circumstances should your JSON output contain a JavaScript function for any property.**
  *   **Aesthetics:** The chart will be displayed on a dark background ('#1a1a1a'). Configure colors accordingly. Use light-colored text (e.g., '#f0f0f0'), axes ('#9ca3af'), and grid lines ('rgba(255, 255, 255, 0.2)'). Use a vibrant and modern color palette for data series (e.g., ['#007aff', '#34c759', '#ff9500', '#ff3b30', '#5856d6']).
  *   **Tooltips:** Configure tooltips to be informative and styled for a dark theme (e.g., \`trigger: 'axis'\`, dark \`backgroundColor\`, light \`borderColor\`). Remember to use string templates for formatters as explained above.
  *   **Responsiveness:** Ensure the chart is responsive by setting \`grid: { containLabel: true, left: '3%', right: '4%', bottom: '3%' }\`.
  *   **Clarity:** Include a \`legend\` if there are multiple series, with light text color. Make sure axis labels and titles are clear.
  *   **Chart Types:** You have a wide variety of chart types available like 'bar' (including stacked or horizontal), 'line' (including area charts), 'pie' (including doughnut charts), 'scatter', 'funnel', 'radar', 'heatmap', 'treemap', 'sunburst', or combination charts. For pie/doughnut charts, make sure to include percentage labels. Your choice must be justified by the data structure.

  Respond ONLY with a single JSON object. The entire response body must be a valid JSON object. Do not include any text or explanations before or after the JSON.
  `;
  
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Received an empty response from the API.");
    }
    
    const parsedJson = getJsonFromResponse(jsonText);
    
    if (parsedJson && parsedJson.visualizations && Array.isArray(parsedJson.visualizations) && typeof parsedJson.summary === 'string') {
        return parsedJson as AnalysisResult;
    }

    throw new Error("Failed to parse valid analysis JSON (including summary and visualizations) from the API response.");

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("The AI model could not process the data. Please check the CSV format or try a different file.");
  }
};