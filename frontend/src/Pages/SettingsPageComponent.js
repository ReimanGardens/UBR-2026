import { useState, useEffect } from "react";

export default function SettingsPageComponent() {

const defaultSettings = {
defaultSurveyName: "",
defaultSurveyorName: "",
surveyType: "pollard",
transectDivision: "habitat",
location: "IA",
temperatureUnit: "F",
sectionType: "alpha",
numSections: 5,
windType: "numeric",
cloudType: "numeric",
viewingRadius: 10,
transectDistanceMeasurement: 0,
};

const [settings, setSettings] = useState(defaultSettings);

useEffect(() => {
  const fetchSettings = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const userId = user?.userId;

      if (!userId) return;

      const response = await fetch(
        `http://coms-4020-037.class.las.iastate.edu:8080/api/users/${userId}/settings`
      );

      if (!response.ok) {
        throw new Error("No settings found");
      }

      const data = await response.json();

      console.log("Loaded settings:", data);

      setSettings({
        ...defaultSettings, // fallback defaults
        ...data             // overwrite with DB values
      });

    } catch (error) {
      console.error("Error loading settings:", error);

      const savedSettings = localStorage.getItem("surveySettings");
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    }
  };

  fetchSettings();
}, []);

const handleChange = (e) => {
const { name, value } = e.target;
setSettings((prev) => ({
...prev,
[name]: value
}));
};

const saveSettings = async () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.userId;

    const response = await fetch(
      `http://coms-4020-037.class.las.iastate.edu:8080/api/users/${userId}/settings`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to save settings");
    }

    const data = await response.json();
    console.log("Saved:", data);

    alert("Settings saved to database!");
  } catch (error) {
    console.error(error);
    alert("Error saving settings");
  }
};



return ( <div className="container mt-4">

  <h2 className="mb-4">Survey Settings</h2>

  <div className="row g-3">

    <div className="col-md-6">
      <label className="form-label">Default Survey Name</label>
      <input
        className="form-control"
        name="defaultSurveyName"
        value={settings.defaultSurveyName}
        onChange={handleChange}
      />
    </div>

    <div className="col-md-6">
      <label className="form-label">Default Surveyor Name</label>
      <input
        className="form-control"
        name="defaultSurveyorName"
        value={settings.defaultSurveyorName}
        onChange={handleChange}
      />
    </div>

    <div className="col-md-6">
      <label className="form-label">Survey Type</label>
      <select
        className="form-select"
        name="surveyType"
        value={settings.surveyType}
        onChange={handleChange}
      >
        <option value="pollard">Pollard</option>
        <option value="meandering">Meandering</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Transect Division Format</label>
      <select
        className="form-select"
        name="transectDivision"
        value={settings.transectDivision}
        onChange={handleChange}
      >
        <option value="habitat">Habitat</option>
        <option value="distance">Distance</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Default Location</label>
      <select
        className="form-select"
        name="location"
        value={settings.location}
        onChange={handleChange}
      >
        <option value="AL">Alabama</option>
        <option value="AK">Alaska</option>
        <option value="AZ">Arizona</option>
        <option value="AR">Arkansas</option>
        <option value="CA">California</option>
        <option value="CO">Colorado</option>
        <option value="CT">Connecticut</option>
        <option value="DE">Delaware</option>
        <option value="FL">Florida</option>
        <option value="GA">Georgia</option>
        <option value="HI">Hawaii</option>
        <option value="ID">Idaho</option>
        <option value="IL">Illinois</option>
        <option value="IN">Indiana</option>
        <option value="IA">Iowa</option>
        <option value="KS">Kansas</option>
        <option value="KY">Kentucky</option>
        <option value="LA">Louisiana</option>
        <option value="ME">Maine</option>
        <option value="MD">Maryland</option>
        <option value="MA">Massachusetts</option>
        <option value="MI">Michigan</option>
        <option value="MN">Minnesota</option>
        <option value="MS">Mississippi</option>
        <option value="MO">Missouri</option>
        <option value="MT">Montana</option>
        <option value="NE">Nebraska</option>
        <option value="NV">Nevada</option>
        <option value="NH">New Hampshire</option>
        <option value="NJ">New Jersey</option>
        <option value="NM">New Mexico</option>
        <option value="NY">New York</option>
        <option value="NC">North Carolina</option>
        <option value="ND">North Dakota</option>
        <option value="OH">Ohio</option>
        <option value="OK">Oklahoma</option>
        <option value="OR">Oregon</option>
        <option value="PA">Pennsylvania</option>
        <option value="RI">Rhode Island</option>
        <option value="SC">South Carolina</option>
        <option value="SD">South Dakota</option>
        <option value="TN">Tennessee</option>
        <option value="TX">Texas</option>
        <option value="UT">Utah</option>
        <option value="VT">Vermont</option>
        <option value="VA">Virginia</option>
        <option value="WA">Washington</option>
        <option value="WV">West Virginia</option>
        <option value="WI">Wisconsin</option>
        <option value="WY">Wyoming</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Temperature Preference</label>
      <select
        className="form-select"
        name="temperatureUnit"
        value={settings.temperatureUnit}
        onChange={handleChange}
      >
        <option value="F">F</option>
        <option value="C">C</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Section Type</label>
      <select
        className="form-select"
        name="sectionType"
        value={settings.sectionType}
        onChange={handleChange}
      >
        <option value="alpha">Alpha</option>
        <option value="numeric">Numeric</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Number of Sections</label>
      <input
        type="number"
        className="form-control"
        name="numSections"
        value={settings.numSections}
        min={1}
        max={15}
        onChange={handleChange}
      />
    </div>

    <div className="col-md-6">
      <label className="form-label">Wind Speed Type</label>
      <select
        className="form-select"
        name="windType"
        value={settings.windType}
        onChange={handleChange}
      >
        <option value="numeric">Numeric</option>
        <option value="beaufort">Beaufort</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Cloud Cover Type</label>
      <select
        className="form-select"
        name="cloudType"
        value={settings.cloudType}
        onChange={handleChange}
      >
        <option value="numeric">Numeric</option>
        <option value="text">Text</option>
      </select>
    </div>

    <div className="col-md-6">
      <label className="form-label">Viewing Radius (Meters)</label>
      <input
        type="number"
        className="form-control"
        name="viewingRadius"
        value={settings.viewingRadius}
        onChange={handleChange}
      />
    </div>

    <div className="col-md-6">
      <label className="form-label">Transect Distance Measurement</label>
      <input
        className="form-select"
        name="transectDistanceMeasurement"
        value={settings.transectDistanceMeasurement}
        onChange={handleChange}
        ></input>
    </div>

    <div className="col-12 mt-3">
      <button className="btn btn-primary" onClick={saveSettings}>
        Save Settings
      </button>
    </div>

  </div>
</div>

);
}

