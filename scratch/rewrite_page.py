import re

with open('web/src/app/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Responsive layout and structure changes
content = content.replace(
    'className="h-screen w-full bg-background flex flex-col lg:flex-row overflow-hidden font-sans"',
    'className="h-[100dvh] w-full bg-background flex flex-col md:flex-row overflow-hidden font-sans relative"'
)

content = content.replace(
    'className="w-full lg:w-[420px] h-[55vh] lg:h-full shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-border shadow-2xl z-20"',
    'className="w-full md:w-[350px] lg:w-[420px] h-[45vh] md:h-full shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-border shadow-2xl z-20 overflow-hidden"'
)

content = content.replace(
    '<h1 className="text-xl font-black tracking-tighter text-foreground">KHIDMAT<span className="text-primary">AI</span></h1>',
    '<h1 className="text-2xl font-black tracking-tighter text-foreground flex items-center gap-1.5"><span className="text-3xl font-normal leading-none" style={{fontFamily: \\\'system-ui, -apple-system, sans-serif\\\'}}>خدمت</span><span className="text-primary">AI</span></h1>'
)

# 2. Enter to submit
content = content.replace(
    'onChange={(e) => setInput(e.target.value)}',
    'onChange={(e) => setInput(e.target.value)}\n              onKeyDown={(e) => { if (e.key === \\\'Enter\\\') { e.preventDefault(); handleSearch(e as any); } }}'
)

# 3. Example Chips
chips_code = """          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide mb-2">
             <button type="button" onClick={() => setInput('AC repair G-13')} className="whitespace-nowrap px-3 py-1.5 bg-muted/10 rounded-full text-[10px] font-bold text-muted hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20">AC repair G-13</button>
             <button type="button" onClick={() => setInput('Plumber F-7 urgent')} className="whitespace-nowrap px-3 py-1.5 bg-muted/10 rounded-full text-[10px] font-bold text-muted hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20">Plumber F-7 urgent</button>
             <button type="button" onClick={() => setInput('Electrician I-8')} className="whitespace-nowrap px-3 py-1.5 bg-muted/10 rounded-full text-[10px] font-bold text-muted hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20">Electrician I-8</button>
          </div>"""

content = content.replace(
    '</form>',
    '</form>\\n' + chips_code
)

# 4. Footer
footer_code = """      <div className="hidden md:block absolute bottom-0 left-0 text-[10px] text-center text-muted p-2 w-[350px] lg:w-[420px] border-t border-border bg-background z-30 tracking-widest font-mono">
        BUILT FOR AI SEEKHO 2026 | POWERED BY GEMINI
      </div>"""
content = content.replace(
    '</div>\\n\\n      {/* Center Panel: Map */}',
    footer_code + '\\n    </div>\\n\\n      {/* Center Panel: Map */}'
)

# 5. TraceViewer responsive
content = content.replace(
    '<div className="w-full lg:w-[450px] hidden lg:block shrink-0 border-t lg:border-t-0">',
    '<div className={`fixed inset-0 top-auto h-[80vh] z-50 md:relative md:h-full md:w-[350px] lg:w-[450px] md:block shrink-0 border-t lg:border-t-0 bg-background transition-transform transform ${showMobileTrace ? \\\'translate-y-0\\\' : \\\'translate-y-full md:translate-y-0\\\'}`}>'
)

# Add showMobileTrace state
content = content.replace(
    'const [clarificationQuestion, setClarificationQuestion] = useState(\\\'\\\');',
    'const [clarificationQuestion, setClarificationQuestion] = useState(\\\'\\\');\\n  const [showMobileTrace, setShowMobileTrace] = useState(false);\\n  const [toast, setToast] = useState(\\\'\\\');\\n  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(\\\'\\\'), 4000); return () => clearTimeout(t); } }, [toast]);'
)

# Add Toast UI and Mobile Trace Button
toast_ui = """      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed top-4 right-4 z-[100] bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 size={16} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Trace Toggle */}
      <button 
        className="md:hidden fixed bottom-4 right-4 z-40 bg-foreground text-background px-4 py-3 rounded-full shadow-2xl font-bold text-xs flex items-center gap-2"
        onClick={() => setShowMobileTrace(!showMobileTrace)}
      >
        <Bot size={16} /> {showMobileTrace ? 'Hide Trace' : 'View AI Trace'}
      </button>"""

content = content.replace(
    '{/* Overlays */}',
    toast_ui + '\\n      {/* Overlays */}'
)

# 6. SVG Map Markers
content = content.replace(
    '{i + 1}',
    "{p.service_type === 'ac_technician' ? 'A' : p.service_type === 'plumber' ? 'P' : p.service_type === 'electrician' ? 'E' : i + 1}"
)

# 7. Demo Mode implementation
demo_code = """  const runDemo = async () => {
    setDemoRunning(true);
    setIsDemoMode(true);
    setShowMobileTrace(false);
    
    // Step 1: Typewriter (0s)
    const textToType = "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye";
    setInput('');
    for (let i = 0; i < textToType.length; i++) {
       setInput(prev => prev + textToType[i]);
       await new Promise(r => setTimeout(r, 40));
    }
    await new Promise(r => setTimeout(r, 500));
    
    // Step 2: Auto-submit (3s)
    setIsSearching(true);
    setTraces([]);
    setProviders([]);
    
    // Step 3: Intent & Matching (5s)
    await new Promise(r => setTimeout(r, 1000));
    setTraces([{ agent: 'IntentAgent', action: 'parse_request', confidence: 0.91, reasoning: 'Detected AC repair request in G-13 with high urgency.', fallback_triggered: false, fallback_reason: null, duration_ms: 820, timestamp: new Date().toISOString(), output: { service_type: 'ac_technician', location: 'G-13', urgency: 'high' }, input_summary: textToType }]);
    
    await new Promise(r => setTimeout(r, 2000));
    setTraces(prev => [...prev, { agent: 'MatchingAgent', action: 'rank_providers', confidence: 0.95, reasoning: 'Found 3 matching providers. Provider 1 has highest reliability score.', fallback_triggered: false, fallback_reason: null, duration_ms: 310, timestamp: new Date().toISOString(), output: { selected_provider: 'p1' }, input_summary: 'ac_technician in G-13' }]);
    
    const demoProviders = [
       { id: 'p1', name: 'Ali Raza', service_type: 'ac_technician', location: 'G-13', rating: 4.8, review_count: 210, on_time_score: 0.95, years_experience: 12, hourly_rate_pkr: 1400, specializations: ['General Maintenance'], certifications: ['Professional Excellence'], why_chosen: 'Highest reliability and matches requested sector.', score_breakdown: { rating: 0.24, on_time: 0.19, distance: 0.15, availability: 0.05, specialization: 0.10, cancellation: 0.09, price: 0.04 } },
       { id: 'p2', name: 'Usman Ghani', service_type: 'ac_technician', location: 'G-13', rating: 4.7, review_count: 150, on_time_score: 0.92, years_experience: 8, hourly_rate_pkr: 1200, specializations: ['Split AC'], certifications: [], why_chosen: 'Good alternative with slightly lower price.', score_breakdown: { rating: 0.22, on_time: 0.17, distance: 0.12, availability: 0.15, specialization: 0.08, cancellation: 0.09, price: 0.04 } },
       { id: 'p3', name: 'Muhammad Bilal', service_type: 'ac_technician', location: 'G-13', rating: 4.5, review_count: 85, on_time_score: 0.88, years_experience: 5, hourly_rate_pkr: 1000, specializations: ['Window AC'], certifications: [], why_chosen: 'Budget option.', score_breakdown: { rating: 0.20, on_time: 0.15, distance: 0.10, availability: 0.15, specialization: 0.07, cancellation: 0.08, price: 0.03 } }
    ];
    setProviders(demoProviders);
    
    // Step 4: Pricing (7s)
    await new Promise(r => setTimeout(r, 2000));
    setTraces(prev => [...prev, { agent: 'PricingAgent', action: 'generate_quote', confidence: 0.99, reasoning: 'Generated PKR 1,530 quote (base 1400 + complexity/urgency multiplier).', fallback_triggered: false, fallback_reason: null, duration_ms: 150, timestamp: new Date().toISOString(), output: { final_price: 1530 }, input_summary: 'Pricing for Ali Raza' }]);
    setIsSearching(false);
    
    // Step 5: Click Provider 1 (9s)
    await new Promise(r => setTimeout(r, 2000));
    setSelectedProvider(demoProviders[0]);
    setIsSidebarOpen(true);
    
    // Step 6: Booking Modal (11s)
    await new Promise(r => setTimeout(r, 2000));
    setIsSidebarOpen(false);
    setIsBookingModalOpen(true);
    setPricing({ base_price: 1400, final_price: 1530, currency: 'PKR', surge_multiplier: 1.1, urgency_markup: 130 });
    setServiceType('ac_technician');
    
    // Step 7: Confirm & Success (13s)
    await new Promise(r => setTimeout(r, 2000));
    setIsBookingModalOpen(false);
    setToast('Booking KHI-1234 confirmed. SMS sent to user.');
    
    // Step 8: Transition text (16s)
    await new Promise(r => setTimeout(r, 3000));
    setToast('Now watch what happens when things go wrong...');
    
    // Step 9: Scenario 2 (18s)
    await new Promise(r => setTimeout(r, 2000));
    setInput(DEMO_SCENARIOS[1].input);
    setTraces(DEMO_SCENARIOS[1].traces);
    setProviders(DEMO_SCENARIOS[1].providers);
    
    // Step 10: Scenario 5 (22s)
    await new Promise(r => setTimeout(r, 4000));
    setInput(DEMO_SCENARIOS[4].input);
    setTraces(DEMO_SCENARIOS[4].traces);
    setProviders(DEMO_SCENARIOS[4].providers);
    
    // Step 11: End (26s)
    await new Promise(r => setTimeout(r, 4000));
    setToast('Every decision transparent. Every action traceable. Powered by Antigravity.');
    
    setTimeout(() => {
      setDemoRunning(false);
      setIsDemoMode(false);
    }, 4000);
  };"""

# Replace the runDemo block
content = re.sub(r'  const runDemo = async \(\) => \{.*?\n  \};\n', demo_code + '\n', content, flags=re.DOTALL)

with open('web/src/app/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
