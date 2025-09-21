import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  TrendingUp,
  MapPin,
  Users,
  DollarSign,
  Star,
  Clock,
  Target,
  AlertTriangle,
  CheckCircle,
  Info,
  Zap,
  ArrowRight,
  Sparkles,
  TrendingDown,
  Activity,
} from "lucide-react";

// Types for generative UI components
export interface GenerativeUIComponent {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: GenerativeUIComponent[];
}

export interface AnalysisResult {
  type: "place" | "product" | "price" | "promotion";
  title: string;
  summary: string;
  data: any;
  insights: string[];
  recommendations: string[];
  confidence: number;
  timestamp: Date;
}

// Modern Chart component generators with animations
export const generateBarChart = (
  data: any[],
  title: string,
  xKey: string,
  yKey: string,
) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    className="w-full"
  >
    <Card className="card-modern">
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mr-3"
          >
            <BarChart3 className="w-4 h-4 text-white" />
          </motion.div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-gray-50 to-blue-50 hover:from-blue-50 hover:to-indigo-50 transition-all duration-200"
            >
              <span className="text-sm font-semibold text-gray-700">
                {item[xKey]}
              </span>
              <div className="flex items-center space-x-3">
                <Progress
                  value={
                    (item[yKey] / Math.max(...data.map((d) => d[yKey]))) * 100
                  }
                  className="w-24 h-2"
                />
                <span className="text-sm font-medium text-gray-900 min-w-[3rem] text-right">
                  {item[yKey]}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Modern Metric card generators
