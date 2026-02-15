import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css'; 
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { useState } from 'react';

const MIN_SURVEYORS = 1;
const MAX_SURVEYORS = 10;

const initialSurveyData = {
    name: "",
    type: "",
    numSurveyors: 1,
    surveyorNames: [],
    location: "",
    windSpeed: 0,
    cloudCoverage: 0,
    temperature: 0
}

const SurveyForm = () => {
    const [surveyData, setSurveyData] = useState(initialSurveyData);


    const addSurveyorNameInputs = (numSurveyors) => {
        let prevNumSurveyors = surveyData.numSurveyors;

        for(let i = 1; i < MAX_SURVEYORS; i++) {
            const curSurveyorInput = document.getElementById("surveyorNameInput" + i);
            if(i < numSurveyors && curSurveyorInput == null) {
                var addSurveyorInput = document.createElement("input");
                addSurveyorInput.type = "text";
                addSurveyorInput.id = "surveyorNameInput" + i;
                addSurveyorInput.name = "surveyorName";
                addSurveyorInput.addEventListener('change', handleChange);
                addSurveyorInput.setAttribute("class", "form-control mb-1");
                addSurveyorInput.setAttribute("required", true);
                addSurveyorInput.setAttribute("index", i);
                document.getElementById("surveyorNameInput").appendChild(addSurveyorInput);
            }

            if(i >= numSurveyors && curSurveyorInput != null) {
                curSurveyorInput.remove();   
            }

            surveyData.surveyorNames.splice(numSurveyors, prevNumSurveyors - numSurveyors);
        }
    }

    const handleChange = (e) => {
        e.target.focus();
        let { name, value } = e.target;

        switch(name) {
            case "numSurveyors":
                if(value < MIN_SURVEYORS) {value = MIN_SURVEYORS;}
                else if(value > MAX_SURVEYORS) {value = MAX_SURVEYORS;}
                addSurveyorNameInputs(value);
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
            case "surveyorName":
                let index = e.target.getAttribute("index");
                surveyData.surveyorNames[index] = value;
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

        setSurveyData(prevState => ({
            ...prevState,
            [name]: value
        }));

        e.target.value = value;
    }

    const submitSurvey = (e) => {
        e.target.focus();
        let form = document.getElementById("surveyForm");
        if(!form.checkValidity()) {
            e.preventDefault();
            e.stopPropagation();
        } else {
        
        }
        form.classList.add('was-validated');
    }

    return(
            <form id="surveyForm" class="form-group text-center position-absolute top-50 start-50 translate-middle" novalidate>
                <div class="mb-3 text-start">
                    <label for="surveyNameInput" class="form-label">Survey Name</label>
                    <input type="text" id="surveyNameInput" name="surveyName" class="form-control" onBlur={handleBlur} required></input>
                    <div class="invalid-feedback">Please enter a name.</div>
                </div>
                <div class="mb-3 text-start">
                    <label for="surveyTypeSelect" class="form-label">Survey Type</label>
                    <select id="surveyTypeSelect" class="form-select" onBlur={handleBlur} required>
                        <option selected disabled value="">Select survey type</option>
                        <option value="pollard">Pollard</option>
                        <option value="meandering">Meandering</option>
                        <option value="incidental">Incidental</option>
                    </select>
                    <div class="invalid-feedback">Please select a survey type.</div>
                </div>
                <div class="mb-3 text-start">
                    <label for="numSurveyorsInput" class="form-label">Number of Surveyors</label>
                    <input type="number" id="numSurveyorsInput" name="numSurveyors" class="form-control" value={surveyData.numSurveyors} onChange={handleChange} onBlur={handleBlur}></input>
                </div>
                <div id="surveyorNameInput" class="mb-3 text-start">
                    <label for="surveyorNameInput" class="form-label">Surveyor Names</label>
                    <input type="text" id="surveyorNameInput0" name="surveyorName" index={0} class="form-control mb-1" defaultValue={surveyData.surveyorNames[0]} onBlur={handleBlur} required></input>
                </div>
                <div class="mb-3 text-start">
                    <label for="locationInput" class="form-label">Location</label>
                    <select id="locationInput" class="form-select" onBlur={handleBlur} required>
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
                    <label for="windSpeedInput" class="form-label">Wind Speed</label>
                    <input type="number" id="windSpeedInput" name="windSpeed" class="form-control" min={0} defaultValue={surveyData.windSpeed} onChange={handleChange} onBlur={handleBlur} required></input>
                </div>
                <div class="mb-3 text-start">
                    <label for="cloudCoverageInput" class="form-label">Cloud Coverage (%)</label>
                    <input type="number" id="cloudCoverageInput" name="cloudCoverage" class="form-control" min={0} max={100} step={10} defaultValue={surveyData.cloudCoverage} onChange={handleChange} onBlur={handleBlur} required></input>
                </div>
                <div class="mb-3 text-start">
                    <label for="temperatureInput" class="form-label">Temperature</label>
                    <input type="number" id="temperatureInput" name="temperature" class="form-control" defaultValue={surveyData.temperature} onChange={handleChange} onBlur={handleBlur} required></input>
                </div>                    
                <button class="btn btn-primary" type="submit" onClick={submitSurvey}>Start survey</button>
            </form>
    )
}

export default SurveyForm;