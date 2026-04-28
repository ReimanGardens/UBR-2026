import "../App.css";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import React, { JSX, useEffect, useState } from "react";

import Butterfly from "../Classes/Butterfly.tsx"
import SurveyData from "../Classes/Interfaces/SurveyData.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentWeather } from "../Utils/weather.tsx";

const NUM_SECTIONS = 5;

enum Filter {
    SPECIES_COMMON = 0,
    SPECIES_SCIENTIFIC = 1,
    FAMILY_COMMON = 2,
    FAMILY_SCIENTIFIC = 3,
    FAVORITES_COMMON = 4,
    FAVORITES_SCIENTIFIC = 5
}

class SurveyLocation {
    public time: number;
    public location: GeolocationPosition;

    constructor (time: number, location: GeolocationPosition) {
        this.time = time;
        this.location = location;
    }
}

interface ButterflySightings {
    speciesId: number,
    sectionSightings: Array<number>,
    total: number
}

interface SurveyDetails {
    surveyId: number;
    time: number;
    sightings: Array<ButterflySightings>
    locations: Array<SurveyLocation>
}

class ButterflyFamily {
    public commonName: string;
    public scientificName: string;
    public subfamilyList: Array<ButterflySubfamily>

    constructor(commonName: string, scientificname: string) {
        this.commonName = commonName;
        this.scientificName = scientificname;
        this.subfamilyList = [];
    }
}

class ButterflySubfamily {
    public commonName: string;
    public scientificName: string;
    public speciesList: Array<Butterfly>

    constructor(commonName: string, scientificname: string) {
        this.commonName = commonName;
        this.scientificName = scientificname;
        this.speciesList = [];
    }
}

