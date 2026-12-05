import { env } from '../config/env.js';

const WEATHER_CODE_LABELS = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing Rime Fog',
  51: 'Light Drizzle',
  53: 'Moderate Drizzle',
  55: 'Dense Drizzle',
  61: 'Slight Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  71: 'Slight Snow',
  80: 'Slight Rain Showers',
  81: 'Moderate Rain Showers',
  82: 'Violent Rain Showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with Hail',
  99: 'Heavy Thunderstorm with Hail',
};

const WEATHER_CODE_LABELS_HI = {
  0: 'साफ आसमान',
  1: 'मुख्यतः साफ',
  2: 'आंशिक बादल',
  3: 'घने बादल',
  45: 'कोहरा',
  48: 'घना कोहरा',
  51: 'हल्की फुहार',
  53: 'मध्यम फुहार',
  55: 'तेज़ फुहार',
  61: 'हल्की वर्षा',
  63: 'मध्यम वर्षा',
  65: 'भारी वर्षा',
  71: 'हल्की बर्फबारी',
  80: 'हल्की बौछार',
  81: 'मध्यम बौछार',
  82: 'तेज़ बौछार',
  95: 'गरज के साथ आँधी',
  96: 'ओलावृष्टि व आँधी',
  99: 'तेज़ ओलावृष्टि व आँधी',
};

function describeWeatherCode(code, lang = 'en') {
  if (lang === 'hi') {
    return WEATHER_CODE_LABELS_HI[code] || 'परिवर्तनशील मौसम';
  }
  return WEATHER_CODE_LABELS[code] || 'Variable Weather';
}

function toFixedNum(value, digits = 1) {
  const num = Number(value);
  return Number.isFinite(num) ? Number(num.toFixed(digits)) : 0;
}

/**
 * Computes a prototype LOW / MODERATE / HIGH agricultural weather risk indicator
 * strictly from actual Open-Meteo forecast values.
 */
