
import { BatchAnalysisResult } from "../types";

/**
 * Local Statistical Engine: Performs rule-based analysis on review text.
 * This replaces the need for an external LLM API key.
 */
const KEYWORD_MAP: Record<string, { topic: string, sentiment: 'positive' | 'negative' | 'neutral' }> = {
  'delivery': { topic: 'Delivery Efficiency', sentiment: 'negative' },
  'rider': { topic: 'Partner Conduct', sentiment: 'negative' },
  'food': { topic: 'Food Quality', sentiment: 'neutral' },
  'stale': { topic: 'Food Quality', sentiment: 'negative' },
  'cold': { topic: 'Food Quality', sentiment: 'negative' },
  'map': { topic: 'Navigation Systems', sentiment: 'negative' },
  'glitch': { topic: 'App Stability', sentiment: 'negative' },
  'crash': { topic: 'App Stability', sentiment: 'negative' },
  'instamart': { topic: 'Inventory Availability', sentiment: 'neutral' },
  'payment': { topic: 'Billing & Payments', sentiment: 'negative' },
  'charge': { topic: 'Billing & Payments', sentiment: 'negative' },
  'support': { topic: 'Customer Support', sentiment: 'negative' },
  'love': { topic: 'User Satisfaction', sentiment: 'positive' },
  'great': { topic: 'User Satisfaction', sentiment: 'positive' },
  'update': { topic: 'App Experience', sentiment: 'positive' },
  'price': { topic: 'Pricing Strategy', sentiment: 'neutral' },
  'expensive': { topic: 'Pricing Strategy', sentiment: 'negative' }
};

export const analysisService = {
  async analyzeBatch(reviews: string[]): Promise<BatchAnalysisResult> {
    // Simulate minor processing delay for UX realism
    await new Promise(resolve => setTimeout(resolve, 800));

    const topicCounts: Record<string, { count: number, samples: string[], sentiment: 'positive' | 'negative' | 'neutral' }> = {};

    reviews.forEach(review => {
      let categorized = false;
      const lowerReview = review.toLowerCase();

      for (const [keyword, meta] of Object.entries(KEYWORD_MAP)) {
        if (lowerReview.includes(keyword)) {
          if (!topicCounts[meta.topic]) {
            topicCounts[meta.topic] = { count: 0, samples: [], sentiment: meta.sentiment };
          }
          topicCounts[meta.topic].count++;
          if (topicCounts[meta.topic].samples.length < 3) {
            topicCounts[meta.topic].samples.push(review);
          }
          categorized = true;
          break; 
        }
      }

      if (!categorized) {
        const other = 'General Feedback';
        if (!topicCounts[other]) {
          topicCounts[other] = { count: 0, samples: [], sentiment: 'neutral' };
        }
        topicCounts[other].count++;
        if (topicCounts[other].samples.length < 3) {
          topicCounts[other].samples.push(review);
        }
      }
    });

    return {
      topics: Object.entries(topicCounts).map(([name, data]) => ({
        name,
        description: `Statistical match for ${name}`,
        count: data.count,
        sentiment: data.sentiment,
        samples: data.samples
      }))
    };
  }
};
