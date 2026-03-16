import React, { useState, useEffect, useRef } from 'react';
import { Mail, Phone, MapPin, Youtube, Facebook, Instagram, ChevronRight, Menu, X, Award, Target, Users, Printer, Share2 } from 'lucide-react';

const App = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 브라우저 인쇄 기능을 호출하는 함수
  const handlePrint = () => {
    window.print();
  };

  const candidate = {
    name: "아더 스털링 (Arthur Sterling)",
    slogan: "미래를 향한 비전, 공동체에 뿌리를 두다",
    description: "우리는 함께 더 나은 내일을 만들 수 있습니다. 모든 세대를 위한 변화, 지금 시작합니다.",
    email: "info@sterlingforstate.com",
    phone: "(888) 012-3456",
    address: "서울특별시 영등포구 국회대로",
    careers: [
      { year: "2024", title: "현) 미래전략연구소 소장", desc: "국가 디지털 전환 및 보안 정책 수립 주도" },
      { year: "2022", title: "전) 지역사회 혁신 위원회 위원장", desc: "지역 균형 발전 프로젝트 및 시민 참여 플랫폼 구축" },
      { year: "2018", title: "전) 데이터 프라이버시 협회 고문", desc: "시민의 디지털 권익 보호를 위한 법률 자문" }
    ],
    news: [
      { id: 1, category: "보도자료", date: "2024.05.15", title: "경제 활성화 계획 발표: 지역 경제의 새로운 도약", img: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=800" },
      { id: 2, category: "정책", date: "2024.05.12", title: "디지털 격차 해소: 2024 스마트 교육 시스템 구축", img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800" },
      { id: 3, category: "현장소식", date: "2024.05.08", title: "전통시장 방문: 소상공인의 목소리를 듣다", img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800" }
    ]
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden">
      {/* 인쇄 전용 스타일 설정: 인쇄 시에도 디자인이 깨지지 않게 보존 */}
      <style>{`
        @media print {
          nav, .print-hidden { display: none !important; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-break { break-inside: avoid; }
          @page { margin: 0; size: auto; }
          .h-screen { height: 100vh !important; position: relative !important; }
          .rounded-[2.5rem] { border-radius: 1.5rem !important; } /* 인쇄 시 너무 둥근 모서리 조정 */
        }
      `}</style>

      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'} print-hidden`}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className={`text-xl font-black flex items-center gap-2 tracking-tighter transition-colors duration-500 ${scrolled ? 'text-blue-700' : 'text-white'}`}>
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              <span className="text-sm">🏛️</span>
            </div>
            {candidate.name.split(' (')[0]}
          </div>
          
          <div className="hidden md:flex gap-8 items-center font-semibold text-sm">
            {['소개', '공약', '활동내역'].map((item) => (
              <a key={item} href="#" className={`${scrolled ? 'text-slate-600' : 'text-white/80'} hover:text-blue-500 transition-colors uppercase tracking-widest`}>{item}</a>
            ))}
            
            <button 
              onClick={handlePrint}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all border ${scrolled ? 'border-blue-100 text-blue-600 hover:bg-blue-50' : 'border-white/20 text-white hover:bg-white/10'}`}
            >
              <Printer size={16} /> 고화질 저장 (PDF)
            </button>

            <button className="bg-blue-600 text-white px-7 py-2.5 rounded-full font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-95 transition-transform">
              후원하기
            </button>
          </div>

          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="text-slate-900" /> : <Menu className={scrolled ? 'text-slate-900' : 'text-white'} />}
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main ref={contentRef}>
        {/* Hero Section (이전의 화려한 배경 유지) */}
        <section className="relative h-screen flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&q=80&w=2000" 
              className="w-full h-full object-cover scale-105"
              alt="Hero Background"
            />
            <div className="absolute inset-0 bg-slate-950/60"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
          </div>

          <div className="container mx-auto px-6 relative z-10 text-white">
            <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <div className="inline-block px-4 py-1.5 bg-blue-600/20 backdrop-blur-md border border-blue-500/30 rounded-full text-blue-400 text-sm font-bold tracking-widest uppercase">
                2024 Campaign for Change
              </div>
              <h1 className="text-6xl md:text-8xl font-black leading-[1.1] tracking-tight">
                {candidate.slogan}
              </h1>
              <p className="text-xl md:text-2xl text-white/70 font-light leading-relaxed max-w-xl">
                {candidate.description}
              </p>
              <div className="flex flex-col sm:flex-row gap-5 pt-4 print-hidden">
                <button className="bg-blue-600 text-white px-10 py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/40 group">
                  캠페인 참여하기 <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-white/20 transition-all">
                  비전 선언문 보기
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Profile & Timeline Section (이전의 레이아웃 복구) */}
        <section className="py-32 bg-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-slate-50 -z-10 skew-x-[-5deg] translate-x-20"></div>

          <div className="container mx-auto px-6">
            <div className="flex flex-col lg:flex-row gap-20 items-stretch">
              
              <div className="lg:w-[40%] flex flex-col">
                <div className="mb-10">
                  <span className="text-blue-600 font-black tracking-widest text-sm uppercase mb-4 block">Candidate Profile</span>
                  <h2 className="text-5xl font-black leading-tight mb-6">
                    성실한 발걸음,<br/>
                    <span className="text-blue-600">준비된 리더</span>
                  </h2>
                  <p className="text-slate-500 text-lg leading-relaxed max-w-md">
                    풍부한 경험과 전문성을 바탕으로 우리 지역의 가치를 높이겠습니다. 말보다 행동으로 증명해온 시간을 확인하십시오.
                  </p>
                </div>
                
                <div className="relative mt-8 no-break">
                  <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-slate-50 group">
                    <img 
                      src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=800" 
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" 
                      alt="Portrait"
                    />
                  </div>
                </div>
              </div>
              
              <div className="lg:w-[60%] flex flex-col">
                <div className="relative pl-8 space-y-12 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {candidate.careers.map((item, idx) => (
                    <div key={idx} className="relative group no-break">
                      <div className="absolute -left-[35px] top-1.5 w-4 h-4 rounded-full border-4 border-white bg-slate-300 group-hover:bg-blue-600 transition-all duration-300 shadow-sm"></div>
                      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm group-hover:shadow-xl transition-all duration-300">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                          <span className="text-3xl font-black text-slate-200 group-hover:text-blue-100 transition-colors">{item.year}</span>
                          <span className="p-1.5 bg-slate-50 rounded-lg text-slate-400 group-hover:text-blue-500 transition-colors"><Award size={18}/></span>
                        </div>
                        <h4 className="text-xl font-bold text-slate-800 mb-2">{item.title}</h4>
                        <p className="text-slate-500 leading-relaxed text-sm">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* 검은색 강조 배너 복구 */}
                <div className="mt-16 bg-slate-900 rounded-[2.5rem] p-10 md:p-14 text-white relative overflow-hidden group no-break">
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full text-blue-400 text-xs font-black uppercase tracking-tighter mb-8">
                      <Target size={14}/> Core Value
                    </div>
                    <h3 className="text-4xl font-black mb-6 leading-tight">왜 {candidate.name.split(' (')[0]}인가?</h3>
                    <p className="text-white/60 text-lg mb-10 max-w-md leading-relaxed">
                      데이터 보안과 시민의 권리를 위해 평생을 바쳤습니다. 이제 그 <span className="text-white font-bold underline decoration-blue-500 decoration-2 underline-offset-4">독보적인 전문성</span>을 우리 지역의 혁신을 위해 쓰고 싶습니다.
                    </p>
                    <button className="group/btn inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 print-hidden">
                      전체 공약 상세보기 <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                  <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full -mr-20 -mt-20 blur-[100px]"></div>
                  <Users className="absolute bottom-10 right-10 text-white/5 w-40 h-40 -rotate-12" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* News Section */}
        <section className="py-32 bg-slate-50">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div className="max-w-xl">
                <span className="text-blue-600 font-black tracking-widest text-sm uppercase mb-4 block">Latest Update</span>
                <h2 className="text-4xl font-black mb-4">실시간 활동 소식</h2>
                <p className="text-slate-500 text-lg">후보자의 생생한 현장 활동과 정책 보도 자료를 가장 빠르게 확인하세요.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {candidate.news.map((item) => (
                <div key={item.id} className="no-break group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500">
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img src={item.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={item.title} />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 backdrop-blur-md text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm">{item.category}</span>
                    </div>
                  </div>
                  <div className="p-8">
                    <span className="text-slate-400 text-xs font-bold mb-3 block">{item.date}</span>
                    <h3 className="text-xl font-bold mb-6 group-hover:text-blue-600 transition-colors line-clamp-2 leading-[1.4]">
                      {item.title}
                    </h3>
                    <div className="w-full h-px bg-slate-100 mb-6"></div>
                    <button className="flex items-center gap-2 text-slate-800 font-black text-xs group-hover:text-blue-600 transition-colors uppercase tracking-widest print-hidden">
                      자세히 보기 <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-950 text-white py-24">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-20 gap-10">
              <h2 className="text-2xl font-black tracking-tighter uppercase">Join the movement</h2>
              <div className="flex gap-6 print-hidden">
                {[<Youtube size={24}/>, <Facebook size={24}/>, <Instagram size={24}/>].map((icon, i) => (
                  <div key={i} className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-blue-600 transition-all cursor-pointer">
                    {icon}
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-20 border-t border-white/5 flex flex-col md:flex-row justify-between gap-10">
              <div>
                <div className="text-2xl font-black mb-8 flex items-center gap-3 italic">🏛️ {candidate.name.split(' (')[0]}</div>
                <p className="text-white/40 text-sm max-w-xs leading-relaxed">더 나은 내일을 위해 오늘을 헌신하는 진정한 변화의 주역이 되겠습니다.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-white/50 text-sm font-medium">
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                   <Mail size={18} className="text-blue-500" /> {candidate.email}
                </div>
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                   <Phone size={18} className="text-blue-500" /> {candidate.phone}
                </div>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Mobile Sticky Print Button */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 z-50 flex gap-3 print-hidden">
        <button className="flex-1 bg-blue-600 text-white py-5 rounded-2xl font-black shadow-2xl shadow-blue-600/40">
          후원하기
        </button>
        <button 
          onClick={handlePrint} 
          className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-900 shadow-xl active:scale-95 transition-all"
        >
          <Printer size={24} />
        </button>
      </div>
    </div>
  );
};

export default App;