export function evaluateWeatherRisk({
  rainfallMm,
  rainfallProbabilityPct,
  maxTemperatureC,
  minTemperatureC,
  windSpeedKmh,
  nextDayRainfallMm,
  lang = 'en',
}) {
  const isHindi = lang === 'hi';
  const reasons = [];
  const precautions = [];
  const drivers = [];

  // 1. Rainfall & moisture risk
  let rainRisk = 'LOW';
  let rainScore = 15;
  if (
    rainfallMm >= 30 ||
    nextDayRainfallMm >= 35 ||
    (rainfallMm >= 20 && rainfallProbabilityPct >= 70)
  ) {
    rainRisk = 'HIGH';
    rainScore = 85;
    reasons.push(
      isHindi
        ? `भारी वर्षा का अनुमान है (आज ${rainfallMm} मिमी, कल ${nextDayRainfallMm} मिमी, संभावना ${rainfallProbabilityPct}%), जिससे निचले खेतों में जलभराव हो सकता है।`
        : `Heavy rainfall is forecast (${rainfallMm} mm today, ${nextDayRainfallMm} mm tomorrow, ${rainfallProbabilityPct}% probability), which can waterlog low-lying plots and wash away inputs.`
    );
    precautions.push(
      isHindi
        ? 'तेज़ वर्षा से पहले खेत की जल निकासी नालियाँ और मेड़ के रास्ते खोल दें।'
        : 'Open field drainage channels and bund outlets before rain intensifies to prevent standing water.'
    );
    precautions.push(
      isHindi
        ? 'मौसम साफ होने तक सिंचाई, खाद और किसी भी छिड़काव को रोक दें।'
        : 'Stop irrigation and postpone fertilizer top-dressing or pesticide spraying until dry weather returns.'
    );
  } else if (rainfallMm >= 5 || rainfallProbabilityPct >= 50 || nextDayRainfallMm >= 10) {
    rainRisk = 'MODERATE';
    rainScore = 52;
    reasons.push(
      isHindi
        ? `मध्यम वर्षा की संभावना है (आज ${rainfallMm} मिमी, ${rainfallProbabilityPct}% संभावना; कल ${nextDayRainfallMm} मिमी), जिससे ऊपरी मिट्टी गीली हो सकती है।`
        : `Moderate rain likelihood (${rainfallMm} mm today with ${rainfallProbabilityPct}% probability; ${nextDayRainfallMm} mm tomorrow) may moisten topsoil and disrupt spraying.`
    );
    precautions.push(
      isHindi
        ? 'आज निर्धारित सिंचाई रोकें और दोबारा पानी देने से पहले मिट्टी की नमी जांचें।'
        : 'Pause scheduled irrigation today and check soil moisture before watering again.'
    );
    precautions.push(
      isHindi
        ? 'संभावित वर्षा से पहले पत्तियों पर छिड़काव टालें ताकि दवा बह न जाए।'
        : 'Avoid foliar spraying ahead of expected showers so chemicals are not washed off.'
    );
  } else {
    reasons.push(
      isHindi
        ? `वर्षा कम है (आज ${rainfallMm} मिमी, ${rainfallProbabilityPct}% संभावना), जिससे जलभराव का जोखिम कम है।`
        : `Rainfall is low (${rainfallMm} mm today, ${rainfallProbabilityPct}% probability), indicating low risk of waterlogging.`
    );
  }
  drivers.push({ label: 'Rainfall & Waterlogging', level: rainRisk, score: rainScore });

  // 2. Temperature stress
  let tempRisk = 'LOW';
  let tempScore = 20;
  if (maxTemperatureC >= 38) {
    tempRisk = 'HIGH';
    tempScore = 82;
    reasons.push(
      isHindi
        ? `उच्च अधिकतम तापमान (${maxTemperatureC}°C) से ताप तनाव और मिट्टी की नमी में तेज़ कमी हो सकती है।`
        : `High maximum temperature (${maxTemperatureC}°C) creates heat stress and rapid soil moisture loss.`
    );
    precautions.push(
      isHindi
        ? 'वाष्पीकरण और ताप तनाव कम करने के लिए सुबह जल्दी या शाम को हल्की सिंचाई करें।'
        : 'Irrigate lightly during early morning or late evening hours to reduce evaporation and heat stress.'
    );
  } else if (minTemperatureC <= 6) {
    tempRisk = 'HIGH';
    tempScore = 78;
    reasons.push(
      isHindi
        ? `रात का न्यूनतम तापमान (${minTemperatureC}°C) कम रहने से आलू और सरसों जैसी फसलों में पाला जोखिम बढ़ सकता है।`
        : `Cold night minimum (${minTemperatureC}°C) increases frost/chilling risk for sensitive winter vegetables and crops.`
    );
    precautions.push(
      isHindi
        ? 'संवेदनशील फसलों को ठंड से बचाने के लिए शाम को हल्की सिंचाई करें।'
        : 'Give light evening irrigation to protect sensitive crops like potato and mustard from cold injury.'
    );
  } else if (maxTemperatureC >= 33 || minTemperatureC <= 10) {
    tempRisk = 'MODERATE';
    tempScore = 50;
    reasons.push(
      isHindi
        ? `तापमान सीमा (${minTemperatureC}°C से ${maxTemperatureC}°C) के कारण दोपहर या सुबह हल्का फसल तनाव हो सकता है।`
        : `Temperature range (${minTemperatureC}°C to ${maxTemperatureC}°C) may cause mild crop stress during midday or early morning.`
    );
    precautions.push(
      isHindi
        ? 'ऊपरी मिट्टी की नमी देखते रहें और खेत का काम सुबह के ठंडे समय में करें।'
        : 'Monitor topsoil dryness and plan field work during cooler morning hours.'
    );
  } else {
    reasons.push(
      isHindi
        ? `अधिकतम तापमान (${maxTemperatureC}°C, न्यूनतम ${minTemperatureC}°C) मौसमी फसलों के लिए अनुकूल सीमा में है।`
        : `Maximum temperature (${maxTemperatureC}°C, min ${minTemperatureC}°C) is within a comfortable range for seasonal Bihar crops.`
    );
  }
  drivers.push({ label: 'Temperature Stress', level: tempRisk, score: tempScore });

  // 3. Wind stress
  let windRisk = 'LOW';
  let windScore = 18;
  if (windSpeedKmh >= 30) {
    windRisk = 'HIGH';
    windScore = 80;
    reasons.push(
      isHindi
        ? `तेज़ हवा (${windSpeedKmh} किमी/घंटा) से खड़ी गेहूँ या मक्का की फसल गिरने का खतरा बढ़ता है।`
        : `Strong wind speeds up to ${windSpeedKmh} km/h increase crop lodging risk in tall wheat, maize, or sugarcane.`
    );
    precautions.push(
      isHindi
        ? 'खड़ी फसलों में आज भारी सिंचाई न करें, क्योंकि गीली मिट्टी और तेज़ हवा से फसल गिर सकती है।'
        : 'Do not heavily irrigate tall standing crops today, as wet soil plus strong winds increases lodging.'
    );
    precautions.push(
      isHindi
        ? 'दवा उड़ने से बचाने के लिए तेज़ हवा में छिड़काव बिल्कुल न करें।'
        : 'Strictly avoid pesticide or herbicide spraying to prevent dangerous spray drift.'
    );
  } else if (windSpeedKmh >= 18) {
    windRisk = 'MODERATE';
    windScore = 50;
    reasons.push(
      isHindi
        ? `मध्यम तेज़ हवा (${windSpeedKmh} किमी/घंटा) से छिड़काव उड़ सकता है और ऊँचे पौधों पर दबाव पड़ सकता है।`
        : `Moderate winds (${windSpeedKmh} km/h) can cause spray drift and stress taller standing plants.`
    );
    precautions.push(
      isHindi
        ? 'कोई भी छिड़काव केवल शांत सुबह के समय करें जब हवा धीमी हो।'
        : 'Schedule any spraying only during calm early-morning hours when winds settle.'
    );
  } else {
    reasons.push(
      isHindi
        ? `हवा की गति (${windSpeedKmh} किमी/घंटा) सामान्य है, जिससे फसल गिरने का जोखिम कम है।`
        : `Wind speed (${windSpeedKmh} km/h) is calm to light, creating low lodging and spray-drift risk.`
    );
  }
  drivers.push({ label: 'Wind & Lodging Risk', level: windRisk, score: windScore });

  const levels = [rainRisk, tempRisk, windRisk];
  let riskLevel = 'LOW';
  if (levels.includes('HIGH')) {
    riskLevel = 'HIGH';
  } else if (levels.includes('MODERATE')) {
    riskLevel = 'MODERATE';
  }

  const riskScore = Math.min(
    100,
    Math.round(rainScore * 0.45 + tempScore * 0.3 + windScore * 0.25)
  );

  if (precautions.length === 0) {
    precautions.push(
      isHindi
        ? 'मौसम स्थिर दिख रहा है; सुबह के समय पत्तियों व कीटों की नियमित जांच जारी रखें।'
        : 'Weather conditions look stable; continue routine morning crop scouting for pests or leaf spots.'
    );
    precautions.push(
      isHindi
        ? '8–10 सेमी गहराई पर मिट्टी की नमी देखकर सामान्य सिंचाई क्रम अपनाएं।'
        : 'Follow normal irrigation schedule based on soil moisture at 8–10 cm depth.'
    );
  }

  return {
    riskLevel,
    riskScore,
    drivers,
    reasons,
    precautions,
  };
}

