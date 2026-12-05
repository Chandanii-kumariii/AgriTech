import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import { BIHAR_DISTRICTS_LIST } from './data/demoFarmData.js';
import {
  checkBackendHealth,
  fetchBiharDistricts,
  fetchWeatherRisk,
} from './services/apiClient.js';
import { useLanguage } from './i18n/LanguageContext.jsx';

export default function App() {
  const { language } = useLanguage();
  const [districts, setDistricts] = useState(BIHAR_DISTRICTS_LIST);
  const [selectedDistrictId, setSelectedDistrictId] = useState('patna');
  const [selectedCropKey, setSelectedCropKey] = useState('wheat');
  const [cropSymptoms, setCropSymptoms] = useState('');
  const [cropAnalysisSummary, setCropAnalysisSummary] = useState('');

  const [activeSection, setActiveSection] = useState('welcome');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendHealth, setBackendHealth] = useState({ connected: false });
  const [refreshToken, setRefreshToken] = useState(0);
  const [weatherRiskState, setWeatherRiskState] = useState({
    status: 'loading',
    data: null,
    error: '',
  });

  const activeDistrict =
    districts.find((d) => d.id === selectedDistrictId) || districts[0];

  useEffect(() => {
    const controller = new AbortController();

    checkBackendHealth()
      .then(() => setBackendHealth({ connected: true }))
      .catch(() => setBackendHealth({ connected: false }));

    fetchBiharDistricts(controller.signal)
      .then((res) => {
        if (Array.isArray(res?.districts) && res.districts.length > 0) {
          setDistricts(res.districts);
        }
      })
      .catch(() => {
        // Keep fallback district list if initial lookup fails
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setWeatherRiskState((prev) => ({
      status: 'loading',
      data: prev.data?.district?.id === selectedDistrictId ? prev.data : null,
      error: '',
    }));

    fetchWeatherRisk(selectedDistrictId, language, controller.signal)
      .then((res) => {
        setBackendHealth({ connected: true });
        setWeatherRiskState({
          status: 'success',
          data: res.data,
          error: '',
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setWeatherRiskState({
          status: 'error',
          data: null,
          error: err.message || 'Failed to fetch weather risk.',
        });
      });

    return () => controller.abort();
  }, [selectedDistrictId, language, refreshToken]);

  const handleRefreshWeather = useCallback(() => {
    setRefreshToken((prev) => prev + 1);
  }, []);

  function handleNavigate(sectionId) {
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f3] text-stone-900">
      <Sidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        district={activeDistrict}
        weatherRiskState={weatherRiskState}
        backendHealth={backendHealth}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64 xl:pl-72">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          districts={districts}
          selectedDistrictId={selectedDistrictId}
          onSelectDistrict={setSelectedDistrictId}
        />

        <DashboardPage
          districts={districts}
          selectedDistrictId={selectedDistrictId}
          activeDistrict={activeDistrict}
          onSelectDistrict={setSelectedDistrictId}
          weatherRiskState={weatherRiskState}
          onRefreshWeather={handleRefreshWeather}
          selectedCropKey={selectedCropKey}
          onSelectCropKey={setSelectedCropKey}
          cropSymptoms={cropSymptoms}
          onChangeCropSymptoms={setCropSymptoms}
          cropAnalysisSummary={cropAnalysisSummary}
          onCropAnalysisComplete={setCropAnalysisSummary}
          onNavigate={handleNavigate}
        />

        <Footer />
      </div>
    </div>
  );
}