export const generateMetricCard = (
  title: string,
  value: string | number,
  change?: number,
  icon?: React.ReactNode,
) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.4 }}
    whileHover={{ scale: 1.02 }}
  >
    <Card className="card-modern">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-3xl font-bold text-gray-900"
            >
              {value}
            </motion.p>
            {change !== undefined && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className={`flex items-center mt-2 text-sm font-medium ${
                  change >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {change >= 0 ? (
                  <TrendingUp className="w-4 h-4 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 mr-1" />
                )}
                {Math.abs(change)}%
              </motion.div>
            )}
          </div>
          {icon && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.4 }}
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600"
            >
              {icon}
            </motion.div>
          )}
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Modern Insight list generator
export const generateInsightsList = (
  insights: string[],
  title: string = "Key Insights",
) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
  >
    <Card className="card-modern">
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center mr-3"
          >
            <Sparkles className="w-4 h-4 text-white" />
          </motion.div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-start space-x-3 p-3 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100"
            >
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-700 leading-relaxed">{insight}</p>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Modern Recommendation cards generator
export const generateRecommendationCards = (
  recommendations: string[],
  title: string = "Strategic Recommendations",
) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
  >
    <Card className="card-modern">
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mr-3"
          >
            <Target className="w-4 h-4 text-white" />
          </motion.div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="group p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 hover:border-blue-200 transition-all duration-200 hover:shadow-md"
            >
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-white">
                    {index + 1}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-700 leading-relaxed">{rec}</p>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 p-0 h-auto"
                    >
                      Learn more <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Place analysis component generator
export const generatePlaceAnalysis = (result: AnalysisResult) => {
  const { data, insights, recommendations, confidence } = result;

  return (
    <div className="space-y-6">
      {/* Confidence indicator */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Analysis Confidence</span>
            <Badge
              variant={
                confidence >= 80
                  ? "default"
                  : confidence >= 60
                    ? "secondary"
                    : "destructive"
              }
            >
              {confidence}%
            </Badge>
          </div>
          <Progress value={confidence} className="mt-2" />
        </CardContent>
      </Card>

      {/* Location metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {generateMetricCard(
          "Foot Traffic",
          data?.footTraffic || "N/A",
          data?.footTrafficChange,
          <Users className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Market Size",
          data?.marketSize || "N/A",
          data?.marketGrowth,
          <TrendingUp className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Competition",
          data?.competitorCount || "N/A",
          undefined,
          <Target className="w-6 h-6" />,
        )}
      </div>

      {/* Demographics chart */}
      {data?.demographics &&
        generateBarChart(
          data.demographics,
          "Demographics Analysis",
          "ageGroup",
          "percentage",
        )}

      {/* Insights and recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {generateInsightsList(insights, "Location Insights")}
        {generateRecommendationCards(recommendations, "Site Recommendations")}
      </div>
    </div>
  );
};

// Product analysis component generator
export const generateProductAnalysis = (result: AnalysisResult) => {
  const { data, insights, recommendations, confidence } = result;

  return (
    <div className="space-y-6">
      {/* Product performance metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {generateMetricCard(
          "Avg Rating",
          data?.avgRating || "N/A",
          data?.ratingChange,
          <Star className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Sales Volume",
          data?.salesVolume || "N/A",
          data?.salesChange,
          <TrendingUp className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Price Point",
          data?.avgPrice || "N/A",
          data?.priceChange,
          <DollarSign className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Demand Score",
          data?.demandScore || "N/A",
          data?.demandChange,
          <BarChart3 className="w-6 h-6" />,
        )}
      </div>

      {/* Product category performance */}
      {data?.categoryPerformance &&
        generateBarChart(
          data.categoryPerformance,
          "Category Performance",
          "category",
          "revenue",
        )}

      {/* Product insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {generateInsightsList(insights, "Product Insights")}
        {generateRecommendationCards(recommendations, "Menu Optimization")}
      </div>
    </div>
  );
};

// Price analysis component generator
export const generatePriceAnalysis = (result: AnalysisResult) => {
  const { data, insights, recommendations, confidence } = result;

  return (
    <div className="space-y-6">
      {/* Pricing metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {generateMetricCard(
          "Optimal Price",
          data?.optimalPrice || "N/A",
          undefined,
          <DollarSign className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Price Elasticity",
          data?.elasticity || "N/A",
          undefined,
          <TrendingUp className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Revenue Impact",
          data?.revenueImpact || "N/A",
          data?.revenueChange,
          <BarChart3 className="w-6 h-6" />,
        )}
      </div>

      {/* Price comparison chart */}
      {data?.priceComparison &&
        generateBarChart(
          data.priceComparison,
          "Competitive Price Analysis",
          "competitor",
          "price",
        )}

      {/* Pricing insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {generateInsightsList(insights, "Pricing Insights")}
        {generateRecommendationCards(recommendations, "Pricing Strategy")}
      </div>
    </div>
  );
};

// Promotion analysis component generator
export const generatePromotionAnalysis = (result: AnalysisResult) => {
  const { data, insights, recommendations, confidence } = result;

  return (
    <div className="space-y-6">
      {/* Promotion metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {generateMetricCard(
          "ROI",
          data?.roi || "N/A",
          data?.roiChange,
          <TrendingUp className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Conversion Rate",
          data?.conversionRate || "N/A",
          data?.conversionChange,
          <Target className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Customer Acquisition",
          data?.newCustomers || "N/A",
          data?.acquisitionChange,
          <Users className="w-6 h-6" />,
        )}
        {generateMetricCard(
          "Campaign Reach",
          data?.reach || "N/A",
          data?.reachChange,
          <Zap className="w-6 h-6" />,
        )}
      </div>

      {/* Campaign performance chart */}
      {data?.campaignPerformance &&
        generateBarChart(
          data.campaignPerformance,
          "Campaign Performance",
          "campaign",
          "effectiveness",
        )}

      {/* Promotion insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {generateInsightsList(insights, "Campaign Insights")}
        {generateRecommendationCards(recommendations, "Marketing Strategy")}
      </div>
    </div>
  );
};

// Main generative UI function
export const generateAnalysisUI = (result: AnalysisResult): React.ReactNode => {
  switch (result.type) {
    case "place":
      return generatePlaceAnalysis(result);
    case "product":
      return generateProductAnalysis(result);
    case "price":
      return generatePriceAnalysis(result);
    case "promotion":
      return generatePromotionAnalysis(result);
    default:
      return (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-yellow-500" />
              <div>
                <h3 className="font-semibold">Unknown Analysis Type</h3>
                <p className="text-sm text-gray-600">
                  Unable to generate UI for this analysis type.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      );
  }
};

// Cross-module workflow UI generator
export const generateWorkflowUI = (results: AnalysisResult[]) => {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="w-5 h-5 mr-2" />
            Cross-Module Analysis Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {results.map((result, index) => (
              <div
                key={index}
                className="text-center p-4 bg-gray-50 rounded-lg"
              >
                <Badge className="mb-2">{result.type.toUpperCase()}</Badge>
                <h4 className="font-semibold text-sm">{result.title}</h4>
                <p className="text-xs text-gray-600 mt-1">{result.summary}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {results.map((result, index) => (
        <div key={index}>
          <h3 className="text-xl font-semibold mb-4 flex items-center">
            <Badge className="mr-3">{result.type.toUpperCase()}</Badge>
            {result.title}
          </h3>
          {generateAnalysisUI(result)}
        </div>
      ))}
    </div>
  );
};
