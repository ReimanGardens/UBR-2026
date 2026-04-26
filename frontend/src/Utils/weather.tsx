export const getCurrentWeather = async (lat: number, lon: number) => {
  const headers = {
    "User-Agent": "butterfly-app (samuelho@iastate.ed)"
  };

  try {
    const pointRes = await fetch(
      `https://api.weather.gov/points/${lat},${lon}`,
      { headers }
    );
    const pointData = await pointRes.json();

    const stationRes = await fetch(
      pointData.properties.observationStations,
      { headers }
    );
    const stationData = await stationRes.json();

    const stationId =
      stationData.features[0].properties.stationIdentifier;

    const weatherRes = await fetch(
      `https://api.weather.gov/stations/${stationId}/observations/latest`,
      { headers }
    );
    const weatherData = await weatherRes.json();

    const w = weatherData.properties;

    return {
      temperatureC: w.temperature?.value,
      windSpeedMps: w.windSpeed?.value,
      windDirectionDeg: w.windDirection?.value,
      humidity: w.relativeHumidity?.value,
      precipitationMm: w.precipitationLast3Hours?.value,
      description: w.textDescription,
      visibilityMeters: w.visibility?.value
    };
  } catch (err) {
    console.error("Weather fetch failed:", err);
    return null;
  }
};