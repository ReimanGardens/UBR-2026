import '../App.css';
import 'bootstrap/dist/css/bootstrap.min.css'; 
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { useState, useEffect } from 'react';

const MIN_RECORDERS = 1;
const MAX_RECORDERS = 10;

const initialSurveyData = {
    surveyName: "",
    type: "",
    description: "",
    numRecorders: 1,
    recorderNames: [], // array of strings
    location: "", // state code
    windSpeed: 0,
    cloudCoverage: 0,
    temperature: 0,
    longitude: 0.0,
    latitude: 0.0
}

const initialFormSettings = {
    windSpeedUnit: "kph",
    temperatureUnit: "celsius"
}

const SurveyForm = () => {
    const [surveyData, setSurveyData] = useState(initialSurveyData);
    const [formSettings, setFormSettings] = useState(initialFormSettings);

    useEffect(() => {
    const fetchUserSettings = async () => {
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

            const settings = await response.json();

            console.log("Loaded settings:", settings);

            setSurveyData(prev => ({
                ...prev,
                surveyName: settings.defaultSurveyName || "",
                type: settings.surveyType || "",
                location: settings.location || "",
                numSections: settings.numSections || prev.numSections
            }));

            setFormSettings(prev => ({
                ...prev,
                temperatureUnit: settings.temperatureUnit === "F" ? "fahrenheit" : "celsius",
                windSpeedUnit: settings.windType === "beaufort" ? "mph" : "kph"
            }));

        } catch (error) {
            console.error("Error loading settings:", error);
        }
    };

    fetchUserSettings();
}, []);

    const addRecorderNameInputs = (numRecorders) => {
        let prevnumRecorders = surveyData.numRecorders;

        for(let i = 1; i < MAX_RECORDERS; i++) {
            const curRecorderInput = document.getElementById("recorderNameInput" + i);
            if(i < numRecorders && curRecorderInput == null) {
                var addRecorderInput = document.createElement("input");
                addRecorderInput.type = "text";
                addRecorderInput.id = "recorderNameInput" + i;
                addRecorderInput.name = "recorderName";
                addRecorderInput.addEventListener('blur', handleBlur);
                addRecorderInput.setAttribute("class", "form-control mb-1");
                addRecorderInput.setAttribute("required", true);
                addRecorderInput.setAttribute("index", i);
                document.getElementById("recorderNameInput").appendChild(addRecorderInput);
            }

            if(i >= numRecorders && curRecorderInput != null) {
                curRecorderInput.remove();   
            }

            surveyData.recorderNames.splice(numRecorders, prevnumRecorders - numRecorders - 1); 
        }
    }

    const handleChange = (e) => {
        e.target.focus();
        let { name, value } = e.target;

        switch(name) {
            case "numRecorders":
                if(value < MIN_RECORDERS) {value = MIN_RECORDERS;}
                else if(value > MAX_RECORDERS) {value = MAX_RECORDERS;}
                addRecorderNameInputs(value);
                break;
            default:
                break;
        }

        setSurveyData(prevState => ({
            ...prevState,
            [name]: value
        }));
    }

    const handleBlur = (e) => {
        let { name, value } = e.target;
        
        switch(name) {
            case "recorderName":
                let index = e.target.getAttribute("index");
                surveyData.recorderNames[index] = value;
                break;
            case "windSpeed":
                if(value < 0) {value = 0;}
                break;
            case "cloudCoverage":
                value -= value % 10;
                if(value < 0) {value = 0;}
                else if(value > 100) {value = 100;}
                break;
            default:
        }

        if(name !== "surveryorName") {
            setSurveyData(prevState => ({
                ...prevState,
                [name]: value
            }));
        }

        e.target.value = value;
    }

    const changeFormSettings = (e) => {
        let { name, value } = e.target;
        alert(value)
        setFormSettings(prevState => ({
            ...prevState,
            [name]: value
        }));
    }

    const submitSurvey = (e) => {
        e.preventDefault();

        const user = JSON.parse(localStorage.getItem("user"));

        const userId = user?.userId;

        console.log(userId);


        let form = document.getElementById("surveyForm");
        if(!form.checkValidity()) {
            e.preventDefault();
            e.stopPropagation();
        } else {
            // Convert to metric
            if(formSettings.windSpeedUnit === "mph") {
                surveyData.windSpeed *= 1.609;
                // alert(surveyData.windSpeed);
            } else {
                surveyData.windSpeed *= 1.0;
            }

            if(formSettings.temperatureUnit === "fahrenheit") {
                surveyData.temperature = Math.round(((surveyData.temperature - 32.0) / 1.8) * 1000) / 1000;
                // alert(surveyData.temperature);
            } else {
                surveyData.temperature *= 1.0;
            }

            fetch(`http://coms-4020-037.class.las.iastate.edu:8080/api/surveys?userId=${userId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(surveyData)
            })
            .then(response => {
                if (response.ok){
                    return response.json()
                    .then(errData =>{
                        throw new Error(`POST response was not ok :\n Status:${response.status}. \n Error: ${errData.error}`);
                    })
                }
                return response.json();
            })
            .then(data => {
                console.log(data);
                // alert("Survey created successfully!");
            })
            .catch(error => {
                console.error('Error creating account:', error);
                alert('Error creating account:'+error.message); // Display alert if there's an error
            });
        }
        form.classList.add('was-validated');
    }

    return(
            <form id="surveyForm" class="form-group text-center" novalidate>
                <div class="mb-3 text-start">
                    <label for="surveyNameInput" class="form-label">Survey Name *</label>
                    <input type="text" id="surveyNameInput" name="name" class="form-control" value ={surveyData.surveyName} onBlur={handleBlur} required></input>
                    <div class="invalid-feedback">Please enter a name.</div>
                </div>
                <div class="mb-3 text-start">
                    <label for="surveyTypeSelect" class="form-label">Survey Type *</label>
                    <select id="surveyTypeSelect" name="type" class="form-select" value = {surveyData.type} onChange={handleChange} onBlur={handleBlur}  required>
                        <option disabled value="">Select survey type</option>
                        <option value="pollard">Pollard</option>
                        <option value="meandering">Meandering</option>
                        <option value="incidental">Incidental</option>
                    </select>
                    <div class="invalid-feedback">Please select a survey type.</div>
                </div>
                <div class="mb-3 text-start">
                    <label for="surveyDescription" class="form-label">Survey Description</label>
                    <textarea type="text" id="surveyDesciptionInput" name="description" class="form-control" rows="3" onBlur={handleBlur}></textarea>
                </div> 
                <div class="mb-3 text-start">
                    <label for="numRecordersInput" class="form-label">Number of Recorders *</label>
                    <input type="number" id="numRecordersInput" name="numRecorders" class="form-control" value={surveyData.numRecorders} onChange={handleChange} onBlur={handleBlur} required></input>
                </div>
                <div id="recorderNameInput" class="mb-3 text-start">
                    <label for="recorderNameInput" class="form-label">Recorder Names *</label>
                    <input type="text" id="recorderNameInput0" name="recorderName" index={0} class="form-control mb-1" value={surveyData.recorderNames[0]} onBlur={handleBlur} required></input>
                </div>
                <div class="mb-3 text-start">
                    <label for="locationInput" class="form-label">Location *</label>
                    <select id="locationInput" class="form-select" onBlur={handleBlur} value={surveyData.location} required>
                        <option value="" selected disabled>Select a location</option>
                            <option value="AL">Alabama</option>
                            <option value="AK">Alaska</option>
                            <option value="AZ">Arizona</option>
                            <option value="AR">Arkansas</option>
                            <option value="CA">California</option>
                            <option value="CO">Colorado</option>
                            <option value="CT">Connecticut</option>
                            <option value="DE">Delaware</option>
                            {/* <option value="DC">District Of Columbia</option>  */}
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
                    <div class="invalid-feedback">Please select a location.</div>
                </div>
                <div class="mb-3 text-start">
                    <label for="windSpeedInput" class="form-label">Wind Speed *</label>
                    <div class="input-group">
                        <input type="number" id="windSpeedInput" name="windSpeed" class="form-control" min={0} value={surveyData.windSpeed} onChange={handleChange} onBlur={handleBlur} required></input>
                        <select class="btn btn-outline-secondary dropdown-toggle" name="windSpeedUnit" onChange={changeFormSettings}>
                            <option selected class="dropdown-item" value="kph">kph</option>
                            <option class="dropdown-item" value="mph">mph</option>
                        </select>
                    </div>
                </div>
                <div class="mb-3 text-start">
                    <label for="cloudCoverageInput" class="form-label">Cloud Coverage (%) *</label>
                    <input type="number" id="cloudCoverageInput" name="cloudCoverage" class="form-control" min={0} max={100} step={10} value={surveyData.cloudCoverage} onChange={handleChange} onBlur={handleBlur} required></input>
                </div>
                <div class="mb-3 text-start">
                    <label for="temperatureInput" class="form-label">Temperature *</label>
                    <div class="input-group">
                        <input type="number" id="temperatureInput" name="temperature" class="form-control" value={surveyData.temperature} onChange={handleChange} onBlur={handleBlur} required></input>
                        <select class="btn btn-outline-secondary dropdown-toggle" name="temperatureUnit" onChange={changeFormSettings}>
                            <option selected class="dropdown-item" value="celsius">°C</option>
                            <option class="dropdown-item" value="fahrenheit">°F</option>
                        </select>
                    </div>
                </div>                    
                <button class="btn btn-primary" type="submit" onClick={submitSurvey}>Start survey</button>
            </form>
    )
}

export default SurveyForm;