import '../App.css';
import 'bootstrap/dist/css/bootstrap.min.css'; 
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { JSX, MouseEvent, MouseEventHandler, ReactElement, useEffect, useState } from 'react';
import { SubmitOptions, useNavigate } from "react-router-dom";
import { getCurrentWeather } from '../Utils/weather.tsx';

import SurveyData from '../Classes/Interfaces/SurveyData';
import SurveyUnits from '../Classes/Interfaces/SurveyUnits';

const DEFAULT_NUM_RECORDERS = 1;
const DEFAULT_NUM_SECTIONS = 5;

const MIN_RECORDERS = 1;
const MAX_RECORDERS = 10;

const MIN_SECTIONS = 1;
const MAX_SECTIONS = 15;

// initial pre-survey data on page load
const initialSurveyData = {
    name: "",
    type: "pollard",
    numSections: 0,
    sections: [],
    description: "",
    numRecorders: 0,
    recorderNames: [], // array of strings
    location: "", // state code
    windSpeed: 0,
    cloudCoverage: 0,
    temperature: 0,
    longitude: 0.0,
    latitude: 0.0
}

const initialSurveyUnits = {
    windSpeedUnit: "kph",
    temperatureUnit: "celsius"
}

// React component for the survey form
const SurveyForm = () => {
    const [userId, setUserId] = useState();

    const [surveyData, setSurveyData] = useState<SurveyData>(initialSurveyData);
    const [settingsNumSections, setSettingsNumSections] = useState(0);
    const [surveyUnits, setSurveyUnits] = useState<SurveyUnits>(initialSurveyUnits);
    const [recorderNameInputs, setRecorderNameInputs] = useState<Array<JSX.Element>>([]);
    const [sectionsInput, setSectionsInput] = useState<Array<JSX.Element>>([]);

    const navigate = useNavigate();
    
    // adds or removes JSX elements for inputs based on the value of numRecorders
    const addRecorderNameInputs = (numRecorders: number) => {
        let prevNumRecorders = surveyData.numRecorders;

        const newRecorderInput = (index: number) => {
            return (
                <div>
                    <input type="text" id={"recorderNameInput" + index} data-index={index} name="recorderName" className="form-control mb-1" onBlur={handleBlur}></input>
                </div>
            );
        }

        if(numRecorders > prevNumRecorders) {
            let addedInputs: Array<JSX.Element> = [];
            for(let i = prevNumRecorders; i < numRecorders; i++) {
                addedInputs.push(newRecorderInput(i));
            }
            setRecorderNameInputs(recorderNameInputs.concat(addedInputs));
        } else if (numRecorders < prevNumRecorders) {
            setRecorderNameInputs(recorderNameInputs.splice(prevNumRecorders - numRecorders - 1, numRecorders));
        }

        
        surveyData.recorderNames = surveyData.recorderNames.slice(0, numRecorders);    
    }

    const addSectionInputs = (numSections: number) => {
        let prevNumSections = surveyData.numSections;

        const newSectionInput = (index: number) => {

            let character = String.fromCharCode(65 + Number(index))
            return (
                <div>
                    <input type="text" id={"sectionInput" + index} data-index={index} name="sectionName" className="form-control mb-1" placeholder={character} onBlur={handleBlur}></input>
                </div>
            );
        }

        if(numSections > prevNumSections) {
            let addedInputs: Array<JSX.Element> = [];
            for(let i = prevNumSections; i < numSections; i++) {
                addedInputs.push(newSectionInput(i));
            }
            setSectionsInput(sectionsInput.concat(addedInputs));
        } else if (numSections < prevNumSections) {
            setSectionsInput(sectionsInput.splice(prevNumSections - numSections - 1, numSections));
        }

        
        surveyData.sections = surveyData.sections.slice(0, numSections);    
    }

    // updates the state of surveyData when HTML element is changed
    const handleChange = (e: React.ChangeEvent<HTMLInputElement> & React.ChangeEvent<HTMLSelectElement>) => {
        e.target.focus();
        let { name, value } = e.target;

        switch(name) {
            case "numRecorders":
                if(Number(value) < MIN_RECORDERS) {value = MIN_RECORDERS.toString();}
                else if(Number(value) > MAX_RECORDERS) {value = MAX_RECORDERS.toString();}
                addRecorderNameInputs(Number(value));
                break;
            case "numSections":
                if(Number(value) < MIN_SECTIONS) {value = MIN_SECTIONS.toString();}
                else if(Number(value) > MAX_SECTIONS) {value = MAX_SECTIONS.toString();}
                addSectionInputs(Number(value));
                break;
            default:
                break;
        }

        setSurveyData(prevState => ({
            ...prevState,
            [name]: value
        }));
    }

    // updates the state of surveyData when HTML element is blurred (unfocused)
    const handleBlur = (e: React.FocusEvent<HTMLFormElement> & React.FocusEvent<HTMLSelectElement> & React.FocusEvent<HTMLInputElement> & React.FocusEvent<HTMLTextAreaElement>) => {
        let { name, value } = e.target;

        switch(name) {
            case "section": {
                let index = Number(e.target.dataset.index);
                surveyData.sections[index] = value;
                break;
            }
            case "sectionName": {
                let index = Number(e.target.dataset.index);
                surveyData.sections[index] = value;
            }
            case "recorderName": {
                let index = Number(e.target.dataset.index);
                surveyData.recorderNames[index] = value;
                break;
            }
            case "windSpeed": {
                let numValue = Number(value);
                if(numValue < 0) {numValue = 0;}
                value = numValue.toString();
                break;
            }
            case "cloudCoverage": {
                let numValue = Number(value);
                numValue -= numValue % 10;
                if(numValue < 0) {numValue = 0;}
                else if(numValue > 100) {numValue = 100;}
                value = numValue.toString();
                break;
            }
            default:
        }

        if(name !== "recorderName" && name !== "sectionName" && name !== "section") {
            setSurveyData(prevState => ({
                ...prevState,
                [name]: value
            }));
        }

        e.target.value = value;
    }
    
    const changeSurveyUnits = (e: React.ChangeEvent<HTMLSelectElement>) => {
        let { name, value } = e.target;
        setSurveyUnits(prevState => ({
            ...prevState,
            [name]: value
        }));
    }

    const submitSurvey = (e: React.SubmitEvent<HTMLFormElement>) => {
        (e.target as HTMLElement).focus();
        e.preventDefault();
        e.stopPropagation();
        let form = document.getElementById("surveyForm") as HTMLFormElement;
        if(!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        } else {
            // Convert to metric
            if(surveyUnits.windSpeedUnit === "mph") {
                surveyData.windSpeed *= 1.609;
                // alert(surveyData.windSpeed);
            } else {
                surveyData.windSpeed *= 1.0;
            }

            if(surveyUnits.temperatureUnit === "fahrenheit") {
                surveyData.temperature = Math.round(((surveyData.temperature - 32.0) / 1.8) * 1000) / 1000;
                // alert(surveyData.temperature);
            } else {
                surveyData.temperature *= 1.0;
            }

            navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords;

            const weatherStart = await getCurrentWeather(latitude, longitude);

            const finalSurveyData ={
                ...surveyData,
                weatherStart
            }

            localStorage.setItem("survey", JSON.stringify(finalSurveyData));
            navigate("/recording");
        });

            // fetch(`http://coms-4020-037.class.las.iastate.edu:8080/api/surveys?userId=${userId}`, {
            //     method: "POST",
            //     headers: { 
            //         "Accept": "application/json",
            //         "Content-Type": "application/json" 
            //     },
            //     body: JSON.stringify(surveyData)
            // })
            // .then(response => {
            //     if (response.status !== 201){
            //         return response.json()
            //         .then(errData =>{
            //             throw new Error(`POST response was not ok :\n Status:${response.status}. \n Error: ${errData.error}`);
            //         })
            //     }
            //     return response.json();
            // })
            // .then(data => {
            //     localStorage.setItem("survey", JSON.stringify(data));
            //     navigate("/recording");
            // })
            // .catch(error => {
            //     console.error('Error creating survey:', error);
            //     alert('Error creating survey:'+error.message); // Display alert if there's an error
            // });
        }
    }

    useEffect(() => {
        let user = JSON.parse(localStorage.getItem("user") as string);
        if(user) {
            setUserId(user?.userId);
        } else {
            navigate("/login");
        }
        
        addRecorderNameInputs(DEFAULT_NUM_RECORDERS);
        setSurveyData(prevState => ({
            ...prevState,
            ["numRecorders"]: DEFAULT_NUM_RECORDERS,
        }))
    }, [])


    useEffect(() => {
    const fetchSettings = async () => {
        try {
            if (!userId) return;

            const response = await fetch(
                `api/users/${userId}/settings`
            );

            if (!response.ok) throw new Error("No settings found");

            const settings = await response.json();

            console.log("Loaded settings:", settings);

            if(settings.numSections) {
                setSettingsNumSections(settings.numSections);
                addSectionInputs(settings.numSections);
            } else {
                setSettingsNumSections(DEFAULT_NUM_SECTIONS);
                addSectionInputs(DEFAULT_NUM_SECTIONS);
            }
            

            setSurveyData(prev => ({
                ...prev,
                name: settings.defaultSurveyName || "",
                type: settings.surveyType || "pollard",
                location: settings.location || "",
                numSections: settings.numSections || DEFAULT_NUM_SECTIONS,
            }));

            setSurveyUnits(prev => ({
                ...prev,
                temperatureUnit: settings.temperatureUnit === "F" ? "fahrenheit" : "celsius",
                windSpeedUnit: settings.windType === "beaufort" ? "mph" : "kph"
            }));
        } catch (err) {
            console.error("Failed to load settings:", err);
            
            setSurveyData(prev => ({
                ...prev,
                numSections: DEFAULT_NUM_SECTIONS,
            }));
            setSettingsNumSections(DEFAULT_NUM_SECTIONS);
            addSectionInputs(DEFAULT_NUM_SECTIONS);
        }
    };

    fetchSettings();
}, [userId]);

    useEffect(() => {
        if (surveyData.type === "pollard") {
            setSurveyData(prevState => ({
            ...prevState,
            ["numSections"]: settingsNumSections,
            ["numRecorders"]: DEFAULT_NUM_RECORDERS,
            }));
            (document.getElementById("pollardSections") as HTMLElement).style.display = "block";
            (document.getElementById("recorders") as HTMLElement).style.display = "block";
            (document.getElementById("recorders") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("recorderNameInput") as HTMLElement).style.display = "block"; 
            (document.getElementById("recorderNameInput") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("windSpeed") as HTMLElement).style.display = "block";
            (document.getElementById("windSpeed") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("cloudCoverage") as HTMLElement).style.display = "block";
            (document.getElementById("cloudCoverage") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("temperature") as HTMLElement).style.display = "block";
            (document.getElementById("temperature") as HTMLElement).setAttribute("required", "true");
            addSectionInputs(settingsNumSections);
            addRecorderNameInputs(DEFAULT_NUM_RECORDERS);
        } else if (surveyData.type === "meandering") {
            setSurveyData(prevState => ({
            ...prevState,
            ["numSections"]: 0,
            ["sections"]: [],
            ["numRecorders"]: DEFAULT_NUM_RECORDERS
            }));
            (document.getElementById("pollardSections") as HTMLElement).style.display = "none";
            (document.getElementById("recorders") as HTMLElement).style.display = "block";
            (document.getElementById("recorders") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("recorderNameInput") as HTMLElement).style.display = "block";
            (document.getElementById("recorderNameInput") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("windSpeed") as HTMLElement).style.display = "block";
            (document.getElementById("windSpeed") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("cloudCoverage") as HTMLElement).style.display = "block";
            (document.getElementById("cloudCoverage") as HTMLElement).setAttribute("required", "true");
            (document.getElementById("temperature") as HTMLElement).style.display = "block";
            (document.getElementById("temperature") as HTMLElement).setAttribute("required", "true");
            addSectionInputs(0);
            addRecorderNameInputs(DEFAULT_NUM_RECORDERS);
        } else {
            setSurveyData(prevState => ({
            ...prevState,
            ["numSections"]: 0,
            ["sections"]: [],
            ["numRecorders"]: 0,
            ["recorderNames"]: []
            }));
            (document.getElementById("pollardSections") as HTMLElement).style.display = "none";
            (document.getElementById("recorders") as HTMLElement).style.display = "none";
            (document.getElementById("recorders") as HTMLElement).setAttribute("required", "false");
            (document.getElementById("recorderNameInput") as HTMLElement).style.display = "none";
            (document.getElementById("recorderNameInput") as HTMLElement).setAttribute("required", "false");
            (document.getElementById("windSpeed") as HTMLElement).style.display = "none";
            (document.getElementById("windSpeed") as HTMLElement).setAttribute("required", "false");
            (document.getElementById("cloudCoverage") as HTMLElement).style.display = "none";
            (document.getElementById("cloudCoverage") as HTMLElement).setAttribute("required", "false");
            (document.getElementById("temperature") as HTMLElement).style.display = "none";
            (document.getElementById("temperature") as HTMLElement).setAttribute("required", "false");
            addSectionInputs(0);
            addRecorderNameInputs(0);
        }
    }, [surveyData.type])
    
    return (
            <form id="surveyForm" className="form-group text-center" onSubmit={submitSurvey} noValidate>
                <div className="mb-3 text-start">
                    <label htmlFor="surveyNameInput" className="form-label">Survey Name *</label>
                    <input type="text" id="surveyNameInput" name="name" className="form-control" onBlur={handleBlur} defaultValue={surveyData.name} required={true}></input>
                    <div className="invalid-feedback">Please enter a name.</div>
                </div>
                <div className="mb-3 text-start">
                    <label htmlFor="surveyTypeSelect" className="form-label">Survey Type *</label>
                    <select id="surveyTypeSelect" name="type" className="form-select" value={surveyData.type} onChange={handleChange} required={true}>
                        <option value="">Select survey type</option>
                        <option value="pollard">Pollard</option>
                        <option value="meandering">Meandering</option>
                        <option value="incidental">Incidental</option>
                    </select>
                    <div className="invalid-feedback">Please select a survey type.</div>
                </div>
                <div id="pollardSections" className="mb-3 text-start">
                    <label htmlFor="numSectionsInput" className="form-label">Number of Sections *</label>
                    <input type="number" id="numSectionsInput" name="numSections" className="form-control" value={surveyData.numSections} onChange={handleChange} onBlur={handleBlur} required={true}></input>
                    <div id="pollardSectionsInput">
                        <label htmlFor="pollardSectionsInput" className="formLabel text-start">Sections Names</label>
                        {sectionsInput}
                    </div>
                </div>
                <div className="mb-3 text-start">
                    <label htmlFor="surveyDescription" className="form-label">Survey Description</label>
                    <textarea data-type="text" id="surveyDesciptionInput" name="description" className="form-control" rows={3} onBlur={handleBlur}></textarea>
                </div> 
                <div id="recorders" className="mb-3 text-start">
                    <label htmlFor="numRecordersInput" className="form-label">Number of Recorders *</label>
                    <input type="number" id="numRecordersInput" name="numRecorders" className="form-control" value={surveyData.numRecorders} onChange={handleChange} onBlur={handleBlur} required={true}></input>
                    <div id="recorderNameInput" className="mb-3 text-start">
                        <label htmlFor="recorderNameInput" className="form-label">Recorder Names</label>
                        {recorderNameInputs}
                    </div>
                </div>
                <div id="location" className="mb-3 text-start">
                    <label htmlFor="locationInput" className="form-label">Location *</label>
                    <select id="locationInput" className="form-select" name="location" value={surveyData.location} onChange={handleChange} required={true}>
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
                    <div className="invalid-feedback">Please select a location.</div>
                </div>
                <div id="windSpeed" className="mb-3 text-start">
                    <label htmlFor="windSpeedInput" className="form-label">Wind Speed *</label>
                    <div className="input-group">
                        <input type="number" id="windSpeedInput" name="windSpeed" className="form-control" min={0} defaultValue={surveyData.windSpeed} onChange={handleChange} onBlur={handleBlur} required={true}></input>
                        <select className="btn btn-outline-secondary dropdown-toggle" name="windSpeedUnit" onChange={changeSurveyUnits} value={surveyUnits.windSpeedUnit}>
                            <option className="dropdown-item" value="kph">kph</option>
                            <option className="dropdown-item" value="mph">mph</option>
                        </select>
                    </div>
                </div>
                <div id="cloudCoverage" className="mb-3 text-start">
                    <label htmlFor="cloudCoverageInput" className="form-label">Cloud Coverage (%) *</label>
                    <input type="number" id="cloudCoverageInput" name="cloudCoverage" className="form-control" min={0} max={100} step={10} defaultValue={surveyData.cloudCoverage} onChange={handleChange} onBlur={handleBlur} required={true}></input>
                </div>
                <div id="temperature" className="mb-3 text-start">
                    <label htmlFor="temperatureInput" className="form-label">Temperature *</label>
                    <div className="input-group">
                        <input type="number" id="temperatureInput" name="temperature" className="form-control" defaultValue={surveyData.temperature} onChange={handleChange} onBlur={handleBlur} required={true}></input>
                        <select className="btn btn-outline-secondary dropdown-toggle" name="temperatureUnit" onChange={changeSurveyUnits} value={surveyUnits.temperatureUnit}>
                            <option className="dropdown-item" value="celsius">°C</option>
                            <option className="dropdown-item" value="fahrenheit">°F</option>
                        </select>
                    </div>
                </div>                    
                <button className="btn btn-primary" type="submit">Start survey</button>
            </form>
    );
}

export default SurveyForm;
