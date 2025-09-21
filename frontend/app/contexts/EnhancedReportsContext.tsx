"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StateGraph, Annotation, START, END } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";

// Enhanced types for LangGraph integration
export interface AgentStatus {
  id: string;
  name: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  progress: number;
  currentTask?: string;
  lastUpdate: Date;
  error?: string;
}

export interface ResearchParameters {
  restaurantType: string;
  cuisine: string;
  location: {
    address: string;
    lat: number;
    lng: number;
    radius: number;
  };
  budget: {
    min: number;
    max: number;
  };
  targetCustomers: string[];
  businessModel: 'dine_in' | 'delivery' | 'takeaway' | 'hybrid';
}

export interface MarketResearchState {
  messages: BaseMessage[];
  researchParameters?: ResearchParameters;
  agentStatuses: Record<string, AgentStatus>;
  currentPhase: 'initialization' | 'data_collection' | 'analysis' | 'report_generation' | 'completed';
  results: {
    productAnalysis?: any;
    placeAnalysis?: any;
    priceAnalysis?: any;
    promotionAnalysis?: any;
  };
  errors: string[];
  sessionId: string;
  startTime?: Date;
  endTime?: Date;
}

// LangGraph State Annotation
const MarketResearchStateAnnotation = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  researchParameters: Annotation<ResearchParameters | undefined>({
    reducer: (x, y) => y ?? x,
    default: () => undefined,
  }),
  agentStatuses: Annotation<Record<string, AgentStatus>>({
    reducer: (x, y) => ({ ...x, ...y }),
    default: () => ({}),
  }),
  currentPhase: Annotation<MarketResearchState['currentPhase']>({
    reducer: (x, y) => y ?? x,
    default: () => 'initialization',
  }),
  results: Annotation<MarketResearchState['results']>({
    reducer: (x, y) => ({ ...x, ...y }),
    default: () => ({}),
  }),
  errors: Annotation<string[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  sessionId: Annotation<string>({
    reducer: (x, y) => y ?? x,
    default: () => '',
  }),
  startTime: Annotation<Date | undefined>({
    reducer: (x, y) => y ?? x,
    default: () => undefined,
  }),
  endTime: Annotation<Date | undefined>({
    reducer: (x, y) => y ?? x,
    default: () => undefined,
  }),
});

export interface EnhancedReport {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'in_progress' | 'completed' | 'error';
  createdAt: Date;
  updatedAt: Date;
  researchParameters?: ResearchParameters;
  marketResearchState: MarketResearchState;
  chatHistory: ChatMessage[];
  researchData?: {
    marketOverview?: any;
    competitiveAnalysis?: any;
    customerDemographics?: any;
    locationIntelligence?: any;
    productAnalysis?: any;
    priceAnalysis?: any;
    promotionAnalysis?: any;
  };
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai' | 'system';
  timestamp: Date;
  agentId?: string;
  metadata?: {
    phase?: string;
    progress?: number;
    attachments?: any[];
  };
}

interface EnhancedReportsContextType {
  reports: EnhancedReport[];
  currentReport: EnhancedReport | null;
  stateGraph: StateGraph<typeof MarketResearchStateAnnotation.State> | null;
  
  // Report management
  createReport: (title: string, description: string, parameters?: ResearchParameters) => EnhancedReport;
  updateReport: (reportId: string, updates: Partial<EnhancedReport>) => void;
  deleteReport: (reportId: string) => void;
  setCurrentReport: (report: EnhancedReport | null) => void;
  getReportById: (reportId: string) => EnhancedReport | undefined;
  
