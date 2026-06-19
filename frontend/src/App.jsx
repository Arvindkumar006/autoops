import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Ticket, 
  Users, 
  Terminal, 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  FileText, 
  Send, 
  Check, 
  Sparkles, 
  Activity, 
  ExternalLink 
} from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

// Predefined Email Templates for Simulation
const TEMPLATES = [
  {
    name: 'Billing Dispute',
    sender: 'customer.finance@acme.com',
    senderName: 'Sarah Jenkins',
    subject: 'Double charge on subscription invoice #INV-492',
    body: 'Hi AutoOps team, I noticed that my card was charged twice ($199 each) on June 15th for our subscription. Please look into this and issue a refund for the second transaction immediately. This is quite urgent.'
  },
  {
    name: 'Technical Bug',
    sender: 'dev.lead@techcorp.io',
    senderName: 'Marcus Chen',
    subject: 'Cannot login: 500 Internal Server Error in console',
    body: 'Hey support, every time our team attempts to log in via Google SSO on the main page, the screen blankouts and we see a 500 Server Error in our browser devtools. We are currently blocked from accessing our projects. Please help ASAP!'
  },
  {
    name: 'Sales Pre-Sales Query',
    sender: 'ventures.dir@globalgroup.com',
    senderName: 'Elena Rostova',
    subject: 'Enterprise pricing quote request for 150 users',
    body: 'Hello, we are evaluating AutoOps AI for our automation pipeline. We have a team of 150 operators and would like to get a formal quote, pricing discounts, and schedule a live product demonstration sometime this week. Thanks.'
  },
  {
    name: 'General Query',
    sender: 'guest.user@mailbox.net',
    senderName: 'David Miller',
    subject: 'Questions about self-hosting or VPC deployment options',
    body: 'Hi, does AutoOps AI support on-premise self-hosting or deployment in a private AWS VPC, or is it strictly a multi-tenant cloud SaaS? We have strict data storage requirements. Thank you.'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dashboard & List State
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    total_tickets: 0,
    resolved_tickets: 0,
    open_tickets: 0,
    total_customers: 0,
    avg_handling_reduction: '0%',
    hours_saved: 0,
    categories: { billing: 0, technical: 0, sales: 0, general: 0 },
    priorities: { low: 0, medium: 0, high: 0, urgent: 0 }
  });

  // Selected ticket for side-drawer
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Simulation Form State
  const [formData, setFormData] = useState({
    email_sender: '',
    email_sender_name: '',
    email_subject: '',
    email_body: ''
  });
  
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSteps, setSimulationSteps] = useState([]);
  const [simulationResult, setSimulationResult] = useState(null);

  // App global statuses
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [ticketsRes, customersRes, logsRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/tickets`),
        axios.get(`${API_BASE}/customers`),
        axios.get(`${API_BASE}/logs`),
        axios.get(`${API_BASE}/stats`)
      ]);
      setTickets(ticketsRes.data);
      setCustomers(customersRes.data);
      setLogs(logsRes.data);
      setStats(statsRes.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Backend API offline. Make sure the FastAPI server is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll stats and logs every 10 seconds for real-time vibe
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const selectTemplate = (tpl) => {
    setFormData({
      email_sender: tpl.sender,
      email_sender_name: tpl.senderName,
      email_subject: tpl.subject,
      email_body: tpl.body
    });
    setSimulationResult(null);
    setSimulationSteps([]);
  };

  const handleSimulateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email_sender || !formData.email_subject || !formData.email_body) {
      alert('Please fill out email sender, subject, and body.');
      return;
    }

    setIsSimulating(true);
    setSimulationResult(null);
    setSimulationSteps([]);

    // Step-by-step UI animation helper
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    
    try {
      setSimulationSteps([
        { id: 1, name: 'Email Intake Listener', desc: 'New email event captured from IMAP channel.', status: 'processing' }
      ]);
      await sleep(1000);
      
      setSimulationSteps(prev => [
        { ...prev[0], status: 'success' },
        { id: 2, name: 'AI NLP Extraction', desc: 'Running extraction of category, priority, and sentiment indicators.', status: 'processing' }
      ]);
      await sleep(1500);

      // Trigger actual endpoint execution
      const res = await axios.post(`${API_BASE}/workflow/run`, {
        email_sender: formData.email_sender,
        email_sender_name: formData.email_sender_name,
        email_subject: formData.email_subject,
        email_body: formData.email_body
      });

      const workResult = res.data;

      setSimulationSteps(prev => [
        prev[0],
        { ...prev[1], desc: `Extracted: [Category: ${workResult.analysis.category.toUpperCase()}, Priority: ${workResult.analysis.priority.toUpperCase()}]`, status: 'success' },
        { id: 3, name: 'Identity Resolution (CRM Sync)', desc: 'Matching email address in contacts database...', status: 'processing' }
      ]);
      await sleep(1000);

      setSimulationSteps(prev => [
        prev[0],
        prev[1],
        { ...prev[2], desc: `Matched email. Customer Profile: "${workResult.customer.name}" (ID: ${workResult.customer.id}).`, status: 'success' },
        { id: 4, name: 'Ticket Registration', desc: 'Registering support incident logs...', status: 'processing' }
      ]);
      await sleep(1000);

      setSimulationSteps(prev => [
        prev[0],
        prev[1],
        prev[2],
        { ...prev[3], desc: `Registered Ticket #${workResult.ticket.id} with status 'open'.`, status: 'success' },
        { id: 5, name: 'Draft Response Engine', desc: 'Constructing context-aware automated response reply...', status: 'processing' }
      ]);
      await sleep(1200);

      setSimulationSteps(prev => [
        prev[0],
        prev[1],
        prev[2],
        prev[3],
        { ...prev[4], desc: `Reply staged. Character count: ${workResult.ticket.interactions?.[0]?.response?.length || 180}`, status: 'success' },
        { id: 6, name: 'Integration Dispatch (Slack/Email)', desc: 'Broadcasting webhook notifications to corporate messaging...', status: 'processing' }
      ]);
      await sleep(1000);

      setSimulationSteps(prev => [
        prev[0],
        prev[1],
        prev[2],
        prev[3],
        prev[4],
        { ...prev[5], desc: 'Slack channel #ops-alerts notified. Action items broadcasted.', status: 'success' }
      ]);
      
      setSimulationResult(workResult);
      fetchData(); // Refresh tables
    } catch (err) {
      console.error(err);
      setSimulationSteps(prev => {
        const copy = [...prev];
        if (copy.length > 0) {
          copy[copy.length - 1].status = 'error';
          copy[copy.length - 1].desc = 'Execution failed. Check backend console logs.';
        }
        return copy;
      });
      setError('Failed running simulator. Verify backend connection.');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleResolveTicket = async (ticketId) => {
    try {
      const res = await axios.post(`${API_BASE}/tickets/${ticketId}/resolve`);
      // Update local state
      setTickets(prev => prev.map(t => t.id === ticketId ? res.data : t));
      if (selectedTicket && selectedTicket.id === ticketId) {
        // Reread ticket details
        const detailedRes = await axios.get(`${API_BASE}/tickets/${ticketId}`);
        setSelectedTicket(detailedRes.data);
      }
      fetchData();
    } catch (err) {
      console.error('Error resolving ticket:', err);
    }
  };

  const openTicketDetails = async (ticket) => {
    try {
      const res = await axios.get(`${API_BASE}/tickets/${ticket.id}`);
      setSelectedTicket(res.data);
    } catch (err) {
      console.error('Error loading ticket details:', err);
      // Fallback to list details
      setSelectedTicket(ticket);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              <Sparkles className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-wide">AutoOps AI</h1>
              <span className="text-xs text-slate-400 font-mono">AUTONOMOUS V2.0</span>
            </div>
          </div>
          
          <nav className="p-4 space-y-1">
            <button 
              onClick={() => { setActiveTab('dashboard'); setSelectedTicket(null); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard Overview</span>
            </button>

            <button 
              onClick={() => { setActiveTab('simulate'); setSelectedTicket(null); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'simulate' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'}`}
            >
              <Play className="w-5 h-5" />
              <span>Simulate Intake</span>
            </button>

            <button 
              onClick={() => { setActiveTab('tickets'); setSelectedTicket(null); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'tickets' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'}`}
            >
              <Ticket className="w-5 h-5" />
              <span>Support Tickets</span>
              {stats.open_tickets > 0 && (
                <span className="ml-auto bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs px-2 py-0.5 rounded-full font-mono font-bold">
                  {stats.open_tickets}
                </span>
              )}
            </button>

            <button 
              onClick={() => { setActiveTab('customers'); setSelectedTicket(null); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'customers' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'}`}
            >
              <Users className="w-5 h-5" />
              <span>Resolved CRM Profiles</span>
            </button>

            <button 
              onClick={() => { setActiveTab('logs'); setSelectedTicket(null); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'logs' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'}`}
            >
              <Terminal className="w-5 h-5" />
              <span>Audit Trail Logs</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 flex items-center space-x-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <div className="text-xs">
              <p className="font-semibold text-slate-300">Intake Listener</p>
              <p className="text-slate-500 font-mono">IMAP Port 993 Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-8 flex items-center justify-between z-10">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-semibold text-slate-300">Workflow Target:</span>
            <div className="bg-slate-800 text-slate-300 px-3 py-1 rounded border border-slate-700 text-xs font-mono">
              CRM + Helpdesk Automations
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {error ? (
              <div className="bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs px-3 py-1 rounded-md flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Backend API offline</span>
              </div>
            ) : (
              <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-3 py-1 rounded-md flex items-center space-x-2 font-medium">
                <CheckCircle className="w-4 h-4" />
                <span>Core Engine Online</span>
              </div>
            )}
            
            <button 
              onClick={fetchData}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
            >
              Force Sync
            </button>
          </div>
        </header>

        {/* Dynamic Panels */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* Analytics Header Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Ticket className="w-16 h-16" />
                  </div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Tickets Created</p>
                  <p className="text-3xl font-bold mt-2 text-white font-mono">{stats.total_tickets}</p>
                  <div className="mt-3 flex items-center text-xs text-slate-500">
                    <span className="text-emerald-400 font-semibold mr-1.5 flex items-center">
                      <Sparkles className="w-3 h-3 mr-0.5" /> 100%
                    </span>
                    <span>resolved by AutoOps</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Active Open Queue</p>
                  <p className="text-3xl font-bold mt-2 text-white font-mono">{stats.open_tickets}</p>
                  <div className="mt-3 flex items-center text-xs text-slate-500">
                    <span className="text-amber-400 font-semibold mr-1.5">Pending Action</span>
                    <span>requires operator review</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Avg AHT Response Drop</p>
                  <p className="text-3xl font-bold mt-2 text-emerald-400 font-mono">{stats.avg_handling_reduction}</p>
                  <div className="mt-3 flex items-center text-xs text-slate-500">
                    <span className="text-emerald-400 font-semibold mr-1.5">SLA Optimized</span>
                    <span>compared to manual queues</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Operator Hours Saved</p>
                  <p className="text-3xl font-bold mt-2 text-white font-mono">{stats.hours_saved} hrs</p>
                  <div className="mt-3 flex items-center text-xs text-slate-500">
                    <span className="text-slate-400 font-semibold mr-1.5">1.5 hrs / ticket</span>
                    <span>human handling rate value</span>
                  </div>
                </div>
                
              </div>

              {/* Main Dash Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Column 1: Live Activity Feed */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col h-[500px]">
                  <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                      <h2 className="font-bold text-slate-200">Real-Time Autonomous Agent Feed</h2>
                    </div>
                    <span className="text-xs font-mono text-slate-500">showing last 8 logs</span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                    {logs.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-500">
                        <Terminal className="w-8 h-8 mb-2 opacity-30" />
                        <p className="text-sm">No agent events logged yet.</p>
                        <p className="text-xs mt-1">Use the "Simulate Intake" tab to trigger the agent.</p>
                      </div>
                    ) : (
                      logs.slice(0, 8).map((log, idx) => (
                        <div key={log.id || idx} className="bg-slate-950 p-4 rounded-lg border border-slate-800 hover:border-slate-700 transition flex items-start space-x-3.5">
                          {log.status === 'SUCCESS' ? (
                            <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                          ) : log.status === 'WARNING' ? (
                            <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold text-slate-300">{log.step_name}</h4>
                              <span className="text-[10px] font-mono text-slate-500">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{log.description}</p>
                            {log.ticket_id && (
                              <button 
                                onClick={() => openTicketDetails({ id: log.ticket_id })}
                                className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold mt-2 flex items-center space-x-1"
                              >
                                <span>Inspect Associated Ticket #{log.ticket_id}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Column 2: Distribution Insights */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-[500px] flex flex-col">
                  <div className="mb-6 border-b border-slate-800 pb-3">
                    <h2 className="font-bold text-slate-200">Category & Intent Breakdown</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Distribution of autonomous resolutions</p>
                  </div>

                  <div className="flex-1 space-y-6 overflow-y-auto">
                    {/* Categories Progress Bars */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Categories</h3>
                      
                      {Object.entries(stats.categories).map(([cat, val]) => {
                        const total = stats.total_tickets || 1;
                        const percent = Math.round((val / total) * 100);
                        const colorsMap = {
                          billing: 'bg-amber-500',
                          technical: 'bg-purple-500',
                          sales: 'bg-emerald-500',
                          general: 'bg-blue-500'
                        };
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="capitalize text-slate-300">{cat}</span>
                              <span className="text-slate-400">{val} tickets ({percent}%)</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${colorsMap[cat] || 'bg-slate-500'}`} 
                                style={{ width: `${percent}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Priority Breakdown Cards */}
                    <div className="space-y-3 pt-4 border-t border-slate-850">
                      <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Queue Priority Slices</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">Urgent & High</p>
                          <p className="text-lg font-bold text-rose-400 font-mono mt-0.5">
                            {stats.priorities.urgent + stats.priorities.high}
                          </p>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                          <p className="text-[10px] text-slate-500 uppercase font-semibold">Medium & Low</p>
                          <p className="text-lg font-bold text-slate-400 font-mono mt-0.5">
                            {stats.priorities.medium + stats.priorities.low}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )}

          {/* SIMULATE INTAKE TAB */}
          {activeTab === 'simulate' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
              
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
                  <Play className="w-5 h-5 text-emerald-400" />
                  <span>Autonomous Intake Simulation</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Choose a mock customer email template below, edit if necessary, then click run to witness the AI Agent process it end-to-end.
                </p>
                
                {/* Template Chips */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.name}
                      onClick={() => selectTemplate(tpl)}
                      className="bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-300 transition text-left"
                    >
                      <span className="block text-emerald-400 text-[10px] uppercase font-bold tracking-wider mb-0.5">Template</span>
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Input Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <form onSubmit={handleSimulateSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="font-bold text-slate-200 border-b border-slate-800 pb-2 mb-2">Simulated Email Draft</h3>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Customer Name</label>
                    <input 
                      type="text" 
                      value={formData.email_sender_name} 
                      onChange={(e) => setFormData(prev => ({ ...prev, email_sender_name: e.target.value }))}
                      placeholder="e.g. John Doe"
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Customer Email Address</label>
                    <input 
                      type="email" 
                      value={formData.email_sender} 
                      onChange={(e) => setFormData(prev => ({ ...prev, email_sender: e.target.value }))}
                      placeholder="e.g. customer@company.com"
                      required
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Subject Title</label>
                    <input 
                      type="text" 
                      value={formData.email_subject} 
                      onChange={(e) => setFormData(prev => ({ ...prev, email_subject: e.target.value }))}
                      placeholder="e.g. Requesting help..."
                      required
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Body Text</label>
                    <textarea 
                      value={formData.email_body} 
                      onChange={(e) => setFormData(prev => ({ ...prev, email_body: e.target.value }))}
                      placeholder="Write email contents here..."
                      rows={5}
                      required
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 resize-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSimulating}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-slate-950 font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition cursor-pointer shadow-lg shadow-emerald-500/10"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{isSimulating ? 'Executing Pipeline...' : 'Run AutoOps AI Agent'}</span>
                  </button>
                </form>

                {/* Workflow Simulation Tracker */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
                  <h3 className="font-bold text-slate-200 border-b border-slate-800 pb-2 mb-4">Pipeline Execution Steps</h3>
                  
                  {simulationSteps.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                      <Activity className="w-10 h-10 mb-2 opacity-25" />
                      <p className="text-sm">Ready to execute.</p>
                      <p className="text-xs mt-1">Populate form parameters and click run.</p>
                    </div>
                  ) : (
                    <div className="flex-1 space-y-4 overflow-y-auto">
                      {simulationSteps.map((step) => (
                        <div key={step.id} className="flex items-start space-x-3.5">
                          <div className="mt-0.5 shrink-0">
                            {step.status === 'success' ? (
                              <div className="bg-emerald-500/10 border border-emerald-500/25 p-1 rounded-full text-emerald-400">
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            ) : step.status === 'error' ? (
                              <div className="bg-rose-500/10 border border-rose-500/25 p-1 rounded-full text-rose-400">
                                <XCircle className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-200">{step.name}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Simulation Output Result Box */}
              {simulationResult && (
                <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-6 space-y-6 animate-slideUp">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-bold text-slate-200">Execution Result (Ticket #{simulationResult.ticket.id})</h3>
                    </div>
                    <span className="bg-emerald-500/25 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 uppercase">
                      Resolved Autonomous
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-850">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Intent Extract</p>
                      <div className="mt-2.5 space-y-1.5 font-mono text-xs">
                        <p className="text-slate-300">Category: <span className="text-emerald-400 font-bold capitalize">{simulationResult.analysis.category}</span></p>
                        <p className="text-slate-300">Priority: <span className="text-amber-400 font-bold capitalize">{simulationResult.analysis.priority}</span></p>
                        <p className="text-slate-300">Sentiment: <span className="text-rose-400 font-bold capitalize">{simulationResult.analysis.sentiment}</span></p>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 md:col-span-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Issue Summary</p>
                      <p className="text-slate-300 mt-2 italic text-xs leading-relaxed">
                        "{simulationResult.analysis.summary}"
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase">Staged AI Draft Reply</p>
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {simulationResult.analysis.draft_reply}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-850">
                    <p className="text-[10px] text-slate-500 uppercase font-semibold">Slack Dispatch Mock Body</p>
                    <p className="text-[11px] text-amber-400 mt-1 font-mono">
                      [Slack Dispatch OK] 🚨 AutoOps Alert: New {simulationResult.analysis.priority} ticket #{simulationResult.ticket.id} created for {simulationResult.customer.name}. Category: {simulationResult.analysis.category}.
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TICKETS TAB */}
          {activeTab === 'tickets' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Support Incidents CRM</h2>
                  <p className="text-xs text-slate-400">Manage all tickets and active agent drafts</p>
                </div>
              </div>

              {tickets.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
                  <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-semibold">No support tickets registered</p>
                  <p className="text-xs mt-1">Use the simulator to dispatch customer request events.</p>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-850/50 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">ID</th>
                        <th className="py-4 px-6">Customer</th>
                        <th className="py-4 px-6">Category</th>
                        <th className="py-4 px-6">Priority</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6">Date</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm text-slate-300">
                      {tickets.map((t) => (
                        <tr 
                          key={t.id} 
                          className="hover:bg-slate-850/30 transition cursor-pointer"
                          onClick={() => openTicketDetails(t)}
                        >
                          <td className="py-4 px-6 font-mono text-emerald-400">#{t.id}</td>
                          <td className="py-4 px-6">
                            <div>
                              <p className="font-semibold text-slate-200">{t.customer?.name || 'Unknown'}</p>
                              <p className="text-xs text-slate-500 font-mono">{t.customer?.email}</p>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                              t.category === 'billing' ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' :
                              t.category === 'technical' ? 'bg-purple-500/10 text-purple-400 border-purple-500/25' :
                              t.category === 'sales' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' :
                              'bg-blue-500/10 text-blue-400 border-blue-500/25'
                            }`}>
                              {t.category}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              t.priority === 'urgent' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                              t.priority === 'high' ? 'bg-rose-500/10 text-rose-300' :
                              t.priority === 'medium' ? 'bg-amber-500/10 text-amber-300' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {t.priority}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-block text-xs font-semibold rounded-full px-2.5 py-0.5 ${
                              t.status === 'open' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'
                            }`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-500 font-mono">
                            {new Date(t.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                            {t.status === 'open' ? (
                              <button 
                                onClick={() => handleResolveTicket(t.id)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                              >
                                Resolve
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500 flex items-center justify-end space-x-1">
                                <Check className="w-3.5 h-3.5" />
                                <span>Closed</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}

          {/* CUSTOMERS TAB */}
          {activeTab === 'customers' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div>
                <h2 className="text-lg font-bold text-slate-100">CRM Contacts</h2>
                <p className="text-xs text-slate-400">Customer records synchronized by AutoOps incoming webhooks</p>
              </div>

              {customers.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-semibold">No customer records in database</p>
                  <p className="text-xs mt-1">Customer profiles are created automatically upon email intake.</p>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-850/50 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">Name</th>
                        <th className="py-4 px-6">Email Address</th>
                        <th className="py-4 px-6">Company / Source</th>
                        <th className="py-4 px-6">Created On</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm text-slate-300">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-850/30 transition">
                          <td className="py-4 px-6 font-semibold text-slate-200">{c.name}</td>
                          <td className="py-4 px-6 font-mono text-slate-400 text-xs">{c.email}</td>
                          <td className="py-4 px-6 text-slate-400">{c.company || 'External Intake'}</td>
                          <td className="py-4 px-6 text-xs text-slate-500 font-mono">
                            {new Date(c.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === 'logs' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div>
                <h2 className="text-lg font-bold text-slate-100">Audit Trail</h2>
                <p className="text-xs text-slate-400">Full operational step logging for the autonomous workflow agent</p>
              </div>

              {logs.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
                  <Terminal className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-semibold">No operational steps logged</p>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="bg-slate-850/50 border-b border-slate-800 px-6 py-4 flex items-center justify-between text-xs text-slate-400 font-semibold uppercase">
                    <span>Step Operations</span>
                    <span>Status / Date</span>
                  </div>
                  <div className="divide-y divide-slate-800 font-mono text-xs text-slate-300">
                    {logs.map((l, idx) => (
                      <div key={l.id || idx} className="py-4 px-6 hover:bg-slate-850/30 transition flex justify-between items-start space-x-6">
                        <div className="space-y-1">
                          <p className="text-emerald-400 font-semibold">{l.step_name}</p>
                          <p className="text-slate-400 leading-relaxed text-[11px] max-w-2xl">{l.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            l.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {l.status}
                          </span>
                          <p className="text-[10px] text-slate-500 mt-1">{new Date(l.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </main>

      {/* Selected Ticket Drawer (Detailed Inspection) */}
      {selectedTicket && (
        <div className="w-96 bg-slate-900 border-l border-slate-800 flex flex-col h-full shadow-2xl relative animate-slideLeft">
          
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-slate-200">Incident Details #{selectedTicket.id}</h3>
            <button 
              onClick={() => setSelectedTicket(null)}
              className="text-slate-500 hover:text-slate-300 transition text-sm cursor-pointer font-bold"
            >
              ✕ Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Status Pills */}
            <div className="flex space-x-2.5">
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded border uppercase ${
                selectedTicket.category === 'billing' ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' :
                selectedTicket.category === 'technical' ? 'bg-purple-500/10 text-purple-400 border-purple-500/25' :
                selectedTicket.category === 'sales' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' :
                'bg-blue-500/10 text-blue-400 border-blue-500/25'
              }`}>
                {selectedTicket.category}
              </span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded border uppercase ${
                selectedTicket.priority === 'urgent' ? 'bg-rose-500/10 text-rose-400 border-rose-500/25' :
                selectedTicket.priority === 'high' ? 'bg-rose-500/10 text-rose-300 border-rose-500/15' :
                selectedTicket.priority === 'medium' ? 'bg-amber-500/10 text-amber-300 border-amber-500/15' :
                'bg-slate-800 text-slate-400'
              }`}>
                {selectedTicket.priority}
              </span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase border ${
                selectedTicket.status === 'open' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-transparent'
              }`}>
                {selectedTicket.status}
              </span>
            </div>

            {/* Customer Contact Details */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 space-y-1">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">CRM Profile Link</p>
              <p className="text-sm font-bold text-slate-200">{selectedTicket.customer?.name || 'Unknown'}</p>
              <p className="text-xs text-slate-400 font-mono">{selectedTicket.customer?.email}</p>
              <p className="text-xs text-slate-500">{selectedTicket.customer?.company || 'External Client'}</p>
            </div>

            {/* Email Body */}
            <div className="space-y-1.5">
              <p className="text-[10px] text-slate-500 uppercase font-semibold">Email Subject & Body</p>
              <h4 className="text-sm font-semibold text-slate-300">{selectedTicket.title}</h4>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                {selectedTicket.description}
              </div>
            </div>

            {/* Staged response */}
            {selectedTicket.interactions?.[0] && (
              <div className="space-y-1.5">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Staged AI Draft Reply</p>
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 font-mono text-xs text-emerald-400 whitespace-pre-wrap leading-relaxed">
                  {selectedTicket.interactions[0].response}
                </div>
              </div>
            )}

            {/* Local Logs for this specific ticket */}
            {selectedTicket.logs && selectedTicket.logs.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Incident Resolution Trail</p>
                <div className="space-y-3 font-mono text-[10px] text-slate-400">
                  {selectedTicket.logs.map((log) => (
                    <div key={log.id} className="border-l-2 border-emerald-500/30 pl-3.5 space-y-0.5">
                      <p className="font-semibold text-slate-300 flex items-center space-x-1">
                        <span>{log.step_name}</span>
                        <span className="text-[9px] text-slate-500">
                          - {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </p>
                      <p className="text-slate-400 leading-normal">{log.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          <div className="p-6 border-t border-slate-800 bg-slate-950 flex space-x-3">
            {selectedTicket.status === 'open' ? (
              <>
                <button 
                  onClick={() => handleResolveTicket(selectedTicket.id)}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2 rounded-lg text-sm transition"
                >
                  Approve & Close Ticket
                </button>
              </>
            ) : (
              <div className="flex-1 text-center bg-slate-850 text-slate-500 py-2.5 rounded-lg border border-slate-800 text-xs font-semibold flex items-center justify-center space-x-2">
                <Check className="w-4 h-4 text-slate-500" />
                <span>Ticket Closed</span>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