/**
 * Fetches live forecast data from Open-Meteo for a Bihar district's coordinates.
 */
export async function getDistrictWeatherRisk(district, lang = 'en') {
  const url = new URL(`${env.openMeteoBaseUrl}/forecast`);
  url.searchParams.set('latitude', String(district.latitude));
  url.searchParams.set('longitude', String(district.longitude));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code'
  );
  url.searchParams.set(
    'daily',
    'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,weather_code'
  );
  url.searchParams.set('forecast_days', '5');
  url.searchParams.set('timezone', 'Asia/Kolkata');

  let response;
  try {
    response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    const error = new Error(
      `Unable to reach Open-Meteo weather service: ${err.message}`
    );
    error.statusCode = 503;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(
      `Open-Meteo API responded with status ${response.status}`
    );
    error.statusCode = 502;
    throw error;
  }

  const data = await response.json();

  if (!data?.daily?.time?.length || !data?.current) {
    const error = new Error('Incomplete weather data received from Open-Meteo.');
    error.statusCode = 502;
    throw error;
  }

  const daily = data.daily;
  const current = data.current;

  const rainfallMm = toFixedNum(daily.precipitation_sum?.[0] ?? current.precipitation, 1);
  const nextDayRainfallMm = toFixedNum(daily.precipitation_sum?.[1] ?? 0, 1);
  const rainfallProbabilityPct = Math.round(
    Number(daily.precipitation_probability_max?.[0] ?? 0)
  );
  const maxTemperatureC = toFixedNum(
    daily.temperature_2m_max?.[0] ?? current.temperature_2m,
    1
  );
  const minTemperatureC = toFixedNum(
    daily.temperature_2m_min?.[0] ?? current.temperature_2m,
    1
  );
  const currentTemperatureC = toFixedNum(current.temperature_2m, 1);
  const windSpeedKmh = toFixedNum(
    daily.wind_speed_10m_max?.[0] ?? current.wind_speed_10m,
    1
  );
  const currentWindSpeedKmh = toFixedNum(current.wind_speed_10m, 1);
  const humidityPct = Math.round(Number(current.relative_humidity_2m ?? 0));

  const risk = evaluateWeatherRisk({
    rainfallMm,
    rainfallProbabilityPct,
    maxTemperatureC,
    minTemperatureC,
    windSpeedKmh,
    nextDayRainfallMm,
    lang,
  });

  const dailyForecast = daily.time.map((dateStr, idx) => ({
    date: dateStr,
    condition: describeWeatherCode(daily.weather_code?.[idx], lang),
    maxTempC: toFixedNum(daily.temperature_2m_max?.[idx], 1),
    minTempC: toFixedNum(daily.temperature_2m_min?.[idx], 1),
    rainfallMm: toFixedNum(daily.precipitation_sum?.[idx], 1),
    rainChancePct: Math.round(Number(daily.precipitation_probability_max?.[idx] ?? 0)),
    maxWindKmh: toFixedNum(daily.wind_speed_10m_max?.[idx], 1),
  }));

  return {
    district: {
      id: district.id,
      name: district.name,
      state: district.state,
      latitude: district.latitude,
      longitude: district.longitude,
      agroZone: district.agroZone,
    },
    language: lang === 'hi' ? 'hi' : 'en',
    source: 'Open-Meteo Forecast API',
    fetchedAt: new Date().toISOString(),
    disclaimer:
      lang === 'hi'
        ? 'अनुमानित कृषि मौसम जोखिम (प्रोटोटाइप)। यह कोई आधिकारिक बाढ़ या सरकारी मौसम चेतावनी नहीं है।'
        : 'Estimated agricultural weather risk (prototype). This is NOT an official flood or government weather warning.',
    weather: {
      condition: describeWeatherCode(current.weather_code, lang),
      currentTemperatureC,
      maxTemperatureC,
      minTemperatureC,
      rainfallMm,
      rainfallProbabilityPct,
      windSpeedKmh,
      currentWindSpeedKmh,
      humidityPct,
    },
    risk,
    dailyForecast,
  };
}
