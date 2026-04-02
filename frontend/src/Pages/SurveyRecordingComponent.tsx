import "../App.css";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import { JSX, useEffect, useState } from "react";

import Butterfly from "../Classes/Butterfly.tsx"
import { useLocation, useNavigate } from "react-router-dom";

enum Filter {
    SPECIES = 0,
    FAMILY = 1,
    FAVORITES = 2
}

class SurveyLocation {
    public time: number;
    public location: GeolocationPosition;

    constructor (time: number, location: GeolocationPosition) {
        this.time = time;
        this.location = location;
    }
}

interface ButterflySighting {
    speciesId: number,
    sectionSightings: Array<number>,
    total: number
}

const SurveyRecording = () => {
    const navigate = useNavigate();

    let surveyId: number;
    let surveyType: string = "pollard";


    const [butterflies, setButterflies] = useState<Array<Butterfly>>([]);
    let butterflyFamilies = new Map<string, Array<string>>();
    let butterflySubfamilies = new Map<string, Array<Butterfly>>();
    
    const [filter, setFilter] = useState<Filter>(Filter.FAMILY);
    const [search, setSearch] = useState("");
    const [stateLocation, setStateLocation] = useState("");
    
    const [butterflySightings, setButterflySightings] = useState<Map<string, Array<ButterflySighting>>>(new Map<string, Array<ButterflySighting>>());
    const [locationsTracked, setLocationsTracked] = useState<Array<SurveyLocation>>([]);

    const [butterflyInputs, setButterflyInputs] = useState<Array<JSX.Element>>([]);
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [timerId, setTimerId] = useState(0);

    const fetchButterflies = () => {
        // fetch("http://localhost:8080/api/butterflies")
        //     .then((response) => response.json())
        //     .then((data) => {
        //         butterflies = [];
        //         let dataLen = data.length;
        //         for(let i = 0; i < dataLen; i++) {
        //             butterflies.push(new Butterfly(data[i].id, data[i].commonName, data[i].scientificName, data[i].family, data[i].description, data[i].states));
        //         }
        //         alert(butterflies.length);
        //         mapButterfliesToFamilies();
        //         addButterflySpeciesRecording();
        //     })
        //     .catch((error) => {
        //         console.error("Error fetching butterflies:", error);
        //         alert("Error fetching butterflies: " + error.message); // Display alert if there's an error
        //     });

        let addedButterflies: Array<Butterfly> = []; 
        addedButterflies.push(new Butterfly(1, "Test 1", "Test 1", "FamilyA", "FamilyA", "SubA", "SubA", ["IA", "NE"]));
        addedButterflies.push(new Butterfly(2, "Test 2", "Test 2", "FamilyA", "FamilyA", "SubB", "SubB", ["IA", "NE"]));
        addedButterflies.push(new Butterfly(3, "Test 3", "Test 3", "FamilyA", "FamilyA", "SubB", "SubB", ["IA", "NE"]));
        addedButterflies.push(new Butterfly(4, "Test 4", "Test 4", "FamilyB", "FamilyB", "SubC", "SubC", ["IA", "NE", "AL"]));
        addedButterflies.push(new Butterfly(5, "Test 5", "Test 5", "FamilyB", "FamilyB", "SubC", "SubC", ["IA", "NE"]));
        addedButterflies.push(new Butterfly(6, "Test 6", "Test 6", "FamilyB", "FamilyB", "SubD", "SubD", ["IA", "NE"]));
        setButterflies(addedButterflies)
    }

    const mapButterfliesToFamilies = () => {
        butterflyFamilies = new Map<string, Array<string>>();
        butterflySubfamilies = new Map<string, Array<Butterfly>>();

        let butterfliesLen = butterflies.length;
        for(let i = 0; i < butterfliesLen; i++) {
            let curButterfly = butterflies[i];
            if(butterflySubfamilies.get(curButterfly.commonSubfamilyName) == null) {
                butterflySubfamilies.set(curButterfly.commonSubfamilyName, [curButterfly]);
            } else {
                butterflySubfamilies.get(curButterfly.commonSubfamilyName)?.push(curButterfly);
            }

            let curSubfamily = curButterfly.commonSubfamilyName;
            if(butterflyFamilies.get(curButterfly.commonFamilyName) == null) {
                butterflyFamilies.set(curButterfly.commonFamilyName, [curSubfamily]);
            } else {
                if (!butterflyFamilies.get(curButterfly.commonFamilyName)?.includes(curSubfamily)) {butterflyFamilies.get(curButterfly.commonFamilyName)?.push(curSubfamily)};
            }

        }
    }

    const addButterflySpeciesRecording = () => {
        const speciesInput = (species: Butterfly, family: string, subfamily: string) => {
            if(stateLocation == "" || species.states.includes(stateLocation)) {
                if(filter == Filter.FAMILY) {
                    if(surveyType === "pollard") {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"collapse " + family + "-" + subfamily + "-species input-group species-input-group m-2"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputA"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 0)} data-section={0}  placeholder="A" onChange={changeSightings} ></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputB"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 1)} data-section={1}  placeholder="B" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputC"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 2)} data-section={2}  placeholder="C" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputD"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 3)} data-section={3}  placeholder="D" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputE"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 4)} data-section={4}  placeholder="E" onChange={changeSightings}></input>
                            </div>
                        );
                    } else {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"collapse " + family + "-" + subfamily + "-species input-group species-input-group m-2"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "Input"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 5)} onChange={changeSightings}></input>
                            </div>
                        );
                    }
                } else {
                    if(surveyType === "pollard") {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"input-group m-2"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputA"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 0)} data-section={0}  placeholder="A" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputB"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 1)} data-section={1}  placeholder="B" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputC"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 2)} data-section={2}  placeholder="C" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputD"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 3)} data-section={3}  placeholder="D" onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputE"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 4)} data-section={4}  placeholder="E" onChange={changeSightings}></input>
                            </div>
                        );
                    } else {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"input-group m-2"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "Input"} type="number" className="form-control" min={0} name={species.scientificName} value={getSightings(species.scientificName, 5)} onChange={changeSightings} ></input>
                            </div>
                        );
                    }
                }
            } else {
                return(null);
            }
        }
        
        const subfamilyDropdown = (name: string, family: string, speciesList: Butterfly[]) => {
            const speciesInputList: Array<JSX.Element> = [];

            let controlList = ""
            for(let i = 0; i < speciesList.length; i++) {
                let addSpeciesInput = speciesInput(speciesList[i], family, name);
                if(addSpeciesInput) { 
                    speciesInputList.push(addSpeciesInput);
                    controlList += speciesList[i].scientificName.replace(/\s+/g, '-') + "InputGroup "
                }
            }

            if(speciesInputList.length > 0) {
                return(
                    <div className={"collapse " + family + "-subfamily"}>
                        <div id={name} className={"d-grid my-2"} aria-expanded="false">
                            <button id={name + "-dropdown"} className={"subfamily-dropdown dropdown-toggle btn btn-success rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + family + "-" + name + "-species"} aria-controls={controlList}>{name}</button>
                            {speciesInputList}
                        </div>
                    </div>
                );
            } else {
                return(null)
            }
        }

        const familyDropdown = (name: string, subfamilyList: string[]) => {
            const subfamilyDropdownList: Array<JSX.Element> = [];

            let controlList = ""
            for(let i = 0; i < subfamilyList.length; i++) {
                let speciesList = butterflySubfamilies.get(subfamilyList[i]) as Butterfly[]
                let addSubfamilyDropdown = subfamilyDropdown(subfamilyList[i], name, speciesList);
                if(addSubfamilyDropdown) { 
                    subfamilyDropdownList.push(addSubfamilyDropdown);
                    controlList += subfamilyList[i].replace(/\s+/g, '-') + "InputGroup "
                }
            }

            if(subfamilyDropdownList.length > 0) {
                return(
                    <div id={name} className="d-grid mb-2">
                        <button id={name + "-dropdown"} className={"family-dropdown dropdown-toggle btn btn-primary rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + name + "-subfamily"} aria-controls={controlList} aria-expanded="false">{name}</button>
                        {subfamilyDropdownList}
                    </div>
                );
            } else {
                return(null)
            }
        }
        
        if(filter == Filter.FAMILY) {
            let addedFamilies: Array<JSX.Element> = []
            for (let [key, value] of butterflyFamilies.entries()) {
                if(search == "" || (key.toLowerCase()).startsWith(search.toLowerCase())) {
                    let addFamily = familyDropdown(key, value);
                    if(addFamily) {
                        addedFamilies.push(addFamily);
                    }
                }
            }
            setButterflyInputs(addedFamilies);
        } else {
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
        }
    }

    const changeSearch = (e: React.FocusEvent<HTMLInputElement>) => {
        let {name, value} = e.target;
        setSearch(value);
    }

    const changeFilter = (e: React.FocusEvent<HTMLSelectElement>) => {
        let {name, value} = e.target;
        switch(value) {
            case "0":
                setFilter(Filter.SPECIES)
                break
            case "1":
                setFilter(Filter.FAMILY)
                break
            case "2":
                setFilter(Filter.FAVORITES)
                break
            default:
                break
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

    const changeSightings = (e: React.ChangeEvent<HTMLInputElement>) => {
        let {name, value} = e.target;
        let sightings = butterflySightings.get(name);
        if(sightings) {
            
        }
        return 0;
    }

    const getSightings = (species: string, index: number) => {
        return 0;
    }

    const onSubmit = () => {

    }

    useEffect(() => {
        fetchButterflies();
        toggleTimer();
        navigator.geolocation.getCurrentPosition(pushLocation);
    }, [])

    useEffect(() => {
        if(butterflies.length > 0) {
            mapButterfliesToFamilies();
            addButterflySpeciesRecording();
        }
    }, [butterflies])

    useEffect(() => {
        mapButterfliesToFamilies();
        addButterflySpeciesRecording();
    }, [search, filter, stateLocation])

    useEffect (() => {
        let locationInterval = 10;
        if(secondsElapsed % locationInterval === 0) {
            navigator.geolocation.getCurrentPosition(pushLocation);
        }
    }, [secondsElapsed])

        
    return (
        <div>
            <nav id="surveyTimer" className="navbar bg-body-secondary top-bar">
                <form className="container-fluid justify-content-start">
                    <button className="btn btn-sm btn-outline-warning mx-3 pause" type="button" onClick={toggleClick}>Pause</button>
                    <p className="align-middle">{new Date(secondsElapsed * 1000).toISOString().slice(11, 19)}</p>
                    <div id={"searchInputGroup"} className={"mx-2"}>
                        <input type="text" className="mx-2" onChange={changeSearch}></input>
                        <select className="btn btn-outline-secondary dropdown-toggle" name="filterSettings" onChange={changeFilter}>
                            <option className="dropdown-item" value="0">filter by species</option>
                            <option selected className="dropdown-item" value="1">filter by family</option>
                            <option className="dropdown-item" value="2">filter by favorites</option>
                        </select>
                    </div>
                    <select id="locationInput" className="btn btn-outline-secondary dropdown-toggle" onChange={changeStateLocation}>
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

export default SurveyRecording

