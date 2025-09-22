"use client";

import React, { useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AuthButton from "@/components/auth/AuthButton";
import {
  ChevronRight,
  BarChart3,
  TrendingUp,
  Users,
  MapPin,
  MessageSquare,
  Search,
  Target,
  Zap,
  Brain,
  Building2,
  Coffee,
  Utensils,
  FileText,
  ArrowRight,
  Sparkles,
  Globe,
  Shield,
  Clock,
  Star,
} from "lucide-react";

interface LandingPageProps {
  onNavigateToResearch: () => void;
  onNavigateToChat: (message?: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateToResearch,
  onNavigateToChat,
}) => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 300], [0, -50]);
  const y2 = useTransform(scrollY, [0, 300], [0, -100]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const workspaceTemplates = [
    {
      id: "market-research",
      title: "Market Intelligence",
      subtitle: "AI-Powered Market Research",
      icon: BarChart3,
      description: "Comprehensive market analysis with real-time insights and competitive intelligence",
      features: ["Competitor Analysis", "Market Trends", "Consumer Behavior", "Growth Projections"],
      gradient: "from-blue-500 to-cyan-500",
      onClick: onNavigateToResearch,
    },
    {
      id: "culinary-compass",
      title: "Restaurant Intelligence",
      subtitle: "Smart Business Insights",
      icon: MessageSquare,
      description: "Interactive AI assistant for restaurant analytics and real-time insights",
      features: ["Real-time Analytics", "Menu Optimization", "Customer Insights", "Performance Tracking"],
      gradient: "from-emerald-500 to-teal-500",
      onClick: onNavigateToChat,
    },
    {
      id: "location-intelligence",
      title: "Location Intelligence",
      subtitle: "Site Selection Analysis",
      icon: MapPin,
      description: "AI-powered location analysis for optimal restaurant placement",
      features: ["Demographic Analysis", "Foot Traffic", "Competition Mapping", "Revenue Forecasting"],
      gradient: "from-purple-500 to-pink-500",
      onClick: onNavigateToResearch,
    },
    {
      id: "customer-insights",
      title: "Customer Intelligence",
      subtitle: "Behavioral Analytics",
      icon: Users,
      description: "Deep customer behavior analysis and segmentation",
      features: ["Customer Segmentation", "Preference Analysis", "Loyalty Tracking", "Churn Prediction"],
      gradient: "from-orange-500 to-red-500",
      onClick: onNavigateToChat,
    },
  ];

  const quickActions = [
    {
      icon: Building2,
      label: "Analyze restaurant market potential",
      action: onNavigateToResearch,
    },
    {
      icon: TrendingUp,
      label: "Generate competitive analysis report",
      action: onNavigateToResearch,
    },
    {
      icon: Coffee,
      label: "Optimize menu pricing strategy",
      action: () => onNavigateToChat("Optimize menu pricing strategy for my restaurant. Analyze current market trends and provide recommendations."),
    },
    {
      icon: Utensils,
      label: "Forecast customer demand patterns",
      action: () => onNavigateToChat("Forecast customer demand patterns for my restaurant. Analyze seasonal trends and peak hours."),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Modern Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-50 bg-gray-800/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-700/20 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              className="flex items-center space-x-4"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <Utensils className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
                    BiteBase Intelligence
                  </h1>
                  <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 border-blue-200">
                    <Sparkles className="w-3 h-3 mr-1" />
                    AI-Powered
                  </Badge>
                </div>
              </div>
            </motion.div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                className="glass border-white/20 hover:bg-white/20 transition-all duration-200"
              >
                <FileText className="h-4 w-4 mr-2" />
                Reports
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-white/20 transition-all duration-200"
              >
                Documentation
              </Button>
              <AuthButton />
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <motion.div
          style={{ y: y1 }}
          className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-purple-600/10"
        />
        <motion.div
          style={{ y: y2 }}
          className="absolute top-20 right-20 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-indigo-600/20 rounded-full blur-3xl"
        />
        <motion.div
          style={{ y: y1 }}
          className="absolute bottom-20 left-20 w-96 h-96 bg-gradient-to-br from-purple-400/20 to-pink-600/20 rounded-full blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 border border-blue-200 mb-8"
            >
              <Sparkles className="w-4 h-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-800">AI-Powered Restaurant Intelligence</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
            >
              <span className="bg-gradient-to-r from-gray-100 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
                Transform Your
              </span>
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Restaurant Business
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="text-xl text-gray-300 dark:text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed"
            >
              Unlock powerful insights with our AI-driven market research platform.
              Analyze competitors, understand customers, and make data-driven decisions
              that drive growth in the competitive restaurant industry.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button
                size="lg"
                onClick={onNavigateToResearch}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <BarChart3 className="w-5 h-5 mr-2" />
                Start Market Research
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onNavigateToChat}
                className="glass border-white/30 hover:bg-white/20 px-8 py-4 rounded-xl transition-all duration-300"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                Try AI Assistant
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-800/50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
                Intelligent Workspaces
              </span>
            </h2>
            <p className="text-xl text-gray-300 dark:text-gray-300 max-w-3xl mx-auto">
              Choose from our specialized AI-powered workspaces designed for restaurant market research and business intelligence
            </p>
          </motion.div>

          {/* Workspace Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {workspaceTemplates.map((template, index) => {
              const IconComponent = template.icon;
              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  onHoverStart={() => setHoveredCard(template.id)}
                  onHoverEnd={() => setHoveredCard(null)}
                  className="group cursor-pointer"
                  onClick={template.onClick}
                >
                  <Card className="h-full bg-gray-800/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-700/20 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
                    <CardHeader className="pb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-100 dark:text-gray-100 group-hover:text-blue-400 transition-colors duration-300">
                        {template.title}
                      </CardTitle>
                      <p className="text-sm text-gray-400 dark:text-gray-400 font-medium">{template.subtitle}</p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-gray-300 dark:text-gray-300 text-sm mb-4 leading-relaxed">
                        {template.description}
                      </p>
                      <div className="space-y-2">
                        {template.features.slice(0, 3).map((feature, idx) => (
                          <div key={idx} className="flex items-center text-xs text-gray-400 dark:text-gray-400">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-2" />
                            {feature}
                          </div>
                        ))}
                      </div>
                      <motion.div
                        className="mt-4 flex items-center text-blue-600 text-sm font-medium"
                        animate={{ x: hoveredCard === template.id ? 4 : 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                      >
                        Get Started
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </motion.div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center"
          >
            {[
              { icon: BarChart3, label: "Market Reports", value: "10K+", description: "Generated" },
              { icon: Users, label: "Restaurants", value: "2.5K+", description: "Analyzed" },
              { icon: Globe, label: "Cities", value: "150+", description: "Covered" },
              { icon: Clock, label: "Time Saved", value: "80%", description: "On Average" },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-white"
              >
                <stat.icon className="w-8 h-8 mx-auto mb-4 text-blue-200" />
                <div className="text-3xl font-bold mb-2">{stat.value}</div>
                <div className="text-lg font-medium mb-1">{stat.label}</div>
                <div className="text-blue-200 text-sm">{stat.description}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gray-900 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-6">
              <span className="bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
                Ready to Transform Your Restaurant Business?
              </span>
            </h2>
            <p className="text-xl text-gray-300 dark:text-gray-300 mb-12 max-w-2xl mx-auto">
              Join thousands of restaurant owners who are already using AI-powered insights
              to make smarter business decisions and drive growth.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={onNavigateToResearch}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <BarChart3 className="w-5 h-5 mr-2" />
                Start Free Analysis
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onNavigateToChat}
                className="border-gray-300 hover:bg-gray-50 px-8 py-4 rounded-xl transition-all duration-300"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                Talk to AI Assistant
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Utensils className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-bold">BiteBase Intelligence</span>
              </div>
              <p className="text-gray-400 mb-4 max-w-md">
                AI-powered restaurant market research and business intelligence platform
                helping restaurant owners make data-driven decisions.
              </p>
              <div className="flex items-center space-x-4">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  <Shield className="w-3 h-3 mr-1" />
                  Enterprise Ready
                </Badge>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  <Star className="w-3 h-3 mr-1" />
                  AI-Powered
                </Badge>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Market Research</li>
                <li>AI Assistant</li>
                <li>Analytics Dashboard</li>
                <li>Reports</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li>About</li>
                <li>Documentation</li>
                <li>Support</li>
                <li>Privacy</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 BiteBase Intelligence. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;