const SurveyRecording = () => {
    const [userId, setUserId] = useState();
    const [surveyType, setSurveyType] = useState();
    const [numSections, setNumSections] = useState(0);
    
    const navigate = useNavigate();

    const [startTime, setStartTime] = useState<number>(0);

    const [butterflies, setButterflies] = useState<Array<Butterfly>>([]);
    const [butterflyFamilies, setButterflyFamilies] = useState<Array<ButterflyFamily>>([]);
    
    const [sectionOptions, setSectionOptions] = useState<Array<JSX.Element>>([]);
    const [curSection, setCurrentSection] = useState(0);
    const [filter, setFilter] = useState<Filter>(Filter.SPECIES_COMMON);
    const [search, setSearch] = useState("");
    const [stateLocation, setStateLocation] = useState("");
    
    const [butterflySightings, setButterflySightings] = useState<Map<number, ButterflySightings>>(new Map<number, ButterflySightings>());
    const [locationsTracked, setLocationsTracked] = useState<Array<SurveyLocation>>([]);

    const [butterflyInputs, setButterflyInputs] = useState<Array<JSX.Element>>([]);
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [timerId, setTimerId] = useState(0);



    const fetchButterflies = () => {
        fetch(`api/butterflies`)
            .then((response) => response.json())
            .then((data) => {
                let addedButterflies: Array<Butterfly> = []; 
                let dataLen = data.length;
                alert(data.length);
                for(let i = 0; i < dataLen; i++) {
                    addedButterflies.push(new Butterfly(data[i].id, data[i].commonName, data[i].scientificName, data[i].commonFamilyName, data[i].scientificFamilyName, data[i].commonSubfamilyName, data[i].scientificSubfamilyName, data[i].states));
                }
                setButterflies(addedButterflies);
                mapButterfliesToFamilies();
                addButterflySpeciesRecording();
            })
            .catch((error) => {
                console.error("Error fetching butterflies:", error);
                alert("Error fetching butterflies: " + error.message); // Display alert if there's an error
            });
    }

    const mapButterfliesToFamilies = () => {
        let butterfliesLen = butterflies.length;
        let modifyFamilies = new Array<ButterflyFamily>

        for(let i = 0; i < butterfliesLen; i++) {
            let curButterfly = butterflies[i];
            let curFamily = null;
            for(let j = 0; j < modifyFamilies.length; j++) {
                if(curButterfly.scientificFamilyName === modifyFamilies[j].scientificName) {
                    curFamily = modifyFamilies[j];
                    break;
                }
            }
            if(!curFamily) {
                curFamily = new ButterflyFamily(curButterfly.commonFamilyName, curButterfly.scientificFamilyName)
                modifyFamilies.push(curFamily);
            }
            let curSubfamily = null;
            for(let k = 0; k < curFamily.subfamilyList.length; k++) {
                if(curButterfly.scientificSubfamilyName === curFamily.subfamilyList[k].scientificName) {
                    curSubfamily = curFamily.subfamilyList[k];
                    break;
                }
            }
            if(!curSubfamily) {
                curSubfamily = new ButterflySubfamily(curButterfly.commonSubfamilyName, curButterfly.scientificSubfamilyName);
                curFamily.subfamilyList.push(curSubfamily);
            }
            curSubfamily.speciesList.push(curButterfly);
        }
        setButterflyFamilies(modifyFamilies);
    }

    const addButterflySpeciesRecording = () => {
        const speciesInput = (species: Butterfly, family: string, subfamily: string) => {
            let label;
            let text;
            if(species.scientificName == "Unknown") {
                if(species.scientificSubfamilyName == "Unknown") {
                    label = "Unknown" + species.scientificFamilyName.replace(/\s+/g, '-');
                    text = species.scientificFamilyName;
                } else {
                    label = "Unknown" + species.scientificSubfamilyName.replace(/\s+/g, '-');
                    text = species.scientificSubfamilyName;
                }
                
            } else {
                label = species.scientificName.replace(/\s+/g, '-');
                text = species.scientificName;
            }

            if(stateLocation == "" || species.states.includes(stateLocation)) {
                if(filter == Filter.FAMILY_COMMON || filter == Filter.FAMILY_SCIENTIFIC) {
                    return(
                        <div id={label + "InputGroup"} className={"collapse " + family + "-" + subfamily + "-species input-group species-input-group m-2 w-auto"}>
                            <span id={label + "Span"} className={"w-25 input-group-text"}>{species.commonName}&nbsp;<i>{text}</i></span>
                            <input id={label + "Input"} type="number" className="form-control" min={0} name={text} data-speciesid={species.id} defaultValue={getSightings(species.id)} onChange={change}></input>
                        </div>
                    );
                } else {
                    return(
                        <div id={label + "InputGroup"} className={"input-group m-2 w-auto"}>
                            <span id={label + "Span"} className={"w-25 input-group-text"}>{species.commonName}&nbsp;<i>{text}</i></span>
                            <input id={label + "Input"} type="number" className="form-control" min={0} name={text} data-speciesid={species.id} defaultValue={getSightings(species.id)} onChange={change} ></input>
                        </div>
                    );
                }
            } else {
                return(null);
            }
        }
        
        const subfamilyDropdown = (subfamily: ButterflySubfamily, family: string) => {
            const speciesInputList: Array<JSX.Element> = [];

            let controlList = "";
            for(let species of subfamily.speciesList) {
                let addSpeciesInput = speciesInput(species, family, subfamily.scientificName);
                if(addSpeciesInput) { 
                    speciesInputList.push(addSpeciesInput);
                    controlList += species.scientificName.replace(/\s+/g, '-') + "InputGroup ";
                }
            }

            if(speciesInputList.length > 0) {
                let name = subfamily.scientificName.replace(/\s+/g, '-');
                return(
                    <div className={"collapse " + family + "-subfamily"}>
                        <div id={name} className={"d-grid my-2"} aria-expanded="false">
                            <button id={name + "-dropdown"} className={"subfamily-dropdown dropdown-toggle btn subfamily-dropdown rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + family + "-" + name + "-species"} aria-controls={controlList}>{subfamily.commonName}&nbsp;<i>{subfamily.scientificName}</i></button>
                            {speciesInputList}
                        </div>
                    </div>
                );
            } else {
                return(null)
            }
        }

        const familyDropdown = (family: ButterflyFamily) => {
            const subfamilyDropdownList: Array<JSX.Element> = [];
            let controlList = "";
            for(let subfamily of family.subfamilyList) {
                let addSubfamilyDropdown = subfamilyDropdown(subfamily, family.scientificName);
                if(addSubfamilyDropdown) { 
                    subfamilyDropdownList.push(addSubfamilyDropdown);
                    controlList += subfamily.scientificName.replace(/\s+/g, '-') + "InputGroup "
                }
            }

            if(subfamilyDropdownList.length > 0) {
                let name = family.scientificName.replace(/\s+/g, '-');
                return(
                    <div id={name} className="d-grid mb-2">
                        <button id={name + "-dropdown"} className={"family-dropdown dropdown-toggle btn family-dropdown rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + name + "-subfamily"} aria-controls={controlList} aria-expanded="false">{family.commonName}&nbsp;<i>{family.scientificName}</i></button>
                        {subfamilyDropdownList}
                    </div>
                );
            } else {
                return(null)
            }
        }

        switch(filter) {
            case (Filter.FAMILY_COMMON): {
                let addedFamilies: Array<JSX.Element> = []
                for (var family of butterflyFamilies) {
                    if(search == "" || (family.commonName.toLowerCase()).startsWith(search.toLowerCase())) {
                        let addFamily = familyDropdown(family);
                        if(addFamily) {
                            addedFamilies.push(addFamily);
                        }
                    }
                }   
                setButterflyInputs(addedFamilies);
                break;
            }
            case (Filter.FAMILY_SCIENTIFIC): {
                let addedFamilies: Array<JSX.Element> = []
                for (var family of butterflyFamilies) {
                    if(search == "" || (family.scientificName.toLowerCase()).startsWith(search.toLowerCase())) {
                        let addFamily = familyDropdown(family);
                        if(addFamily) {
                            addedFamilies.push(addFamily);
                        }
                    }
                }   
                setButterflyInputs(addedFamilies);
                break;
            }   
            case (Filter.SPECIES_COMMON): {
                let addedSpecies: Array<JSX.Element> = []
                for (let i = 0; i < butterflies.length; i++) {
                    let curButterfly = butterflies[i];
                    if(search == "" || ((curButterfly.commonName.toLowerCase()).startsWith(search.toLowerCase()))) {
                        let addSpecies = speciesInput(curButterfly, curButterfly.scientificFamilyName, curButterfly.scientificSubfamilyName);
                        if(addSpecies) {
                            addedSpecies.push(addSpecies);
                        }
                    }
                }
                setButterflyInputs(addedSpecies);
                break;
            }
            case (Filter.SPECIES_SCIENTIFIC): {
                let addedSpecies: Array<JSX.Element> = []
                for (let i = 0; i < butterflies.length; i++) {
                    let curButterfly = butterflies[i];
                    if(search == "" || ((curButterfly.scientificName.toLowerCase()).startsWith(search.toLowerCase()))) {
                        let addSpecies = speciesInput(curButterfly, curButterfly.scientificFamilyName, curButterfly.scientificSubfamilyName);
                        if(addSpecies) {
                            addedSpecies.push(addSpecies);
                        }
                    }
                }
                setButterflyInputs(addedSpecies);
                break;
            }
        }
    }

    const addSectionOptions = () => {
        const newSectionOption = (index: number) => {
            return(
                <option className="dropdown-item" value={String(index)}>{String.fromCharCode(65 + Number(index))}</option>
            )
        }
        if(surveyType == "pollard") {
            let modifySectionOptions = new Array<JSX.Element>();
            for(let i = 0; i < numSections; i++) {
                modifySectionOptions.push(newSectionOption(i));
            }
            setSectionOptions(modifySectionOptions);
            (document.getElementById("currentSection") as HTMLElement).style.display = "block";
        } else{
            (document.getElementById("currentSection") as HTMLElement).style.display = "none";
        }
    }

    const changeSection = (e: React.FocusEvent<HTMLSelectElement>) => {
        let {name, value} = e.target;
        setCurrentSection(Number(value)); 
    }

    const changeSearch = (e: React.FocusEvent<HTMLInputElement>) => {
        let {name, value} = e.target;
        setSearch(value);
    }

    const changeFilter = (e: React.FocusEvent<HTMLSelectElement>) => {
        let {name, value} = e.target;
        switch(value) {
            case "0":
                setFilter(Filter.SPECIES_COMMON);
                break;
            case "1":
                setFilter(Filter.SPECIES_SCIENTIFIC);
                break;
            case "2":
                setFilter(Filter.FAMILY_COMMON);
                break;
            case "3":
                setFilter(Filter.FAMILY_SCIENTIFIC);
                break;
            case "4":
                setFilter(Filter.FAVORITES_COMMON);
                break;
            case "5":
                setFilter(Filter.FAVORITES_SCIENTIFIC);
                break;
            default:
                break;
        } 
    }

    const changeStateLocation = (e: React.FocusEvent<HTMLSelectElement>) => {
        setStateLocation(e.target.value);
    }

    const pushLocation = (location: GeolocationPosition) => {
        setLocationsTracked(locationsTracked.concat(new SurveyLocation(secondsElapsed, location)));
    };

    const toggleTimer = () => {
        if(timerId) {
            clearTimeout(timerId);
            setTimerId(0);
        } else {
            let interval = 1000;
            let seconds = secondsElapsed;
            let start = Date.now();
            let tick = start;
            let id = setInterval(update, interval)
            setTimerId(id);
            function update() {
                var delta = Date.now() - tick;
                tick = Date.now();
                seconds += Math.floor(delta / 1000);
                setSecondsElapsed(seconds);
            }
        }
    }

    const toggleClick = (e: React.MouseEvent) => {
        toggleTimer();
        let timerButton = (e.target as HTMLElement)
        if(timerButton.classList.contains("pause")) {
            timerButton.textContent = "Resume"
            timerButton.classList = "btn btn-sm btn-outline-success mx-3 resume"
        } else {
            timerButton.textContent = "Pause"
            timerButton.classList = "btn btn-sm btn-outline-warning mx-3 pause"
        }
    }

    const change = (e: React.ChangeEvent<HTMLInputElement>) => {
        let {name, value} = e.target;
        let id = Number(e.target.dataset.speciesid);
        if(butterflySightings.get(id) == null) {
            butterflySightings.set(id, {speciesId: id, sectionSightings: new Array<number>(numSections).fill(0), total: 0})
        }

        if(surveyType == "pollard") {
            let modifySightings = butterflySightings;
            let modifySpeciesSightings = modifySightings.get(id) as ButterflySightings;
            let prevNumSightings = modifySpeciesSightings.sectionSightings[curSection];
            modifySpeciesSightings.sectionSightings[curSection] = Number(value);
            modifySpeciesSightings.total += Number(value) - prevNumSightings;
            modifySightings.set(id, modifySpeciesSightings)
            setButterflySightings(modifySightings);
        } else {
            let modifySightings = butterflySightings;
            let modifySpeciesSightings = modifySightings.get(id) as ButterflySightings;
            modifySpeciesSightings.total = Number(value);
            modifySightings.set(id, modifySpeciesSightings)
            setButterflySightings(modifySightings);
        }
    }

    const getSightings = (id: number) => {
        let sightings = butterflySightings.get(id);
        if(sightings) {
            if(surveyType == "pollard") {
                return sightings.sectionSightings[curSection];
            } else {
                return sightings.total;
            }
        }
    }

    const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();(e.target as HTMLElement).focus();
        e.stopPropagation();
        navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;

        // const weatherEnd = await getCurrentWeather(latitude, longitude);

        let survey = JSON.parse(localStorage.getItem("survey") as string);

        
        alert(JSON.stringify(
            {
                name: survey?.name,
                type: survey?.type,
                numSections: survey?.numSections,
                sections: survey?.sections,
                description: survey?.description,
                numRecorders: survey?.numRecorders,
                recorderNames: survey?.recorderNames,
                location: survey?.location,
                windSpeed: survey?.windSpeed,
                cloudCoverage: survey?.cloudCoverage,
                temperature: survey?.temperature,
                startTime: startTime, 
                endTime: startTime + secondsElapsed, 
                secondsElapsed: secondsElapsed, 
                butterflySightings: Array.from(butterflySightings.values()), 
                locations: locationsTracked,
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                // weather: weatherStart,
                // weather: weatherEnd
            }
        ))

        let body = JSON.stringify(
            {
                name: survey?.name,
                type: survey?.type,
                numSections: survey?.numSections,
                sections: survey?.sections,
                description: survey?.description,
                numRecorders: survey?.numRecorders,
                recorderNames: survey?.recorderNames,
                location: survey?.location,
                windSpeed: survey?.windSpeed,
                cloudCoverage: survey?.cloudCoverage,
                temperature: survey?.temperature,
                startTime: startTime, 
                endTime: startTime + secondsElapsed, 
                secondsElapsed: secondsElapsed, 
                butterflySightings: Array.from(butterflySightings.values()), 
                locations: locationsTracked,
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                // weather: weatherEnd,
                // weather: weatherStart
            });

        const createRes = await fetch(`api/surveys?userId=${userId}`, {
            method: "POST",
            headers: { "Accept": "application/json", "Content-Type": "application/json" },
            body: body
        });

        if (createRes.status !== 201) {
            const err = await createRes.json();
            alert("Error creating survey: " + err.error);
            return;
        }

        const createdSurvey = await createRes.json();
        const surveyId = createdSurvey.id; 

        const submitBody = {
            startTime: startTime,
            endTime: startTime + secondsElapsed,
            secondsElapsed: secondsElapsed,
            butterflySightings: Array.from(butterflySightings.values()),
        };

        const submitRes = await fetch(`api/surveys/${surveyId}/submitAll?userId=${userId}`, {
            method: "POST",
            headers: { "Accept": "application/json", "Content-Type": "application/json" },
            body: JSON.stringify(submitBody)
        });

        if (!submitRes.ok) {
            const err = await submitRes.json();
            alert("Error submitting sightings: " + err.error);
            return;
        }

        navigate("/");
    });
}

    useEffect(() => {
        let user = JSON.parse(localStorage.getItem("user") as string);
        let survey = JSON.parse(localStorage.getItem("survey") as string);

        if(user) {
            setUserId(user?.userId);
        } else {
            navigate("/login");
        }

        if(survey) {
            setSurveyType(survey?.type);
            alert(survey?.type);
            setStateLocation(survey?.location);
            setNumSections(survey?.numSections);
        } else {
            navigate("/survey");
        }

        fetchButterflies();
        setStartTime(Math.floor(Date.now() / 1000));
        toggleTimer();
        navigator.geolocation.getCurrentPosition(pushLocation);
    }, [])

    useEffect(() => {
        addSectionOptions();
    }, [numSections])

    useEffect(() => {
        if(butterflies.length > 0) {
            mapButterfliesToFamilies();
            addButterflySpeciesRecording(); 
        }
    }, [butterflies])

    useEffect(() => {
        setButterflyInputs([]);
        setTimeout(addButterflySpeciesRecording);
        
    }, [search, filter, stateLocation, curSection])

    useEffect (() => {
        let locationInterval = 10;
        if(secondsElapsed % locationInterval === 0) {
            navigator.geolocation.getCurrentPosition(pushLocation);
        }
    }, [secondsElapsed])

    useEffect(() => {
        const unloadCallback = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "";
            return "";
        };

        window.addEventListener("beforeunload", unloadCallback);
        return () => window.removeEventListener("beforeunload", unloadCallback);
    }, []);

        
    return (
        <div>
            <nav id="surveyTimer" className="navbar bg-body-secondary top-bar">
                <form className="container-fluid justify-content-start" onSubmit={onSubmit}>
                    <button className="btn btn-sm btn-outline-warning mx-3 pause" type="button" onClick={toggleClick}>Pause</button>
                    <p className="align-middle">{new Date(secondsElapsed * 1000).toISOString().slice(11, 19)}</p>
                    <div id="currentSection">
                        <select id="currentSectionDropdown" className="btn btn-outline-secondary dropdown-toggle mx-2" onChange={changeSection}>
                            {sectionOptions}
                        </select>
                    </div>
                    <div id="searchInputGroup" className="mx-2">
                        <input type="text" className="mx-2" onChange={changeSearch}></input>
                        <select className="btn btn-outline-secondary dropdown-toggle" name="filterSettings" onChange={changeFilter}>
                            <option selected className="dropdown-item" value="0">filter by species (common)</option>
                            <option className="dropdown-item" value="1">filter by species (scientific)</option>
                            <option className="dropdown-item" value="2">filter by family (common)</option>
                            <option className="dropdown-item" value="3">filter by family (scientific)</option>
                            <option className="dropdown-item" value="4">filter by favorites (common)</option>
                            <option className="dropdown-item" value="5">filter by favorites (scientific)</option>
                        </select>
                    </div>
                    <select id="locationInput" className="btn btn-outline-secondary dropdown-toggle" value={stateLocation} onChange={changeStateLocation}>
                            <option value="" selected>All states</option>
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
                    <button className="btn btn-primary ms-auto" type="submit">Submit</button>
                </form>
            </nav>
            <form id="surveyRecording" className="form-group text-center m-3" noValidate>
                <div id="butterflyList" className="mb-3 text-start">
                    {butterflyInputs}
                </div>
            </form>
        </div>   
    );
};

export default SurveyRecording;