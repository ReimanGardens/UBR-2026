import React, { useState, useEffect, useMemo } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface ButterflySpecies {
  id: number;
  commonName: string;
  scientificName: string;
  commonFamilyName: string;
  scientificFamilyName: string;
}

interface ButterflySighting {
  surveyId: number;
  speciesId: number;
  total: number;
  sectionSightings: string[] | null;
  surveyDate: string;
  location: string;
  weatherStart: any;
  weatherEnd: any;
  butterflyName: string;
  scientificName: string;
  familyName: string;
}

interface FilterData {
  dateRange: { start: string; end: string };
  selectedStates: string[];
  selectedSpecies: number[];
  weatherCondition: string;
}

const AnalyticsPage = () => {
  const [sightings, setSightings] = useState<ButterflySighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterData>({
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    selectedStates: [],
    selectedSpecies: [],
    weatherCondition: ''
  });

  const normalizeDate = (value: string | null | undefined) => {
    if (!value) return '';
    const iso = new Date(value).toISOString().split('T')[0];
    return iso;
  };

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const butterflyRes = await fetch('api/butterflies');
        const butterflyData = await butterflyRes.json();
        const butterflyMap = new Map<number, ButterflySpecies>();
        butterflyData.forEach((butterfly: ButterflySpecies) => {
          butterflyMap.set(butterfly.id, butterfly);
        });

        const surveysRes = await fetch('api/surveys');
        const surveys = await surveysRes.json();

        const detailPromises = surveys.map(async (survey: any) => {
          try {
            const detailsRes = await fetch(`api/surveys/${survey.id}/details`);
            if (!detailsRes.ok) {
              console.error(`Survey details fetch failed for id ${survey.id}`);
              return [];
            }
            const detailsData = await detailsRes.json();
            return detailsData.map((detail: any) => {
              const speciesId = detail.id?.speciesId ?? detail.butterfly?.id ?? detail.species_id ?? detail.speciesId ?? 0;
              const butterflyInfo = butterflyMap.get(speciesId) ?? detail.butterfly;
              return {
                surveyId: survey.id,
                speciesId,
                total: detail.total ?? detail.count ?? 0,
                sectionSightings: detail.section_sightings ?? detail.sectionSightings ?? detail.sectionSightings ?? null,
                surveyDate: normalizeDate(survey.surveyDate ?? survey.survey_date),
                location: survey.location ?? survey.state ?? 'Unknown',
                weatherStart: survey.weatherStart ?? survey.weather_start ?? null,
                weatherEnd: survey.weatherEnd ?? survey.weather_end ?? null,
                butterflyName: butterflyInfo?.commonName ?? butterflyInfo?.common_name ?? `Species ${speciesId}`,
                scientificName: butterflyInfo?.scientificName ?? butterflyInfo?.scientific_name ?? 'Unknown',
                familyName:
                  butterflyInfo?.commonFamilyName ?? butterflyInfo?.scientificFamilyName ?? butterflyInfo?.common_family_name ?? butterflyInfo?.scientific_family_name ?? 'Unknown'
              };
            });
          } catch (innerErr) {
            console.error(`Failed to fetch details for survey ${survey.id}:`, innerErr);
            return [];
          }
        });

        const detailArrays = await Promise.all(detailPromises);
        const allSightings = detailArrays.flat();
        setSightings(allSightings);
      } catch (err) {
        console.error('Failed to fetch analytics data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  const filteredSightings = useMemo(() => {
    return sightings.filter((sighting) => {
      if (!sighting.surveyDate) {
        return false;
      }
      if (sighting.surveyDate < filters.dateRange.start || sighting.surveyDate > filters.dateRange.end) {
        return false;
      }
      if (filters.selectedStates.length > 0 && !filters.selectedStates.includes(sighting.location)) {
        return false;
      }
      if (filters.selectedSpecies.length > 0 && !filters.selectedSpecies.includes(sighting.speciesId)) {
        return false;
      }
      if (filters.weatherCondition) {
        const weatherObj = sighting.weatherStart;
        const description = typeof weatherObj === 'object' ? (weatherObj.description ?? weatherObj.text ?? '') : '';
        if (!description.toLowerCase().includes(filters.weatherCondition.toLowerCase())) {
          return false;
        }
      }
      return true;
    });
  }, [sightings, filters]);

  const totalButterflies = useMemo(() => {
    return filteredSightings.reduce((sum, sighting) => sum + (sighting.total || 0), 0);
  }, [filteredSightings]);

  const top10Species = useMemo(() => {
    const speciesMap = new Map<number, { id: number; name: string; scientific: string; family: string; total: number }>();
    filteredSightings.forEach((sighting) => {
      const existing = speciesMap.get(sighting.speciesId);
      if (existing) {
        existing.total += sighting.total || 0;
      } else {
        speciesMap.set(sighting.speciesId, {
          id: sighting.speciesId,
          name: sighting.butterflyName,
          scientific: sighting.scientificName,
          family: sighting.familyName,
          total: sighting.total || 0
        });
      }
    });
    return Array.from(speciesMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [filteredSightings]);

  const butterfliesByState = useMemo(() => {
    const stateMap = new Map<string, number>();
    filteredSightings.forEach((sighting) => {
      const state = sighting.location || 'Unknown';
      stateMap.set(state, (stateMap.get(state) || 0) + (sighting.total || 0));
    });
    return Array.from(stateMap.entries())
      .map(([location, count]) => ({ state: location, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredSightings]);

  const uniqueStates = useMemo(() => {
    return Array.from(new Set(sightings.map((s) => s.location).filter(Boolean))).sort();
  }, [sightings]);

  const uniqueSpecies = useMemo(() => {
    const speciesSet = new Map<number, { id: number; name: string; scientific: string }>();
    sightings.forEach((s) => {
      if (s.speciesId) {
        speciesSet.set(s.speciesId, {
          id: s.speciesId,
          name: s.butterflyName,
          scientific: s.scientificName
        });
      }
    });
    return Array.from(speciesSet.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [sightings]);

  const handleDateRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [name === 'startDate' ? 'start' : 'end']: value
      }
    }));
  };

  const handleStateToggle = (state: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedStates: prev.selectedStates.includes(state)
        ? prev.selectedStates.filter((s) => s !== state)
        : [...prev.selectedStates, state]
    }));
  };

  const handleSpeciesToggle = (speciesId: number) => {
    setFilters((prev) => ({
      ...prev,
      selectedSpecies: prev.selectedSpecies.includes(speciesId)
        ? prev.selectedSpecies.filter((s) => s !== speciesId)
        : [...prev.selectedSpecies, speciesId]
    }));
  };

  const resetFilters = () => {
    setFilters({
      dateRange: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
      },
      selectedStates: [],
      selectedSpecies: [],
      weatherCondition: ''
    });
  };

  const calculateScale = (maxValue: number) => {
    if (maxValue > 10000) return 100;
    if (maxValue > 1000) return 10;
    return 1;
  };

  const top10Scale = useMemo(() => {
    const maxValue = top10Species.reduce((max, item) => Math.max(max, item.total), 0);
    return calculateScale(maxValue);
  }, [top10Species]);

  const stateScale = useMemo(() => {
    const maxValue = butterfliesByState.reduce((max, item) => Math.max(max, item.count), 0);
    return calculateScale(maxValue);
  }, [butterfliesByState]);

  const scaledTop10 = useMemo(() => top10Species.map((item) => Math.round(item.total / top10Scale)), [top10Species, top10Scale]);
  const scaledStates = useMemo(() => butterfliesByState.map((item) => Math.round(item.count / stateScale)), [butterfliesByState, stateScale]);

  const top10ChartData = {
    labels: top10Species.map((item) => item.name),
    datasets: [
      {
        label: top10Scale > 1 ? `Butterflies Seen (x${top10Scale})` : 'Butterflies Seen',
        data: scaledTop10,
        backgroundColor: 'rgba(54, 162, 235, 0.7)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }
    ]
  };

  const stateChartData = {
    labels: butterfliesByState.map((item) => item.state),
    datasets: [
      {
        label: stateScale > 1 ? `Butterflies Seen (x${stateScale})` : 'Butterflies Seen',
        data: scaledStates,
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      }
    ]
  };

  const pieChartData = {
    labels: top10Species.map((item) => item.name),
    datasets: [
      {
        data: top10Species.map((item) => item.total),
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(255, 159, 64, 0.7)',
          'rgba(199, 199, 199, 0.7)',
          'rgba(83, 102, 255, 0.7)',
          'rgba(255, 99, 200, 0.7)',
          'rgba(99, 255, 132, 0.7)'
        ],
        borderColor: '#fff',
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const
      },
      title: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const parsed = context.parsed;
            const value = typeof parsed === 'number' ? parsed : parsed?.y ?? parsed?.x ?? 0;
            const scale = context.dataset.label?.includes('(x') ? Number(context.dataset.label.match(/x(\d+)/)?.[1] ?? 1) : 1;
            const rawValue = value * scale;
            return ` ${rawValue.toLocaleString()} butterflies`;
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid mt-4">
      <h1 className="mb-4">Butterfly Survey Analytics</h1>

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Filters</h5>
          <div className="row mb-3">
            <div className="col-md-3">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                name="startDate"
                value={filters.dateRange.start}
                onChange={handleDateRangeChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                name="endDate"
                value={filters.dateRange.end}
                onChange={handleDateRangeChange}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Weather Condition</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Cloudy, Sunny"
                value={filters.weatherCondition}
                onChange={(e) => setFilters((prev) => ({ ...prev, weatherCondition: e.target.value }))}
              />
            </div>
            <div className="col-md-3 d-flex align-items-end">
              <button className="btn btn-secondary w-100" onClick={resetFilters}>
                Reset Filters
              </button>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">States ({uniqueStates.length})</label>
              <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '0.75rem', border: '1px solid #dee2e6', borderRadius: '0.5rem' }}>
                {uniqueStates.map((state) => (
                  <div key={state} className="form-check me-3 mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`state-${state}`}
                      checked={filters.selectedStates.includes(state)}
                      onChange={() => handleStateToggle(state)}
                    />
                    <label className="form-check-label" htmlFor={`state-${state}`}>
                      {state}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Species ({uniqueSpecies.length})</label>
              <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '0.75rem', border: '1px solid #dee2e6', borderRadius: '0.5rem' }}>
                {uniqueSpecies.map((species) => (
                  <div key={species.id} className="form-check me-3 mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`species-${species.id}`}
                      checked={filters.selectedSpecies.includes(species.id)}
                      onChange={() => handleSpeciesToggle(species.id)}
                    />
                    <label className="form-check-label" htmlFor={`species-${species.id}`}>
                      <strong>{species.name}</strong> <em>({species.scientific})</em>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <h5 className="card-title">Total Butterflies</h5>
              <h2 className="text-primary">{totalButterflies}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <h5 className="card-title">Surveys</h5>
              <h2 className="text-info">{new Set(filteredSightings.map((s) => s.surveyId)).size}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <h5 className="card-title">Species</h5>
              <h2 className="text-success">{new Set(filteredSightings.map((s) => s.speciesId)).size}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card text-center h-100">
            <div className="card-body">
              <h5 className="card-title">States</h5>
              <h2 className="text-warning">{new Set(filteredSightings.map((s) => s.location)).size}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-body" style={{ height: '340px', overflow: 'hidden' }}>
              <h5 className="card-title">Top 10 Species (Bar)</h5>
              <div style={{ height: '270px' }}>
                <Bar
                  data={top10ChartData}
                  options={{ ...chartOptions, scales: { y: { beginAtZero: true } } }}
                  height={270}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6 mb-4">
          <div className="card h-100">
            <div className="card-body" style={{ height: '340px', overflow: 'hidden' }}>
              <h5 className="card-title">Top 10 Species (Pie)</h5>
              <div style={{ height: '270px' }}>
                <Pie data={pieChartData} options={chartOptions} height={270} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-12">
          <div className="card h-100">
            <div className="card-body" style={{ height: '380px', overflow: 'hidden' }}>
              <h5 className="card-title">Butterflies by State</h5>
              <div style={{ height: '300px' }}>
                <Bar
                  data={stateChartData}
                  options={{
                    ...chartOptions,
                    indexAxis: 'y' as const,
                    scales: { x: { beginAtZero: true } }
                  }}
                  height={300}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Top 10 Species Details</h5>
          <div style={{ overflowX: 'auto', maxHeight: '320px' }}>
            <table className="table table-striped table-sm mb-0">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Common Name</th>
                  <th>Scientific Name</th>
                  <th>Family</th>
                  <th>Total Seen</th>
                </tr>
              </thead>
              <tbody>
                {top10Species.map((species, idx) => (
                  <tr key={species.id}>
                    <td>{idx + 1}</td>
                    <td>{species.name}</td>
                    <td><em>{species.scientific}</em></td>
                    <td>{species.family}</td>
                    <td className="fw-bold">{species.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Butterflies by State</h5>
          <div style={{ overflowX: 'auto', maxHeight: '320px' }}>
            <table className="table table-striped table-sm mb-0">
              <thead>
                <tr>
                  <th>State</th>
                  <th>Total Seen</th>
                </tr>
              </thead>
              <tbody>
                {butterfliesByState.map((state) => (
                  <tr key={state.state}>
                    <td>{state.state}</td>
                    <td className="fw-bold">{state.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