  // Chat management
  addChatMessage: (reportId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  
  // LangGraph integration
  initializeStateGraph: () => Promise<void>;
  executeResearch: (reportId: string, parameters: ResearchParameters) => Promise<void>;
  updateAgentStatus: (reportId: string, agentId: string, status: Partial<AgentStatus>) => void;
  
  // Real-time updates
  subscribeToUpdates: (reportId: string, callback: (state: MarketResearchState) => void) => () => void;
}

const EnhancedReportsContext = createContext<EnhancedReportsContextType | undefined>(undefined);

export const useEnhancedReports = () => {
  const context = useContext(EnhancedReportsContext);
  if (!context) {
    throw new Error('useEnhancedReports must be used within an EnhancedReportsProvider');
  }
  return context;
};

interface EnhancedReportsProviderProps {
  children: ReactNode;
}

export const EnhancedReportsProvider: React.FC<EnhancedReportsProviderProps> = ({ children }) => {
  const [reports, setReports] = useState<EnhancedReport[]>([]);
  const [currentReport, setCurrentReport] = useState<EnhancedReport | null>(null);
  const [stateGraph, setStateGraph] = useState<StateGraph<typeof MarketResearchStateAnnotation.State> | null>(null);
  const [updateSubscriptions, setUpdateSubscriptions] = useState<Map<string, Set<(state: MarketResearchState) => void>>>(new Map());

  // Load reports from localStorage on mount
  useEffect(() => {
    const savedReports = localStorage.getItem('bitebase-enhanced-reports');
    if (savedReports) {
      try {
        const parsedReports = JSON.parse(savedReports).map((report: any) => ({
          ...report,
          createdAt: new Date(report.createdAt),
          updatedAt: new Date(report.updatedAt),
          chatHistory: report.chatHistory.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
          marketResearchState: {
            ...report.marketResearchState,
            startTime: report.marketResearchState.startTime ? new Date(report.marketResearchState.startTime) : undefined,
            endTime: report.marketResearchState.endTime ? new Date(report.marketResearchState.endTime) : undefined,
            agentStatuses: Object.fromEntries(
              Object.entries(report.marketResearchState.agentStatuses || {}).map(([key, status]: [string, any]) => [
                key,
                { ...status, lastUpdate: new Date(status.lastUpdate) }
              ])
            ),
          },
        }));
        setReports(parsedReports);
      } catch (error) {
        console.error('Failed to parse saved reports:', error);
      }
    }

    const savedCurrentReport = localStorage.getItem('bitebase-current-enhanced-report');
    if (savedCurrentReport) {
      try {
        const parsedReport = JSON.parse(savedCurrentReport);
        setCurrentReport({
          ...parsedReport,
          createdAt: new Date(parsedReport.createdAt),
          updatedAt: new Date(parsedReport.updatedAt),
          chatHistory: parsedReport.chatHistory.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        });
      } catch (error) {
        console.error('Failed to parse saved current report:', error);
      }
    }
  }, []);

  // Save reports to localStorage whenever reports change
  useEffect(() => {
    localStorage.setItem('bitebase-enhanced-reports', JSON.stringify(reports));
  }, [reports]);

  // Save current report to localStorage whenever it changes
  useEffect(() => {
    if (currentReport) {
      localStorage.setItem('bitebase-current-enhanced-report', JSON.stringify(currentReport));
    } else {
      localStorage.removeItem('bitebase-current-enhanced-report');
    }
  }, [currentReport]);

  const createReport = (title: string, description: string, parameters?: ResearchParameters): EnhancedReport => {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newReport: EnhancedReport = {
      id: Date.now().toString(),
      title,
      description,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
      researchParameters: parameters,
      marketResearchState: {
        messages: [],
        researchParameters: parameters,
        agentStatuses: {},
        currentPhase: 'initialization',
        results: {},
        errors: [],
        sessionId,
      },
      chatHistory: []
    };

    setReports(prev => [...prev, newReport]);
    setCurrentReport(newReport);
    return newReport;
  };

  const updateReport = (reportId: string, updates: Partial<EnhancedReport>) => {
    setReports(prev => prev.map(report => 
      report.id === reportId 
        ? { ...report, ...updates, updatedAt: new Date() }
        : report
    ));

    if (currentReport?.id === reportId) {
      setCurrentReport(prev => prev ? { ...prev, ...updates, updatedAt: new Date() } : null);
    }

    // Notify subscribers of state changes
    if (updates.marketResearchState) {
      const subscribers = updateSubscriptions.get(reportId);
      if (subscribers) {
        subscribers.forEach(callback => callback(updates.marketResearchState!));
      }
    }
  };

  const deleteReport = (reportId: string) => {
    setReports(prev => prev.filter(report => report.id !== reportId));
    if (currentReport?.id === reportId) {
      setCurrentReport(null);
    }
    // Clean up subscriptions
    updateSubscriptions.delete(reportId);
  };

  const addChatMessage = (reportId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };

    setReports(prev => prev.map(report => 
      report.id === reportId 
        ? { 
            ...report, 
            chatHistory: [...report.chatHistory, newMessage],
            updatedAt: new Date()
          }
        : report
    ));

    if (currentReport?.id === reportId) {
      setCurrentReport(prev => prev ? {
        ...prev,
        chatHistory: [...prev.chatHistory, newMessage],
        updatedAt: new Date()
      } : null);
    }
  };

  // LangGraph integration methods will be implemented in the next part
  const initializeStateGraph = async () => {
    // Implementation will be added in the next file edit
    console.log('Initializing StateGraph...');
  };

  const executeResearch = async (reportId: string, parameters: ResearchParameters) => {
    // Implementation will be added in the next file edit
    console.log('Executing research for report:', reportId);
  };

  const updateAgentStatus = (reportId: string, agentId: string, status: Partial<AgentStatus>) => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    const currentStatus = report.marketResearchState.agentStatuses[agentId] || {
      id: agentId,
      name: agentId,
      status: 'idle',
      progress: 0,
      lastUpdate: new Date(),
    };

    const updatedStatus = {
      ...currentStatus,
      ...status,
      lastUpdate: new Date(),
    };

    const updatedState = {
      ...report.marketResearchState,
      agentStatuses: {
        ...report.marketResearchState.agentStatuses,
        [agentId]: updatedStatus,
      },
    };

    updateReport(reportId, { marketResearchState: updatedState });
  };

  const subscribeToUpdates = (reportId: string, callback: (state: MarketResearchState) => void) => {
    if (!updateSubscriptions.has(reportId)) {
      updateSubscriptions.set(reportId, new Set());
    }
    updateSubscriptions.get(reportId)!.add(callback);

    return () => {
      const subscribers = updateSubscriptions.get(reportId);
      if (subscribers) {
        subscribers.delete(callback);
        if (subscribers.size === 0) {
          updateSubscriptions.delete(reportId);
        }
      }
    };
  };

  const value: EnhancedReportsContextType = {
    reports,
    currentReport,
    stateGraph,
    createReport,
    updateReport,
    deleteReport,
    setCurrentReport,
    getReportById: (reportId: string) => reports.find(r => r.id === reportId),
    addChatMessage,
    initializeStateGraph,
    executeResearch,
    updateAgentStatus,
    subscribeToUpdates,
  };

  return (
    <EnhancedReportsContext.Provider value={value}>
      {children}
    </EnhancedReportsContext.Provider>
  );
};
