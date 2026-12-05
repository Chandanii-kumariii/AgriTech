import WelcomeBanner from '../components/dashboard/WelcomeBanner.jsx';
import QuickActionsBar from '../components/dashboard/QuickActionsBar.jsx';
import RiskOverviewCard from '../components/dashboard/RiskOverviewCard.jsx';
import WeatherRiskCard from '../components/dashboard/WeatherRiskCard.jsx';
import CropHealthCard from '../components/dashboard/CropHealthCard.jsx';
import FarmAdvisorCard from '../components/dashboard/FarmAdvisorCard.jsx';
import ActionPlanCard from '../components/dashboard/ActionPlanCard.jsx';
import RiskAlertsCard from '../components/dashboard/RiskAlertsCard.jsx';

export default function DashboardPage({
  districts,
  selectedDistrictId,
  activeDistrict,
  onSelectDistrict,
  weatherRiskState,
  onRefreshWeather,
  selectedCropKey,
  onSelectCropKey,
  cropSymptoms,
  onChangeCropSymptoms,
  cropAnalysisSummary,
  onCropAnalysisComplete,
  onNavigate,
}) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <WelcomeBanner
        district={activeDistrict}
        weatherRiskState={weatherRiskState}
      />

      <QuickActionsBar onNavigate={onNavigate} />

      <div className="grid grid-cols-1 gap-7 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <RiskOverviewCard
            district={activeDistrict}
            weatherRiskState={weatherRiskState}
            onRetry={onRefreshWeather}
          />
        </div>
        <div className="xl:col-span-7">
          <WeatherRiskCard
            districts={districts}
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={onSelectDistrict}
            weatherRiskState={weatherRiskState}
            onRefresh={onRefreshWeather}
          />
        </div>
      </div>

      <CropHealthCard
        district={activeDistrict}
        selectedCropKey={selectedCropKey}
        onSelectCropKey={onSelectCropKey}
        symptoms={cropSymptoms}
        onChangeSymptoms={onChangeCropSymptoms}
        onAnalysisComplete={onCropAnalysisComplete}
      />

      <FarmAdvisorCard
        district={activeDistrict}
        selectedCropKey={selectedCropKey}
        weatherRiskData={weatherRiskState.data}
        cropSymptoms={cropSymptoms}
        cropAnalysisSummary={cropAnalysisSummary}
      />

      <div className="grid grid-cols-1 gap-7 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ActionPlanCard
            district={activeDistrict}
            selectedCropKey={selectedCropKey}
            weatherRiskData={weatherRiskState.data}
            cropSymptoms={cropSymptoms}
            cropAnalysisSummary={cropAnalysisSummary}
          />
        </div>
        <div className="xl:col-span-5">
          <RiskAlertsCard
            district={activeDistrict}
            weatherRiskData={weatherRiskState.data}
          />
        </div>
      </div>
    </main>
  );
}
